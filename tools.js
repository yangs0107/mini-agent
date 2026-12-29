import { randomInt, randomUUID } from "node:crypto";
import { lstat, mkdir, mkdtemp, readFile, rename, rmdir, unlink, writeFile } from "node:fs/promises";
import { isUtf8 } from "node:buffer";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

// 1. 注册：名称对应工具说明和本地执行函数。
const registry = new Map();

function registerTool({ name, description, parameters, execute }) {
  if (registry.has(name)) throw new Error(`工具名称重复：${name}`);
  registry.set(name, { definition: { name, description, parameters }, execute });
}

// 2. 发现：模型只能看到说明，拿不到 execute 的实现。
export function listTools() {
  return Array.from(registry.values(), tool => ({ type: "function", function: tool.definition }));
}

// 3. 分发：只执行已注册的工具，结果交回 Agent Loop。
async function executeTool(call, confirm) {
  const tool = registry.get(call.name);
  if (!tool) return failure("UNKNOWN_TOOL", "未知工具。", "从已注册的工具中选择。");
  let args;
  try {
    args = JSON.parse(call.arguments);
  } catch {
    return failure("INVALID_JSON", "参数不是有效的 JSON。", "按工具说明重新生成 JSON 对象。");
  }
  if (!args || typeof args !== "object" || Array.isArray(args)) return invalidArgs("工具参数必须是对象。");
  if (!await authorized(call.name, args, confirm)) return failure("DENIED", "操作未获授权，未执行。");
  try {
    return await tool.execute(args);
  } catch (error) {
    if (error.name === "AbortError") throw error;
    return failure("EXECUTION_FAILED", "工具执行异常，请检查执行结果。");
  }
}
// 4. 具体工具：新增工具只需要在这里再写一个 registerTool(...)。
registerTool({
  name: "get_time",
  description: "查询指定时区的当前日期和时间",
  parameters: {
    type: "object",
    properties: { timeZone: { type: "string", description: "IANA 时区，如 Asia/Shanghai" } },
    required: ["timeZone"],
  },
  execute({ timeZone }) {
    if (typeof timeZone !== "string" || !timeZone) return invalidArgs("请提供时区。");
    try {
      return new Date().toLocaleString("zh-CN", { timeZone, hour12: false });
    } catch {
      return invalidArgs("请使用有效的 IANA 时区，如 Asia/Shanghai。");
    }
  },
});

registerTool({
  name: "roll_dice",
  description: "掷一次指定面数的骰子，返回从 1 到面数的随机整数",
  parameters: {
    type: "object",
    properties: { sides: { type: "integer", description: "骰子面数", minimum: 2, maximum: 100 } },
    required: ["sides"],
  },
  execute({ sides }) {
    if (!Number.isInteger(sides) || sides < 2 || sides > 100) return invalidArgs("面数必须是 2 到 100 的整数。");
    return String(randomInt(1, sides + 1));
  },
});

// 3.2 文件读取：只有明确列出的项目文件可以作为工具结果发给模型。
const readableFiles = ["README.md", "package.json", "agent.js", "models.js", "tools.js"];

registerTool({
  name: "read",
  description: "按行读取项目文件。默认从第 1 行开始，每次最多读取 40 行。",
  parameters: {
    type: "object",
    properties: {
      path: { type: "string", enum: readableFiles, description: "项目根目录中的文件名" },
      startLine: { type: "integer", minimum: 1, description: "起始行号，从 1 开始" },
      limit: { type: "integer", minimum: 1, maximum: 40, description: "读取行数，默认 40" },
    },
    required: ["path"],
    additionalProperties: false,
  },
  async execute({ path, startLine = 1, limit = 40 }) {
    // 5.11 预览时可以提前校验，但执行时仍必须再次检查。
    const invalid = validateRead({ path, startLine, limit });
    if (invalid) return invalid;

    // 仅使用白名单文件名，相对项目模块定位。
    const file = new URL(path, import.meta.url);
    try {
      const info = await lstat(file);
      if (!info.isFile() || info.nlink !== 1) return failure("FORBIDDEN", "拒绝读取：只允许非链接的普通文件。");
      if (info.size > 256 * 1024) return failure("TOO_LARGE", "文件超过 256 KiB，暂不支持。");
      const text = await readFile(file, "utf8");
      const lines = text.split(/\r?\n/);
      if (lines.at(-1) === "") lines.pop();
      if (!lines.length) return "文件为空。";
      if (startLine > lines.length) return invalidArgs(`起始行超出范围，文件共 ${lines.length} 行。`);

      const end = Math.min(startLine + limit - 1, lines.length);
      const excerpt = lines.slice(startLine - 1, end).map((line, i) => {
        const content = line.length > 300 ? line.slice(0, 300) + "…[本行截断]" : line;
        return `${startLine + i}: ${content}`;
      });
      return `${path} 第 ${startLine}～${end} 行，共 ${lines.length} 行\n${excerpt.join("\n")}`;
    } catch (error) {
      return failure("READ_FAILED", error.code === "ENOENT" ? "文件不存在。" : "读取失败，请检查文件权限。");
    }
  },
});

