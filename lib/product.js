// 第六章：只在终端运行的产品功能，不作为工具暴露给模型。
import { link, lstat, mkdir, open, readdir, rename, unlink } from "node:fs/promises";
import { on } from "./events.js";
import { budgetText, showUsage, timeoutMs } from "./runtime.js";

const root = new URL("../", import.meta.url);
const help = {
  basic: "对话：直接提问；/deepseek、/openai 切换；Ctrl+C 取消，空闲时退出；/exit 退出。",
  context: "上下文：/messages /tokens /context /compact /memory /remember 键=值 /forget 键 /search 问题",
  session: "会话：/sessions /save [名称] /load [名称] /checkpoint [名称] /restore 名称 /drop 名称",
  tools: "工具：/tools /workspace /skills /skill 名称 [任务] /mcp on|off /extensions",
  plan: "计划：/plan new 目标 /plan /plan run 编号 /plan verify 编号 文件名 /plan done|undo 编号 /plan replan 原因 /plan apply|discard|clear",
  sub: "协作：/sub roles /sub run 任务 /sub as|delegate 角色 任务 /sub parallel 角色 任务 | 角色 任务 /sub orchestrate 目标 /sub review 文件 起始行 行数 关注点 /sub start|discard /sub status|messages",
  ops: "运行：/doctor /usage [输入单价 输出单价] /status /events /hooks on|off /log",
};

export function showHelp(topic) {
  if (!topic) return console.log(Object.values(help).join("\n"));
  console.log(Object.hasOwn(help, topic) ? help[topic] : `帮助主题：${Object.keys(help).join("、")}`);
}

function doctor(provider) {
  console.log(`Node ${process.version} | ${provider.model} | ${provider.api}`);
  console.log(`${provider.key}：${process.env[provider.key]?.trim() ? "已设置，未联网验证" : "未设置"}`);
  const proxy = Boolean(process.env.HTTPS_PROXY || process.env.https_proxy);
  console.log(`HTTPS 代理变量：${proxy ? "已设置" : "未设置"} | --permission：${process.allowedNodeEnvironmentFlags.has("--permission") ? "支持" : "不支持"}`);
  console.log(`单轮超时 ${timeoutMs()} ms | 进程请求预算：${budgetText()}`);
}

// 最近 20 条结束事件；不存问题、回答、参数、文件正文或错误详情。
const recent = [];
for (const event of ["afterTool", "afterTask"]) {
  on(event, ({ name, outcome, ms }) => {
    const safeName = String(name).replace(/[^a-zA-Z0-9_.:-]/g, "?").slice(0, 64);
    recent.push(`${new Date().toISOString()} ${event} ${safeName} ${outcome} ${ms} ms`);
    if (recent.length > 20) recent.shift();
  });
}

async function workspaceSummary() {
  const dir = new URL("workspace/", root);
  const info = await lstat(new URL("workspace", root)).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (!info) return console.log("workspace/ 尚未创建；查看不会创建目录。");
  if (!info.isDirectory() || info.isSymbolicLink()) throw new Error("workspace 必须是非链接目录。");
  const entries = await readdir(dir, { withFileTypes: true });
  const count = entries.filter(e => e.isFile() && /\.(md|txt)$/i.test(e.name)).length;
  console.log(`workspace/ 顶层普通文本文件 ${count} 个（.md / .txt），不读取正文。工具写入上限 16 KiB。`);
}

// 无名称时使用 data/ 下的默认文件；命名快照只允许创建，不允许覆盖。
const validName = /^[\p{L}\p{N}_-]{1,32}$/u;
export async function sessionFile(name, label, create = false) {
  if (label && !validName.test(label)) throw new Error("存档名限 1～32 个字母、数字、汉字、下划线或短横线。");
  return new URL(`session-${name}${label ? `-${label}` : ""}.json`, await dataDirectory(create));
}

async function listSessions(name) {
  const prefix = `session-${name}`;
  const entries = await readdir(await dataDirectory(), { withFileTypes: true }).catch(emptyIfMissing);
  const names = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (entry.name === `${prefix}.json`) names.push("（默认：/load）");
    if (!entry.name.startsWith(`${prefix}-`) || !entry.name.endsWith(".json")) continue;
    const label = entry.name.slice(prefix.length + 1, -5);
    if (validName.test(label)) names.push(`/load ${label}`);
  }
  console.log(`${name} 对话存档：${names.sort().join("、") || "暂无"}`);
}

export async function writeSession(file, json, named) {
  const temp = new URL(`${file.href}.${crypto.randomUUID()}.tmp`);
  const handle = await open(temp, "wx", 0o600);
  let moved = false;
  try {
    try { await handle.writeFile(json); } finally { await handle.close(); }
    if (named) await link(temp, file); // 目标存在时由文件系统拒绝，不先查再写。
    else { await rename(temp, file); moved = true; }
  } finally {
    if (!moved) await unlink(temp);
  }
}

export function reportError(command, error) {
  if (command === "/load" && error.code === "ENOENT") return console.error("找不到存档，请用 /sessions 查看。");
  if (command === "/load" && error instanceof SyntaxError) return console.error("存档不是有效的 JSON，当前对话未变。");
  if (command === "/save" && error.code === "EEXIST") return console.error("命名存档已存在，未覆盖，请换名。");
  console.error(error.message);
}

export async function localCommand(text, name, provider) {
  const [command, ...args] = text.split(/\s+/);
  if (command === "/help") return showHelp(args.join(" "));
  if (text === "/doctor") return doctor(provider);
  if (command === "/usage") return showUsage(provider, text);
  if (text === "/log") return console.log(recent.join("\n") || "本次启动暂无结束事件。");
  if (text === "/sessions") return listSessions(name);
  if (text === "/workspace") return workspaceSummary();
  console.log("未知命令或参数有误，输入 /help 查看。未请求模型。");
}

function emptyIfMissing(error) {
  if (error.code === "ENOENT") return [];
  throw error;
}

// 从干净的发行包启动时没有 data/；只有用户主动保存时才创建。
export async function dataDirectory(create = false) {
  const dir = new URL("data", root);
  if (create) await mkdir(dir, { recursive: true, mode: 0o700 });
  const info = await lstat(dir).catch(error => {
    if (create || error.code !== "ENOENT") throw error;
  });
  if (info && !info.isDirectory()) throw new Error("data 必须是非链接目录。");
  return new URL("data/", root);
}
