import test from "node:test";
import assert from "node:assert/strict";
import { readdir, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { sandbox } from "../demo.js";

test("一问两轮：真实工具、日志、估算、预算拦截", () => sandbox(cli => {
  const out = cli(["查时间", "再问一次", "/usage 2 8", "/log"]);
  assert.match(out, /afterTool get_time OK/);
  assert.match(out, /afterTask deepseek-flash COMPLETED/);
  assert.match(out, /afterTask deepseek-flash FAILED/);
  assert.match(out, /预算已用尽（2\/2）/);
  assert.match(out, /已知输入 20，输出 10，合计 30 Token/);
  assert.match(out, /0\.00012000/);
}));

test("重启恢复、同名拒绝、默认快照兼容、提供商隔离", () => sandbox(async (cli, dir) => {
  const out = cli(["第一轮", "/save", "/save 学习", "第二轮", "/save 学习", "/save", "/openai", "/sessions"]);
  assert.match(out, /未覆盖/);
  assert.match(out, /openai 对话存档：暂无/);
  assert.match(cli(["/load", "/messages"]), /第二轮/);
  const restored = cli(["/load 学习", "/messages", "/usage", "/log"]);
  assert.match(restored, /第一轮/);
  assert.doesNotMatch(restored, /第二轮/);
  assert.match(restored, /0\/2/);
  assert.match(restored, /暂无结束事件/);
  assert.ok(!(await readdir(join(dir, "data"))).some(name => name.endsWith(".tmp")));
}));

test("无效名称和损坏 JSON 不替换历史", () => sandbox(async (cli, dir) => {
  await mkdir(join(dir, "data"));
  await writeFile(join(dir, "data", "session-deepseek-broken.json"), "{");
  const out = cli(["保留这句", "/save ../x", "/load broken", "/messages"]);
  assert.match(out, /存档名限/);
  assert.match(out, /不是有效的 JSON/);
  assert.match(out, /保留这句/);
}));

test("跨提供商共享预算，Responses 用量独立", () => sandbox(cli => {
  const out = cli(["你好", "/openai", "你好", "/usage", "/deepseek", "继续"]);
  assert.match(out, /离线 Responses 回复/);
  assert.match(out, /已知输入 10，输出 5/);
  assert.match(out, /预算已用尽（2\/2）/);
}));

test("503 重试也占名额；缺失用量不冒充零费用", () => sandbox(cli => {
  assert.match(cli(["你好", "/usage"], 2, "retry"), /尝试 2 次，完整用量 1 次，未计量 1 次/);
  assert.match(cli(["你好", "/usage 2 8"], 1, "missing"), /无法估算/);
}));

test("本地诊断、零预算和工作区摘要不泄露正文或密钥", () => sandbox(async (cli, dir) => {
  await mkdir(join(dir, "workspace"));
  await writeFile(join(dir, "workspace", "a.md"), "不应展示的内容");
  const out = cli(["/doctor", "/workspace", "/typo", "你好", "/usage"], 0);
  assert.match(out, /普通文本文件 1 个/);
  assert.match(out, /未请求模型/);
  assert.match(out, /预算已用尽（0\/0）/);
  assert.doesNotMatch(out, /offline-only|不应展示的内容|离线回复/);
  assert.match(cli(["/doctor"], -1), /非负安全整数/);
}));

test("并行任务共用最后一个名额", () => sandbox(cli => {
  const out = cli(["/sub parallel planner 方案 | reviewer 审查", "/usage"], 1);
  assert.match(out, /尝试 1 次，完整用量 1 次/);
  assert.match(out, /预算已用尽/);
}));

test("空项目只读不建目录，存档和记忆集中保存在 data/", () => sandbox(async (cli, dir) => {
  assert.match(cli(["/sessions", "/memory"]), /对话存档：暂无/);
  assert.ok(!(await readdir(dir)).includes("data"));
  cli(["/remember 颜色=蓝色", "你好", "/save"]);
  const files = await readdir(join(dir, "data"));
  assert.deepEqual(files.sort(), ["memory-deepseek.json", "session-deepseek.json"]);
  assert.match(cli(["/memory", "/load"]), /蓝色[\s\S]*已恢复 2 条消息/);
  assert.ok(!(await readdir(dir)).some(name => /^(memory|session)-/.test(name)));
}));
