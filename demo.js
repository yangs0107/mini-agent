// 只从演示或测试入口运行；生产入口不导入本文件。
import { copyFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

// 只替换网络边界，保留真实 SSE 解析、工具调用、事件和存档流程。
function offlineFetch(scenario) {
  let attempts = 0;
  return async (_url, { body }) => {
    attempts++;
    if (scenario === "retry" && attempts === 1) return new Response("{}", { status: 503 });
    const { messages, input } = JSON.parse(body);
    const data = obj => `data: ${JSON.stringify(obj)}\n\n`;
    if (input) {
      const usage = { input_tokens: 10, output_tokens: 5, total_tokens: 15 };
      return new Response(data({ type: "response.output_text.delta", delta: "离线 Responses 回复" }) +
        data({ type: "response.completed", response: { output: [], usage } }));
    }
    const last = messages.at(-1);
    let delta = { content: "离线回复：已收到。" };
    if (last.role === "tool") delta = { content: `真实工具结果：${last.content}` };
    else if (last.content.includes("查时间")) {
      delta = { tool_calls: [{ index: 0, id: `demo_${attempts}`, function: { name: "get_time", arguments: JSON.stringify({ timeZone: "Asia/Shanghai" }) } }] };
    }
    const choices = [{ delta, finish_reason: delta.tool_calls ? "tool_calls" : "stop" }];
    const usage = scenario === "missing" ? undefined : { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 };
    return new Response(data({ choices, usage }) + "data: [DONE]\n\n");
  };
}

export async function sandbox(run) {
  const dir = await mkdtemp(join(tmpdir(), "mini-observe-"));
  try {
    await mkdir(join(dir, "lib"));
    for (const file of ["agent.js", "models.js", "tools.js", "package.json", "demo.js",
      "lib/product.js", "lib/runtime.js", "lib/hooks.js", "lib/events.js", "lib/extensions.js", "lib/mcp-client.js"]) {
      await copyFile(new URL(file, import.meta.url), join(dir, file));
    }
    function cli(lines, limit = 2, scenario = "normal") {
      const result = spawnSync(process.execPath, ["demo.js", "--offline-child", scenario], {
        cwd: dir, input: lines.join("\n") + "\n/exit\n", encoding: "utf8", timeout: 15000,
        env: { DEEPSEEK_API_KEY: "offline-only", OPENAI_API_KEY: "offline-only", AGENT_MAX_REQUESTS: String(limit) },
      });
      if (result.error) throw result.error;
      if (result.status !== 0) throw new Error(result.stderr || `演示进程异常：${result.status}`);
      return result.stdout;
    }
    return await run(cli, dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === "--offline-child") {
    globalThis.fetch = offlineFetch(process.argv[3]);
    console.error = console.log; // 在演示记录中保留错误与正常输出的先后顺序。
    process.argv.length = 2;
    await import("./agent.js");
  } else {
    await sandbox(cli => {
      console.log("① 临时项目：模拟模型，真实本地工具；两次请求后故意触发预算保护。");
      console.log(cli(["/doctor", "/hooks on", "查时间", "/save 观察", "/sessions", "/usage 2 8", "再问一次", "/log", "/workspace"]));
      console.log("② 重启同一个临时项目：恢复对话，观察计数器和日志。");
      console.log(cli(["/load 观察", "/messages", "/usage", "/log"]));
    });
  }
}