// 3.3 文件写入：模型提供文件名和正文，程序决定写入目录和写入方式。
const workspace = new URL("./workspace", import.meta.url);

registerTool({
  name: "write",
  description: "仅在用户明确要求时，在 workspace/ 新建一个文本文件，不覆盖已有文件。",
  parameters: {
    type: "object",
    properties: {
      path: { type: "string", description: "只传文件名，如 学习笔记.md，不含目录。仅支持 .md 和 .txt" },
      content: { type: "string", description: "完整的 UTF-8 正文，最多 16 KiB" },
    },
    required: ["path", "content"],
    additionalProperties: false,
  },
  async execute({ path, content }) {
    // write 和 edit 共用文件名检查，不能让模型自行指定目录。
    if (!validFilename(path)) {
      return failure("FORBIDDEN", "拒绝写入：只允许 workspace 下的合法 .txt 或 .md 文件名。");
    }

    if (typeof content !== "string") return invalidArgs("正文必须是字符串。");
    const bytes = Buffer.byteLength(content, "utf8");
    if (bytes > 16 * 1024) return failure("TOO_LARGE", "正文超过 16 KiB，未写入。");

    try {
      await mkdir(workspace, { recursive: true });
      const info = await lstat(workspace);
      if (!info.isDirectory() || info.isSymbolicLink()) return failure("FORBIDDEN", "拒绝写入：workspace 必须是非链接目录。");
      const file = new URL(`./workspace/${path}`, import.meta.url);
      // wx 让系统在创建时检查重名，避免先检查再覆盖的风险。
      await writeFile(file, content, { encoding: "utf8", flag: "wx" });
      return `已新建 workspace/${path}（${bytes} 字节）。`;
    } catch (error) {
      if (error.code === "EEXIST") return failure("FILE_EXISTS", "目标已存在，未覆盖。", "停止写入，请用户确认是否需要修改已有文件。");
      return failure("WRITE_FAILED", "写入失败，请检查 workspace 目录和写入权限。");
    }
  },
});

function validFilename(path) {
  return typeof path === "string" && /^[\p{L}\p{N}_-]{1,64}\.(txt|md)$/iu.test(path) &&
    !/^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])\./i.test(path);
}

