import { on } from "./events.js";

// 4.9 只加载明确登记的可信模块，不把用户输入拼成 import 路径。
const catalog = new Map([
  ["recap", () => import("../extensions/recap.js")],
]);
const active = new Map();

async function enable(name) {
  const { activate } = await catalog.get(name)();
  const subscriptions = [];
  const dispose = () => subscriptions.forEach(off => off());
  try {
    // 扩展在同步初始化期间登记监听，宿主负责统一解绑。
    const show = activate({
      on(event, handler) {
        subscriptions.push(on(event, handler));
      },
    });
    if (typeof show !== "function") throw new Error("扩展必须返回查看函数。");
    active.set(name, { show, dispose });
  } catch (error) {
    dispose();
    throw error;
  }
}

export async function extensionCommand(text) {
  if (text === "/extensions") {
    for (const name of catalog.keys()) console.log(`${name}：${active.has(name) ? "已启用" : "未启用"}`);
    return;
  }
  const [, action, name, extra] = text.split(/\s+/);
  if (extra || !catalog.has(name) || !["on", "off", "show"].includes(action)) {
    return console.log("用法：/extensions 或 /extensions on|show|off 名称，例如 /extensions on recap");
  }
  const instance = active.get(name);
  if (action === "on") {
    if (instance) return console.log(`${name} 已启用，不重复加载。`);
    await enable(name);
    return console.log(`已启用 ${name}。`);
  }
  if (!instance) return console.log(`${name} 未启用。`);
  if (action === "show") return console.log(instance.show());
  instance.dispose();
  active.delete(name);
  console.log(`已停用 ${name}，已取消订阅并移除本次实例。`);
}
