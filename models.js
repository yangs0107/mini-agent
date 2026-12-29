import { createInterface } from "node:readline";
import { Readable } from "node:stream";
import * as http from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import { checkBudget, countAttempt, recordUsage, timeoutMs } from "./lib/runtime.js";
// 若启动终端配置了 HTTPS 代理，让内置 fetch 使用它，并尊重 NO_PROXY。
const proxyConfigured = Boolean(process.env.https_proxy || process.env.HTTPS_PROXY);
if (proxyConfigured && process.env.NODE_USE_ENV_PROXY !== "0") {
  http.setGlobalProxyFromEnv?.();
}
export const models = {
  deepseek: {
    url: "https://api.deepseek.com/chat/completions",
    model: "deepseek-flash",
    key: "DEEPSEEK_API_KEY",
    api: "chat",
  },
  openai: {
    url: "https://api.openai.com/v1/responses",
    model: process.env.OPENAI_MODEL?.trim() || "gpt-6-luna",
    key: "OPENAI_API_KEY",
    api: "responses",
  },
};

// Agent 只传统一的消息和工具列表；接口差异在这里处理。
export async function requestModel(provider, messages, tools = [], taskSignal, onRetry) {
  const apiKey = process.env[provider.key]?.trim();
  if (!apiKey) throw new Error(`请在启动终端中设置 ${provider.key}。`);
  if (/[^\x21-\x7e]|^["']|["']$/.test(apiKey)) {
    throw new Error(`请检查 ${provider.key}，只填密钥本身，不要包含引号、空格或 Bearer 前缀。`);
  }
  const responses = provider.api === "responses";
  const body = responses ? responsesBody(messages, tools) : {
    messages, tools: tools.length ? tools : undefined, stream_options: { include_usage: true },
  };
  // 每轮有自己的超时计时器，同一任务的所有轮次共享取消信号。
  const limitMs = timeoutMs();
  const timeout = AbortSignal.timeout(limitMs);
  const signal = taskSignal ? AbortSignal.any([taskSignal, timeout]) : timeout;
  try {
    signal.throwIfAborted();
    const response = await fetchWithRetry(provider, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: provider.model, stream: true, ...body }),
      signal,
    }, onRetry);
    // 成功响应的流只读取一次，中途断流不自动重发。
    const result = await readReply(response.body, provider);
    // 即使外层任务最终失败，已收到的模型用量仍应计入本进程。
    recordUsage(provider, result.usage);
    signal.throwIfAborted();
    return result;
  } catch (error) {
    if (signal.aborted) {
      if (signal.reason.name === "TimeoutError") {
        throw new DOMException(`${provider.model} 单次请求超过 ${limitMs} 毫秒。`, "TimeoutError");
      }
      throw signal.reason;
    }
    if (error.message !== "fetch failed" && error.message !== "terminated") throw error;
    const code = error.cause?.code ?? error.cause?.errors?.[0]?.code ?? "未知网络错误";
    const hint = proxyConfigured
      ? "请检查代理端口、代理规则和 NO_PROXY。"
      : "启动终端未设置 HTTPS_PROXY。如需代理，请配置后重新启动。";
    throw new Error(`${provider.model} ${error.message}：${code}。${hint}`);
  }
}


// Responses API 用独立的输入项表示工具请求和结果。
function responsesBody(messages, tools) {
  const input = messages.flatMap(({ role, content, tool_calls, tool_call_id }) => {
    if (role === "tool") return [{ type: "function_call_output", call_id: tool_call_id, output: content }];
    const items = content ? [{ role, content }] : [];
    for (const call of tool_calls ?? []) {
      items.push({ type: "function_call", call_id: call.id, ...call.function });
    }
    return items;
  });
  return {
    input, store: false,
    tools: tools.length ? tools.map(tool => ({ type: "function", ...tool.function, strict: false })) : undefined,
  };
}