// 3.4 精确编辑：只接受一处完全匹配，不猜测用户想改哪一处。
registerTool({
  name: "edit",
  description: "仅在用户明确要求时，替换 workspace 中已有 .txt 或 .md 文件里唯一匹配的一段原文。",
  parameters: {
    type: "object",
    properties: {
      path: { type: "string", description: "只传文件名，不含 workspace/ 前缀" },
      oldText: { type: "string", minLength: 1, description: "要替换的完整原文，包含必要的上下文" },
      newText: { type: "string", description: "替换后的文本，空字符串表示删除该片段" },
    },
    required: ["path", "oldText", "newText"],
    additionalProperties: false,
  },
  async execute({ path, oldText, newText }) {
    if (!validFilename(path)) return failure("FORBIDDEN", "拒绝编辑：只传 workspace 中的 .txt 或 .md 文件名。");
    if (typeof oldText !== "string" || !oldText || typeof newText !== "string") return invalidArgs("必须提供非空原文和字符串新文。");
    if (oldText === newText) return failure("NO_CHANGE", "新旧文本相同，未修改。");

    const file = new URL(`./workspace/${path}`, import.meta.url);
    try {
      if (!(await lstat(workspace)).isDirectory()) return failure("FORBIDDEN", "拒绝编辑：workspace 必须是非链接目录。");
      const info = await lstat(file);
      if (!info.isFile() || info.nlink !== 1) return failure("FORBIDDEN", "拒绝编辑：只允许非链接的普通文件。");
      if (info.size > 16 * 1024) return failure("TOO_LARGE", "原文件超过 16 KiB，未修改。");
      const bytes = await readFile(file);
      if (!isUtf8(bytes)) return failure("INVALID_ENCODING", "文件不是 UTF-8 文本，未修改。");
      const text = bytes.toString("utf8");

      const start = text.indexOf(oldText);
      if (start === -1) return failure("TEXT_NOT_FOUND", "未找到完全匹配的原文，未修改。", "请用户提供最新原文，勿猜测或覆盖。");
      if (start !== text.lastIndexOf(oldText)) return failure("AMBIGUOUS_TEXT", "原文出现多次，未修改。", "根据已知上下文扩大匹配范围；无法确定时询问用户。");
      const updated = text.slice(0, start) + newText + text.slice(start + oldText.length);
      if (Buffer.byteLength(updated) > 16 * 1024) return failure("TOO_LARGE", "修改后超过 16 KiB，未修改。");

      // 写好临时文件再替换，避免写入失败时清空原文件。
      const temp = new URL(`./workspace/.${randomUUID()}.tmp`, import.meta.url);
      try {
        await writeFile(temp, updated, { flag: "wx", mode: info.mode & 0o777 });
        if (!(await readFile(file)).equals(bytes)) {
          await unlink(temp);
          return failure("FILE_CHANGED", "文件已被其他程序修改，需重新核对原文。");
        }
        await rename(temp, file);
      } catch (error) {
        if (error.code !== "EEXIST") await unlink(temp).catch(() => {});
        throw error;
      }
      return `已编辑 workspace/${path}，替换了 1 处。`;
    } catch (error) {
      return failure("EDIT_FAILED", error.code === "ENOENT" ? "文件不存在，edit 不会新建文件。" : "编辑失败，请检查文件和权限。");
    }
  },
});

// 3.5 命令执行：模型选命令，本地程序决定可执行文件和参数。
import { tmpdir } from "node:os";
import { join } from "node:path";
const runFile = promisify(execFile);
const commands = new Map([
  ["node --version", ["--version"]],
  ["node --check agent.js", ["--check", "agent.js"]],
  ["node --check models.js", ["--check", "models.js"]],
  ["node --check tools.js", ["--check", "tools.js"]],
]);

