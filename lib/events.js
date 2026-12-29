// 4.6 同步事件总线：事件名 → 订阅这个事件的函数集合。
const listeners = new Map();

export function on(event, handler) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  const group = listeners.get(event);
  group.add(handler);
  return () => group.delete(handler);
}

export function emit(event, data) {
  // 本次只通知发布时已经订阅的函数。当前事件字段都是基本类型。
  const info = Object.freeze({ ...data });
  for (const handler of [...(listeners.get(event) ?? [])]) {
    try {
      handler(info);
    } catch {
      console.error(`[事件] ${event} 的一个订阅函数出错。`);
    }
  }
}

// 第二个订阅者：独立累计本次进程的统计，不保存消息、工具参数或文件内容。
const stats = { tasks: 0, completed: 0, tools: 0, ok: 0, toolMs: 0 };

on("afterTask", ({ outcome }) => {
  stats.tasks++;
  if (outcome === "COMPLETED") stats.completed++;
});

on("afterTool", ({ outcome, ms }) => {
  stats.tools++;
  if (outcome === "OK") stats.ok++;
  stats.toolMs += ms;
});

export function showEvents() {
  const average = stats.tools ? `${Math.round(stats.toolMs / stats.tools)} ms` : "暂无";
  console.log(`本次启动（所有模型）：任务结束 ${stats.tasks} 次，其中 COMPLETED ${stats.completed} 次`);
  console.log(`工具请求结束 ${stats.tools} 次，其中 OK ${stats.ok} 次，平均耗时（含确认）${average}`);
}