// 两种流式协议都返回 { reply, usage, finishReason }。
async function readReply(body, provider) {
  const lines = createInterface({ input: Readable.fromWeb(body) });
  const reply = { role: "assistant", content: "" };
  const calls = [];
  let usage, finishReason;
  for await (const line of lines) {
    if (!line.startsWith("data:")) continue;
    const data = line.slice(5).trim();
    if (!data) continue;
    if (data === "[DONE]") {
      if (provider.api === "responses") break;
      if (calls.length) reply.tool_calls = calls;
      if (!provider.bufferOutput && reply.content) console.log();
      return { reply, usage, finishReason };
    }
    const chunk = JSON.parse(data);
    if (chunk.error || chunk.type === "error" || chunk.type === "response.failed") {
      throw modelError(provider, chunk.error ?? chunk.response?.error ?? chunk);
    }
    if (provider.api === "responses") {
      if (chunk.type === "response.incomplete") throw new Error(`${provider.model} 未完成回复。`);
      if (chunk.type === "response.output_text.delta" || chunk.type === "response.refusal.delta") {
        if (!provider.bufferOutput) process.stdout.write(chunk.delta);
        reply.content += chunk.delta;
      }
      if (chunk.type !== "response.completed") continue;
      for (const item of chunk.response.output) {
        if (item.type === "function_call") (reply.tool_calls ??= []).push({
          id: item.call_id, type: "function", function: { name: item.name, arguments: item.arguments },
        });
      }
      if (!provider.bufferOutput && reply.content) console.log();
      if (!reply.content && !reply.tool_calls) throw new Error("模型未返回文字或工具调用。");
      const u = chunk.response.usage;
      usage = u && { prompt_tokens: u.input_tokens, completion_tokens: u.output_tokens, total_tokens: u.total_tokens };
      return { reply, usage, finishReason: reply.tool_calls ? "tool_calls" : "stop" };
    }

    // Chat Completions 的用量可能单独到达，工具参数也可能拆成多段。
    if (chunk.usage) usage = chunk.usage;
    if (chunk.choices?.[0]?.finish_reason) finishReason = chunk.choices[0].finish_reason;
    const delta = chunk.choices?.[0]?.delta;
    if (!delta) continue;
    if (delta.content) {
      if (!provider.bufferOutput) process.stdout.write(delta.content);
      reply.content += delta.content;
    }
    if (delta.reasoning_content) reply.reasoning_content = (reply.reasoning_content ?? "") + delta.reasoning_content;
    for (const part of delta.tool_calls ?? []) {
      const call = calls[part.index] ??= { type: "function", function: { name: "", arguments: "" } };
      if (part.id) call.id = part.id;
      call.function.name += part.function?.name ?? "";
      call.function.arguments += part.function?.arguments ?? "";
    }
  }
  throw new Error("连接中断，未收到完整回复。");
}

// 仅显示状态和错误码，不输出可能含密钥或消息内容的服务端原文。
function modelError(provider, error, status, wait) {
  const codes = [...new Set([error?.code, error?.type])]
    .filter(value => typeof value === "string" && /^[a-z0-9_]{1,64}$/i.test(value));
  const detail = codes.length ? `（${codes.join(" / ")}）` : "";
  let hint = "";
  if (status === 401 || codes.includes("invalid_api_key")) hint = `请检查启动终端中的 ${provider.key}。`;
  else if (codes.includes("insufficient_quota") || codes.includes("billing_hard_limit_reached"))
    hint = "API 额度不足，请检查余额和用量上限。";
  else if (status === 429) {
    hint = codes.includes("rate_limit_exceeded") ? "请求频率或 Token 速率超限。" : "请检查请求速率和 API 额度。";
    if (/^\d+$/.test(wait)) hint += `建议 ${wait} 秒后重试。`;
  } else if (codes.includes("model_not_found") || status === 403) {
    hint = "请核对模型名称和项目权限。";
    if (provider.api === "responses") hint += "可通过 OPENAI_MODEL 指定有权限的模型。";
  }
  return new Error(`${provider.model} 请求失败：${status ? `HTTP ${status}` : "流式错误"}${detail} ${hint}`.trim());
}

// 4.3 只重试当前模型请求，不重跑 Agent Loop 或工具。整个循环共用同一个超时信号。
const retryDelays = [1000, 2000]; // 首次请求之外，最多再试两次。
const temporaryNetworkErrors = ["EAI_AGAIN", "ECONNRESET", "ETIMEDOUT", "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_SOCKET"];

async function fetchWithRetry(provider, options, onRetry) {
  const { signal } = options;
  for (let attempt = 0; ; attempt++) {
    signal.throwIfAborted();
    let delay = retryDelays[attempt];
    let reason;
    let response;
    countAttempt(provider);
    try {
      response = await fetch(provider.url, options);
    } catch (error) {
      const code = error.cause?.code ?? error.cause?.errors?.[0]?.code;
      if (!delay || !temporaryNetworkErrors.includes(code)) throw error;
      reason = code;
    }
    if (response) {
      if (response.ok) return response;
      const data = await response.json().catch(() => null);
      const error = data?.error;
      const wait = response.headers.get("retry-after");
      const quota = [error?.code, error?.type].some(code =>
        ["insufficient_quota", "billing_hard_limit_reached"].includes(code));
      if (!delay || quota || ![408, 429, 500, 502, 503, 504].includes(response.status)) {
        throw modelError(provider, error, response.status, wait);
      }
      // 服务商给出最短等待时间时，不提前重试。
      if (wait) {
        const ms = /^\d+$/.test(wait) ? Number(wait) * 1000 : Date.parse(wait) - Date.now();
        if (Number.isFinite(ms)) delay = Math.max(delay, ms);
        if (delay > 2_147_483_647) throw modelError(provider, error, response.status, wait);
      }
      reason = `HTTP ${response.status}`;
    }
    signal.throwIfAborted();
    checkBudget(); // 已耗尽时，不再等待退避时间。
    console.log(`[重试] ${reason}，${delay / 1000} 秒后第 ${attempt + 1} 次重试，可按 Ctrl+C 取消。`);
    onRetry?.("RETRY_WAIT", reason);
    await sleep(delay, undefined, { signal });
    signal.throwIfAborted();
    onRetry?.("REQUESTING", `重试 ${attempt + 1}`);
  }
}