registerTool({
  name: "run_command",
  description: "查询 Node.js 版本，或检查项目 JS 文件的语法。只检查，不运行项目代码。",
  parameters: {
    type: "object",
    properties: { command: { type: "string", enum: [...commands.keys()] } },
    required: ["command"],
    additionalProperties: false,
  },
  async execute({ command }) {
    const args = commands.get(command);
    if (!args) return failure("FORBIDDEN", "拒绝执行：命令不在允许列表中。");
    if (!process.allowedNodeEnvironmentFlags.has("--permission")) return failure("UNSUPPORTED", "需要支持 --permission 的 Node.js，未执行。");
    try {
      let source;
      if (args[0] === "--check") {
        const file = new URL(args[1], import.meta.url);
        const info = await lstat(file);
        if (!info.isFile() || info.nlink !== 1) return failure("FORBIDDEN", "拒绝检查：只允许非链接的普通文件。");
        if (info.size > 256 * 1024) return failure("TOO_LARGE", "只检查 256 KiB 以内的源码。");
        source = await readFile(file);
      }
      const { stdout, stderr } = await runRestrictedNode(source);
      return `${command} | 退出码 0\nstdout: ${stdout.trim() || "（空）"}\nstderr: ${stderr.trim() || "（空）"}`;
    } catch (error) {
      if (error.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") return failure("OUTPUT_LIMIT", "输出超过 16 KiB，命令已停止。");
      if (error.killed) return failure("COMMAND_TIMEOUT", "命令执行超过 5 秒，已停止。");
      if (error.code === "ENOENT") return failure("NOT_FOUND", "找不到要检查的文件或 Node.js 程序。");
      if (!Number.isInteger(error.code)) return failure("COMMAND_FAILED", "无法执行命令，请检查本地权限。");
      // 只回传错误位置和诊断，不把源码行或完整本机路径发给模型。
      const line = error.stderr?.match(/:(\d+)\r?\n/)?.[1];
      const reason = error.stderr?.match(/^SyntaxError: .+$/m)?.[0] ?? "命令执行失败";
      return failure("COMMAND_FAILED", `${command} | 退出码 ${error.code}\nstderr: ${line ? `第 ${line} 行：` : ""}${reason}`, "分析诊断信息，不要原样重试。");
    }
  },
});

// 3.6 工具权限：只给已知的低风险工具自动放行，新工具默认需要确认。
export function permissionFor(name) {
  return ["get_time", "roll_dice"].includes(name) ? "自动" : "确认";
}

async function authorized(name, args, confirm) {
  if (permissionFor(name) === "自动") return true;
  if (typeof confirm !== "function") return false;
  return (await confirm(name, args)) === true;
}

// 3.8 MCP 适配：把服务器发现的工具接入已有注册表，不绕过 runTool 的确认。
let mcp;
export function disconnectMcp() {
  mcp?.close();
}

export async function mcpCommand(text) {
  if (text === "/mcp on" && !mcp) {
    const { connectMcp } = await import("./lib/mcp-client.js");
    const added = [];
    const client = await connectMcp(() => {
      for (const name of added) registry.delete(name);
      mcp = undefined;
    });
    try {
      for (const tool of client.tools) {
        const name = `mcp_demo_${tool.name}`;
        registerTool({
          name, description: tool.description, parameters: tool.inputSchema,
          execute: args => client.call(tool.name, args),
        });
        added.push(name);
      }
      mcp = client;
    } catch (error) {
      client.close();
      throw error;
    }
  } else if (text === "/mcp off") disconnectMcp();
  else if (text !== "/mcp" && text !== "/mcp on") return console.log("用法：/mcp、/mcp on、/mcp off");
  console.log(mcp ? `MCP 已连接，发现 ${mcp.tools.length} 个工具，输入 /tools 查看。` : "MCP 未连接。");
}

// 4.4 异常恢复：让模型看到失败原因和下一步建议，不自动重复执行工具。
function failure(code, message, next = "停止该操作，告知用户原因，不要重试。") {
  return { ok: false, code, message, next };
}

function invalidArgs(message) {
  return failure("INVALID_ARGUMENT", message, "能确定正确参数时修正后再调用，否则询问用户。");
}

export async function runTool(call, confirm, onError) {
  const result = await executeTool(call, confirm);
  if (typeof result === "string") {
    console.log(`[工具] ${call.name} → ${result.split("\n", 1)[0]}`);
    return result;
  }
  console.log(`[工具] ${call.name} → ${result.code}：${result.message}`);
  onError?.(result.code);
  return JSON.stringify(result); // 两家模型的工具结果都使用字符串。
}

// 4.8 仅隔离 run_command 的 Node 子进程，不是运行任意代码的安全边界。

async function runRestrictedNode(source) {
  const cwd = await mkdtemp(join(tmpdir(), "mini-agent-"));
  try {
    // 子进程不接收项目路径。检查时只解析标准输入，不授予文件读写权限。
    const args = source === undefined ? ["--version"] : ["--check", "--input-type=module"];
    const job = runFile(process.execPath, ["--permission", ...args], {
      cwd, shell: false, windowsHide: true, env: {}, timeout: 5000, maxBuffer: 16 * 1024,
    });
    if (source !== undefined) {
      // 子进程提前退出时，输入管道也可能报错；不能把未完整送达的输入当作成功。
      let inputError;
      job.child.stdin.on("error", error => { inputError = error; });
      job.child.stdin.end(source);
      const result = await job;
      if (inputError) throw inputError;
      return result;
    }
    return await job;
  } finally {
    await rmdir(cwd); // 仅删除本次创建的空目录，不递归删除其他内容。
  }
}

export function validateRead({ path, startLine, limit }) {
  if (!readableFiles.includes(path)) return failure("FORBIDDEN", "拒绝读取：文件不在允许列表中。");
  if (!Number.isSafeInteger(startLine) || startLine < 1) return invalidArgs("起始行号必须是正整数。");
  if (!Number.isInteger(limit) || limit < 1 || limit > 40) return invalidArgs("读取行数必须是 1 到 40 的整数。");
}
