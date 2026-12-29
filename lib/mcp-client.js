import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

// 教学版：只启动随项目提供的服务器，沿用 Agent Loop 逐个调用工具的顺序。
export async function connectMcp(onClose) {
  const script = fileURLToPath(new URL("./mcp-server.js", import.meta.url));
  const child = spawn(process.execPath, [script], {
    shell: false, windowsHide: true, env: {}, stdio: ["pipe", "pipe", "inherit"],
  });
  const lines = createInterface({ input: child.stdout });
  let nextId = 1;
  let pending;
  let closed = false;

  function close() {
    if (closed) return;
    closed = true;
    pending?.reject(new Error("MCP 连接已关闭。"));
    child.stdin.end();
    child.kill();
    onClose();
  }
  child.on("error", close);
  child.stdin.on("error", close);
  lines.on("error", close);
  lines.on("close", close);
  lines.on("line", line => {
    try {
      const message = JSON.parse(line);
      if (!pending || message.id !== pending.id) return;
      if (message.error) pending.reject(new Error(`MCP 错误 ${message.error.code}`));
      else pending.resolve(message.result);
    } catch {
      close();
    }
  });

  function send(message) {
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...message }) + "\n");
  }

  async function request(method, params = {}) {
    if (closed || pending) throw new Error("MCP 连接不可用或正忙。");
    const id = nextId++;
    const timer = setTimeout(close, 5000);
    try {
      return await new Promise((resolve, reject) => {
        pending = { id, resolve, reject };
        send({ id, method, params });
      });
    } finally {
      clearTimeout(timer);
      pending = undefined;
    }
  }

  try {
    const protocolVersion = "2025-06-18";
    const server = await request("initialize", {
      protocolVersion, capabilities: {}, clientInfo: { name: "mini-agent", version: "1.0.0" },
    });
    if (server.protocolVersion !== protocolVersion || !server.capabilities?.tools) {
      throw new Error("MCP 版本或工具能力不匹配。");
    }
    send({ method: "notifications/initialized" });
    const { tools } = await request("tools/list");
    return {
      tools, close,
      async call(name, args) {
        const result = await request("tools/call", { name, arguments: args });
        const text = result.content.filter(item => item.type === "text").map(item => item.text).join("\n");
        if (result.isError) return { ok: false, code: "MCP_TOOL_ERROR", message: text, next: "检查参数，无法修正时询问用户。" };
        return text;
      },
    };
  } catch (error) {
    close();
    throw error;
  }
}
