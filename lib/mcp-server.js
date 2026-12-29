import { createInterface } from "node:readline";

// 这个进程只认识 MCP，不需要 Agent 的代码、模型或 API Key。
const tool = {
  name: "celsius_to_fahrenheit",
  description: "把摄氏温度转换为华氏温度",
  inputSchema: {
    type: "object",
    properties: { celsius: { type: "number", description: "摄氏温度" } },
    required: ["celsius"], additionalProperties: false,
  },
};

function handle({ method, params }) {
  switch (method) {
    case "initialize":
      return { result: {
        protocolVersion: "2025-06-18", capabilities: { tools: {} },
        serverInfo: { name: "temperature-demo", version: "1.0.0" },
      } };
    case "ping":
      return { result: {} };
    case "tools/list":
      return { result: { tools: [tool] } };
    case "tools/call": {
      if (params?.name !== tool.name) return { error: { code: -32602, message: "未知工具" } };
      const args = params.arguments;
      const c = args?.celsius;
      const f = Number.isFinite(c) ? c * 1.8 + 32 : NaN;
      if (!Number.isFinite(f) || Object.keys(args).length !== 1) {
        return { result: { isError: true, content: [{ type: "text", text: "请只提供有效数值 celsius。" }] } };
      }
      return { result: { content: [{ type: "text", text: `${c} °C = ${Number(f.toFixed(2))} °F` }] } };
    }
    default:
      return { error: { code: -32601, message: "未知方法" } };
  }
}

// stdio：一行一条 JSON-RPC 消息。stdout 只写协议数据，调试日志应写 stderr。
const lines = createInterface({ input: process.stdin });
for await (const line of lines) {
  let request;
  try {
    request = JSON.parse(line);
  } catch {
    console.log(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "无效 JSON" } }));
    continue;
  }
  if (request?.id === undefined) continue; // notifications/initialized 等通知无需回复。
  console.log(JSON.stringify({ jsonrpc: "2.0", id: request.id, ...handle(request) }));
}
