// 4.5 生命周期钩子：在固定的时机调用额外的函数，默认不打印日志。
import { on as registerHook, emit as runHooks } from "./events.js";
let logging = false;

// 用闭包配对开始与结束，任务和每个工具各自计时。
export function begin(kind, name) {
  const start = performance.now();
  runHooks(`before${kind}`, { name });
  return outcome => {
    const ms = Math.round(performance.now() - start);
    runHooks(`after${kind}`, { name, outcome, ms });
  };
}

// 这四个函数是具体的日志行为。只显示名称、结果和耗时，不记录正文或工具参数。
function log(point, detail) {
  if (logging) console.log(`[Hook] ${point} | ${detail}`);
}
registerHook("beforeTask", ({ name }) => log("beforeTask", name));
registerHook("beforeTool", ({ name }) => log("beforeTool", name));
registerHook("afterTool", ({ name, outcome, ms }) => log("afterTool", `${name} | ${outcome} | ${ms} ms`));
registerHook("afterTask", ({ name, outcome, ms }) => log("afterTask", `${name} | ${outcome} | ${ms} ms`));

export function hooksCommand(text) {
  if (text === "/hooks on") logging = true;
  else if (text === "/hooks off") logging = false;
  else if (text !== "/hooks") return console.log("用法：/hooks、/hooks on、/hooks off");
  console.log(`钩子日志：${logging ? "开启" : "关闭"}。已注册：beforeTask、afterTask、beforeTool、afterTool`);
}
