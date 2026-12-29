// 第六章：模型请求的进程级配置和计数。只记录数字，不记录密钥、消息和文件内容。
export function timeoutMs() {
  const value = Number(process.env.MODEL_TIMEOUT_MS ?? 120_000);
  if (!Number.isInteger(value) || value < 1 || value > 2_147_483_647) {
    throw new Error("MODEL_TIMEOUT_MS 必须是 1 到 2147483647 之间的整数（毫秒）。");
  }
  return value;
}

function requestLimit() {
  const raw = process.env.AGENT_MAX_REQUESTS;
  if (raw === undefined) return Infinity;
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw))) {
    throw new Error("AGENT_MAX_REQUESTS 必须为非负安全整数；不设表示不限次数。");
  }
  return Number(raw);
}

let sent = 0;
const meters = new Map();

// 占用名额与检查之间没有 await。同进程并发、重试、子任务都经过这里。
export function checkBudget() {
  const limit = requestLimit();
  if (sent >= limit) throw new Error(`请求预算已用尽（${sent}/${limit}），未发送下一次请求。用 /usage 查看。`);
}

export function countAttempt(provider) {
  checkBudget();
  sent++;
  const key = provider.key;
  if (!meters.has(key)) meters.set(key, { attempts: 0, measured: 0, input: 0, output: 0 });
  meters.get(key).attempts++;
}

export function recordUsage(provider, usage) {
  const input = usage?.prompt_tokens;
  const output = usage?.completion_tokens;
  if (![input, output].every(n => Number.isSafeInteger(n) && n >= 0)) return;
  const meter = meters.get(provider.key);
  meter.measured++;
  meter.input += input;
  meter.output += output;
}

export function budgetText() {
  const limit = requestLimit();
  return `${sent}/${limit === Infinity ? "不限" : limit}`;
}

export function showUsage(provider, text) {
  const prices = text.split(/\s+/).slice(1);
  if (prices.length && (prices.length !== 2 || !prices.every(p => /^\d+(\.\d+)?$/.test(p) && Number.isFinite(Number(p))))) {
    return console.log("用法：/usage 或 /usage 输入单价 输出单价（同一货币，每百万 Token）");
  }
  console.log(`进程请求预算：${budgetText()}（所有模型，含重试）`);
  const meter = meters.get(provider.key);
  if (!meter) return console.log("当前提供商尚未发送请求。");
  const { attempts, measured, input, output } = meter;
  console.log(`${provider.model}：尝试 ${attempts} 次，完整用量 ${measured} 次，未计量 ${attempts - measured} 次`);
  if (!measured) return console.log("没有完整用量，无法估算。");
  console.log(`已知输入 ${input}，输出 ${output}，合计 ${input + output} Token`);
  if (prices.length) {
    const cost = (input * Number(prices[0]) + output * Number(prices[1])) / 1_000_000;
    console.log(`已知用量估算：${cost.toFixed(8)}（按输入单价的货币单位，非账单）`);
  }
}
