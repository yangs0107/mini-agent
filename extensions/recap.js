// 每次启用都创建一份独立状态。只保留最慢一次的元数据，不保存参数或正文。
export function activate({ on }) {
  let slowest;
  on("afterTool", info => {
    if (!slowest || info.ms > slowest.ms) slowest = info;
  });

  // 返回一个查看函数，供 /extensions show recap 调用。
  return () => {
    if (!slowest) return "启用后还没有工具请求结束。";
    const { name, outcome, ms } = slowest;
    return `最慢工具请求：${name} | ${outcome} | ${ms} ms（含等待确认）`;
  };
}
