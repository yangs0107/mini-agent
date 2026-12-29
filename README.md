# Mini Agent · 零依赖 AI Agent 学习手册

这是一个用原生 JavaScript 实现的命令行 Agent。学习主流程看 [agent.js](./agent.js)，了解模型接口看 [models.js](./models.js)。项目不依赖 Pi、第三方 SDK 或数据库。

**六章课程已完成 · v0.1.0**　[项目结构](#项目结构) · [快速开始](#快速开始) · [前五章总复习](#前五章总复习从一个问题理解-agent) · [第六章产品工程](#第六章-agent-产品工程) · [命令速查](#附录-a-命令速查)

在 VS Code 中打开 `mini agent` 文件夹，终端执行 `node demo.js` 观察离线演示，`npm.cmd test` 运行回归测试。两者都不需要真实密钥。正式对话从 `node agent.js` 开始。

## 目录

[前五章总复习](#前五章总复习从一个问题理解-agent) · [快速开始](#快速开始) · [一次提问的完整路径](#一次提问的完整路径) · [复习与自测](#复习与自测) · [命令速查](#附录-a-命令速查) · [常见问题](#附录-b-常见问题)

| [第一章 Agent 基础原理](#第一章-agent-基础原理) | [第二章 上下文工程](#第二章-上下文工程) |
| --- | --- |
| [1.1 模型 API](#11-模型-api) | [2.1 消息结构](#21-消息结构) |
| [1.2 系统提示词](#12-系统提示词) | [2.2 Token 统计](#22-token-统计) |
| [1.3 短期记忆](#13-短期记忆) | [2.3 上下文窗口](#23-上下文窗口) |
| [1.4 Function Calling](#14-function-calling) | [2.4 会话持久化](#24-会话持久化) |
| [1.5 工具执行](#15-工具执行) | [2.5 上下文压缩](#25-上下文压缩) |
| [1.6 Agent Loop](#16-agent-loop) | [2.6 长期记忆](#26-长期记忆) |
| [1.7 流式输出](#17-流式输出) | [2.7 检索增强生成 RAG](#27-检索增强生成-rag) |
| [1.8 多模型切换](#18-多模型切换) | [复习与自测](#复习与自测) |

[第三章 工具体系](#第三章-工具体系) · [3.1 工具注册表](#31-工具注册表) · [3.2 文件读取](#32-文件读取) · [3.3 文件写入](#33-文件写入) · [3.4 精确编辑](#34-精确编辑) · [3.5 命令执行](#35-命令执行) · [3.6 工具权限与操作确认](#36-工具权限与操作确认) · [3.7 技能系统](#37-技能系统) · [3.8 MCP 协议](#38-mcp-协议)

[第三章小结](#第三章小结) · [第四章 Harness 工程](#第四章-harness-工程) · [4.1 运行状态管理](#41-运行状态管理) · [4.2 超时与主动取消](#42-超时与主动取消) · [4.3 错误重试](#43-错误重试) · [4.4 异常恢复](#44-异常恢复) · [4.5 Hooks 生命周期钩子](#45-hooks-生命周期钩子) · [4.6 Event Bus 事件总线](#46-event-bus-事件总线) · [4.7 Checkpoint 检查点](#47-checkpoint-检查点) · [4.8 Sandbox 沙箱隔离](#48-sandbox-沙箱隔离) · [4.9 Extension 扩展机制](#49-extension-扩展机制) · [第四章小结](#第四章小结)

[前四章复盘](#前四章复盘) · [第五章 复杂任务与多 Agent 协作](#第五章-复杂任务与多-agent-协作) · [5.1 Planning 任务拆解](#51-planning-任务拆解) · [5.2 Step Execution 步骤执行](#52-step-execution-步骤执行) · [5.3 Task Management 任务状态管理](#53-task-management-任务状态管理) · [5.4 Verification 结果验证](#54-verification-结果验证) · [5.5 Replanning 动态重新规划](#55-replanning-动态重新规划) · [5.6 Subagent 子 Agent](#56-subagent-子-agent) · [5.7 Agent Roles 角色分工](#57-agent-roles-角色分工) · [5.8 Agent Communication 任务与结果传递](#58-agent-communication-任务与结果传递) · [5.9 Parallel Execution 并行执行](#59-parallel-execution-并行执行) · [5.10 Orchestration 任务编排](#510-orchestration-任务编排) · [5.11 Multi-Agent 综合实战](#511-multi-agent-综合实战) · [第五章小结](#第五章小结)

[第六章 Agent 产品工程](#第六章-agent-产品工程) · [6.1 模块边界](#61-模块边界) · [6.2 配置与诊断](#62-配置与诊断) · [6.3 多会话存档](#63-多会话存档) · [6.4 用量与预算](#64-用量与预算) · [6.5 日志与可观测性](#65-日志与可观测性) · [6.6 离线演示与自动化测试](#66-离线演示与自动化测试) · [6.7 终端交互](#67-终端交互) · [6.8 工作区与数据边界](#68-工作区与数据边界) · [6.9 打包与交付](#69-打包与交付) · [第六章小结](#第六章小结)

建议先跑一次实验，再看对应函数，最后尝试回答自测题。下文的链接指向当前版本的源码；代码变化后，以函数名为准。

## 项目结构

```text
mini agent/
├── README.md           六章学习手册、实验、自测与命令速查
├── package.json        运行脚本和打包清单（包名 mini-agent）
├── agent.js            终端入口、对话循环、规划与多 Agent 协作
├── models.js           模型协议、流式响应、重试和认证
├── tools.js            工具注册、权限和执行边界
├── lib/                运行支持模块
│   ├── product.js      本地命令、存档与数据目录
│   ├── runtime.js      请求预算和用量统计
│   ├── events.js       事件总线
│   ├── hooks.js        生命周期钩子
│   ├── extensions.js   扩展管理器
│   ├── mcp-client.js   本地 MCP 客户端
│   └── mcp-server.js   温度转换示例服务
├── extensions/         可信扩展实现（recap.js）
├── skills/             按需加载的工作指南（review.md）
├── demo.js             离线演示入口与隔离测试环境
├── tests/              自动化测试（agent.test.js）
├── data/               私人数据：会话存档、长期记忆，不打包
└── workspace/          工具创建和编辑的文件，不打包
```

**从哪里读？** 理解原理从 [ask()](./agent.js#L23-L41) 开始，沿 [requestModel()](./models.js#L27-L70) 和 [runTool()](./tools.js#L318-L327) 追踪一次请求。观察产品行为从 [demo.js](./demo.js) 开始。核心三个文件保留在根目录，旧课程的读取与语法检查命令仍然有效。

**个人数据：** 会话和记忆只从 `data/` 读写。新安装时此目录可以不存在，第一次保存会自动创建。若从旧版导入，请先退出程序，把旧的 `session-*.json` 和 `memory-*.json` 放入 `data/`，遇到同名文件不要直接覆盖。备份时另存 `data/` 与 `workspace/`，不要将它们随源码分享。

## 快速开始

### 运行程序

建议 Node.js 24；`run_command` 需要支持 `--permission` 的版本（Node.js 22.13+ 或 24）。在项目目录打开 PowerShell。只需设置要用的那家服务商的 API Key；环境变量已配置时跳过这一步。

两家都使用启动终端传给 Node.js 的环境变量。改过 Windows 用户变量后，请退出旧 Agent，在新终端启动。如果使用 VS Code 集成终端，可能需要重启 VS Code。也可以在当前 PowerShell 里设置本次运行使用的密钥：

```powershell
$env:DEEPSEEK_API_KEY = [System.Net.NetworkCredential]::new('', (Read-Host 'DeepSeek API Key' -AsSecureString)).Password
$env:OPENAI_API_KEY = [System.Net.NetworkCredential]::new('', (Read-Host 'OpenAI API Key' -AsSecureString)).Password
```

在同一窗口选择一条启动命令，不需要 `npm install`：

```powershell
node agent.js           # 默认 DeepSeek，也可以用 npm start
node agent.js openai    # 本次启动使用 OpenAI
```

在程序里输入 `/deepseek` 或 `/openai` 切换，输入 `/exit` 退出。模型 ID 和接口地址见 [models.js 的 `models`](./models.js#L11-L24)。要切换 OpenAI 模型，在启动前设置 `$env:OPENAI_MODEL = '你的模型ID'`，选择当前项目有权调用且支持 Responses API 和函数调用的模型。更换模型 ID 后，原模型对应的会话存档无法直接加载。

### 文件与数据

| 文件 | 用途 | 创建时间 |
| --- | --- | --- |
| [agent.js](./agent.js) | Agent 循环、记忆和终端交互 | 项目自带 |
| [tools.js](./tools.js) | 工具注册、工具说明与本地执行 | 项目自带 |
| [lib/hooks.js](./lib/hooks.js) | 任务和工具调用前后的观察函数、计时与日志开关 | 项目自带 |
| [lib/events.js](./lib/events.js) | 同步事件总线与本次启动的累计统计 | 项目自带 |
| [lib/extensions.js](./lib/extensions.js) | 可信扩展目录、启用和停用 | 项目自带 |
| [extensions/recap.js](./extensions/recap.js) | 观察最慢工具请求的示例扩展 | 默认未启用 |
| [skills/review.md](./skills/review.md) | 代码审查技能的任务说明 | 项目自带 |
| [lib/mcp-client.js](./lib/mcp-client.js) | Agent 端的本地 MCP 客户端 | 项目自带 |
| [lib/mcp-server.js](./lib/mcp-server.js) | 独立的温度转换服务进程 | `/mcp on` 时启动 |
| `workspace/` | `write` 新建的文本文件，已加入 `.gitignore` | 首次写入时创建 |
| [models.js](./models.js) | 模型配置、认证、请求、流式响应与错误处理 | 项目自带 |
| [lib/product.js](./lib/product.js) / [lib/runtime.js](./lib/runtime.js) | 本地交互、存档与观察；请求参数、预算和计量 | 项目自带 |
| [demo.js](./demo.js) / [tests/agent.test.js](./tests/agent.test.js) | 临时项目演示和离线回归测试 | 不从正常入口加载 |
| [package.json](./package.json) | 模块格式、脚本、包文件清单 | 项目自带 |
| `data/session-deepseek.json` / `data/session-openai.json` | 每家提供商各一份默认快照，另支持 `session-提供商-名称.json` | `/save` 或 `/save 名称` |
| `data/memory-deepseek.json` / `data/memory-openai.json` | 每家提供商各一份长期记忆键值表 | 首次写入长期记忆 |

**隐私与费用：** 会话和记忆文件是明文，已加入 `.gitignore`。不要在消息或记忆中保存密码和密钥。普通提问会把对话历史、工具说明、工具结果和检索选中的记忆发送给当前提供商；`/compact` 也会发送较早的对话。模型请求可能收费。

**做实验前：** `/save` 会覆盖当前提供商的旧存档；`/load` 会替换内存中的对话；`/remember` 会更新同名键。若想保留已有数据，先备份对应文件，或换用新的实验键名。

## 一次提问的完整路径

用「北京现在几点？」串起两章。读图时注意：检索在进入 `ask()` 前发生一次，而工具调用可能让同一次提问多次请求模型。

```text
终端收到问题
  │
  ├─ 本地检索：readMemory → retrieve → 最多 3 条记忆
  ↓
ask：在历史消息后追加用户问题
  ↓
withContext：把记忆和技能附到请求副本里  ←──────────────┐
  ↓                                                   │
requestModel → readReply：发送请求、接收流式回复         │
  ↓                                                   │
模型要求调用工具？ ── 是 → runTool → 追加工具结果 ──────┘
  │ 否
  ↓
保留本轮消息和用量，等待下一次输入
```

这里的「保留」指保存在内存中。只有 `/save` 才会把会话写入磁盘。`/remember` 写的是另一份独立的长期记忆文件。

## 第一章 Agent 基础原理

**本章目标：** 能解释一次用户输入如何变成一次或多次模型请求，以及模型和本地程序分别负责什么。

### 1.1 模型 API

**重点：** `fetch` 负责把输入发送到模型服务。请求头携带认证信息，请求体描述模型、消息、工具和流式选项。模型服务不直接访问你的本地文件。

**源码：** [models.js 中的 `requestModel()`](./models.js#L27-L70)。

**实验：** 对照 `headers` 和 `body` 找到密钥、模型 ID、`messages`、`tools`、`stream`。不要打印真实密钥。

**自测：** 为什么输入 `/messages` 时，即使没有 API Key 也能看到内容？

### 1.2 系统提示词

**重点：** `system` 描述期望行为，例如「查询当前时间必须调用 get_time」。模型能请求哪些工具取决于 `tools`，实际能执行什么由本地代码决定。

**源码：** [`system`](./agent.js#L7)、[传给模型的工具列表](./agent.js#L384)。

**实验：** 刚启动时输入 `/messages`，找到第一条消息。再查阅 `requestModel()`，确认工具说明和系统提示分别放在哪里。

**自测：** 如果只把提示词改成「你可以读取文件」，却不写读取函数，Agent 能获得本地文件内容吗？

### 1.3 短期记忆

**重点：** 本项目每次都把历史消息和新问题一起发给模型。`ask()` 先构造本轮消息，拿到最终回答后才更新 `provider.messages`。失败的请求不会把半轮对话留在历史里。

**源码：** [`providers`](./agent.js#L8-L11)、[`ask()`](./agent.js#L23-L33)。

**实验：** 不执行 `/remember`，依次输入「这次实验的代号是松塔」「刚才的代号是什么？」和 `/messages`。重启程序后再次查看 `/messages`。

**自测：** 为什么连续追问时模型知道代号，重启后却可能不知道？

### 1.4 Function Calling

**重点：** 工具说明是一份参数约定。模型返回工具名、参数和调用 ID，表示「想执行什么」。这时电脑还没有查时间。

**源码：** [`get_time` 工具说明](./tools.js#L41-L48)、[models.js 中的 `readReply()`](./models.js#L89-L145)。

**实验：** 问「东京现在几点？」，再输入 `/messages`。在第一条含 `tool_calls` 的助手消息中找到 `id`、`function.name` 和 `function.arguments`。

**自测：** 哪些字段由程序事先定义？哪些值是模型针对这次提问生成的？

### 1.5 工具执行

**重点：** `runTool()` 检查工具名称、解析参数，再调用对应的 `execute()`。例如 `get_time` 用 `new Date()` 读取本机时间，转换为指定时区。工具返回值交给模型继续处理。

**源码：** [`runTool()`](./tools.js#L318-L327)、[`executeTool()`](./tools.js#L21-L38)、[`get_time` 的实现](./tools.js#L49-L57)。

**实验：** 对照终端的 `[工具]` 日志和 `/messages` 中的 `tool` 消息。日志是给你看的；模型看到的是加入消息数组的结果。

**自测：** 如果时区无效，`runTool()` 是退出整个程序，还是把错误作为工具结果交回模型？

### 1.6 Agent Loop

**重点：** 模型没有请求工具时直接结束；有请求时，程序执行工具，把结果加入消息数组，再请求模型。一次提问最多进行 6 轮模型交互；第 4.3 课加入的网络重试不额外占用轮次。

**源码：** [`ask()`](./agent.js#L23-L41)。

**实验：** 启动新会话，问「北京现在几点？」，再输入 `/messages` 和 `/tokens`。假设只调用一次工具，过程如下：

```text
请求 1：system → user
返回 1：assistant 请求调用 get_time
本地执行：runTool 返回时间，程序追加 tool 消息
请求 2：system → user → assistant → tool
返回 2：assistant 给出最终回答
```

**自测：** 为什么一次提问会产生两次请求，最终历史却有五条消息？

### 1.7 流式输出

**重点：** `readReply()` 逐行读取流式响应。文本片段直接显示；同一次工具调用的参数可能被拆成多段，要按调用索引拼好后再解析。用量数据也可能单独到达。

**源码：** [models.js 中的 `readReply()`](./models.js#L89-L145)。

**实验：** 让模型写一段较长的介绍，观察回答逐段出现。DeepSeek 关注 `delta.content`、`delta.tool_calls`、`chunk.usage` 和 `[DONE]`。OpenAI 关注 `response.output_text.delta` 和 `response.completed`。

**自测：** 如果只收到 `{"timeZone":"Asia/`，为什么不能立即对这段参数执行 `JSON.parse()`？

### 1.8 多模型切换

**重点：** `active` 选择提供商。DeepSeek 和 OpenAI 各自维护消息数组、最近用量、会话存档与长期记忆。切换本身不调用 API。

**源码：** [`providers`](./agent.js#L8-L11)、[终端入口](./agent.js#L229-L246)。

**实验：** 在 DeepSeek 中完成一次对话，然后依次输入 `/messages`、`/openai`、`/messages`、`/deepseek`、`/messages`。

**自测：** 切换与重启有什么不同？切回来时，程序从内存还是磁盘取回原对话？

[返回目录](#目录)

## 第二章 上下文工程

**本章目标：** 能解释一条信息从哪里来、为什么进入本次请求、占多少空间，以及什么时候该保存、压缩或检索它。

### 2.1 消息结构

**重点：** `/messages` 展示当前提供商已保存的对话和工具字段，不是上一次 HTTP 请求的完整内容。工具说明和临时附加的检索资料不会作为独立消息显示。

| 角色 | 表示什么 | 查时间时的例子 |
| --- | --- | --- |
| `system` | 行为指引 | 查询当前时间必须使用工具 |
| `user` | 用户问题 | 北京现在几点？ |
| `assistant` | 模型的工具请求或最终回答 | 请求 `get_time`，随后给出答案 |
| `tool` | 本地程序返回的执行结果 | 当前日期和时间 |

**源码：** [`ask()`](./agent.js#L23-L41)、[`/messages`](./agent.js#L257-L258) 与 [showMessages](./agent.js#L635-L639)。

**实验：** 从新会话开始，逐行输入：

```text
/messages
北京现在几点？
/messages
```

找出 `assistant.tool_calls[0].id` 和 `tool.tool_call_id`。两者应相同，说明工具结果对应哪次调用。

**自测：** 最终回答在什么时候进入历史？它第一次作为输入发给模型是在什么时候？

### 2.2 Token 统计

**重点：** Token 是模型处理文本的单位，不等于字数或消息数。`/tokens` 读取服务商的统计，汇总最近一次成功普通提问中的各次请求。

| 字段 | 含义 |
| --- | --- |
| `prompt_tokens` | 本次请求的输入，包括历史、新问题、工具说明及附加资料等 |
| `completion_tokens` | 模型生成的输出，可能包含工具调用参数等未直接展示的内容 |
| `total_tokens` | 服务商报告的本次请求总用量 |

**源码：** [models.js 统一两家用量字段](./models.js#L122-L128) → [`ask()` 保存各次统计](./agent.js#L23-L32) → [`showTokens()`](./agent.js#L44-L61)。缺失的用量会标明，不当成零。

**实验：** 比较两次相同提问的输入量，再观察查时间产生了几次请求。

```text
只回复“好”
/tokens
只回复“好”
/tokens
北京现在几点？
/tokens
```

**自测：** 用户输入完全一样，第二次输入 Token 为什么通常更多？第一轮生成的工具参数到了第二轮算输入还是输出？

### 2.3 上下文窗口

**重点：** 窗口约束单次请求，不能把多次请求的累计用量当作窗口占用。`/context` 只查看最近一次成功普通提问的最后一次请求；它不一定是最大的一次。

**源码：** [`showContext()`](./agent.js#L64-L82)。`.at(-1)` 取最后一次统计，`limit - reserve` 计算模拟输入预算。

**实验：** 接着上一节执行：

```text
/context
/context 8192 1024
/context 8192 2048
```

假设输入和输出共享 8192 Token，预留 1024 给输出，输入预算就是 7168。若上次输入为 200，则模拟余量为 6968。实际输出不再扣一次，因为已用预留值代替。

这些参数不改变 API 配置，也不代表模型的真实上限。下次请求还会加入新消息，因此结果不是下次请求的精确剩余空间。

**自测：** 两次请求分别使用 600 和 700 Token，单次窗口为 1000。能仅凭合计 1300 就断定超限吗？

### 2.4 会话持久化

只想在本次启动期间尝试多条对话分支、不想覆盖存档？参见 [4.7 检查点](#47-checkpoint-检查点)。

**重点：** 退出程序会清空内存。`/save` 把对话写到磁盘，`/load` 将对话读回内存。恢复会话不等于调用模型，也不会缩短历史。

```text
/save：消息数组 → JSON.stringify → 会话文件
/load：会话文件 → JSON.parse → 当前系统提示 + 已保存的历史
```

**源码：** [`saveSession()`](./agent.js#L85-L96)、[`loadSession()`](./agent.js#L97-L111)、[第六章新增命名快照](#63-多会话存档)。加载时检查模型和消息格式，替换而非追加历史，并清空旧用量。

**实验：** 确认当前提供商的旧存档可以被覆盖后，输入：

```text
本次实验的代号是松塔，请只回复收到。
/save
/exit
```

重新运行 `node agent.js`，切回原提供商，再输入：

```text
/messages
/load
/messages
本次实验的代号是什么？
```

比较两次 `/messages`，比只看模型是否答对更能验证历史是否恢复。恢复后若要保留新对话，需要再次 `/save`。

**自测：** 如果恢复了一段很长的历史，为什么下一次提问仍可能超出窗口？

### 2.5 上下文压缩

**重点：** `/compact` 用一组摘要问答替换较早的对话，保留系统提示和最近两轮完整原文。至少有 4 轮对话才会请求摘要。旧历史必须仍能装进摘要请求，不能等到任意长度再压缩。

```text
压缩前：系统提示 + 第 1 轮 + 第 2 轮 + 第 3 轮 + 第 4 轮
压缩后：系统提示 + 前两轮的摘要问答 + 第 3 轮 + 第 4 轮
```

**源码：** [`compact()`](./agent.js#L114-L139)。按 `user` 消息定位轮次，防止把工具调用和结果拆开。摘要请求禁用工具。请求失败、摘要不完整或序列化后的记录没有变短时，程序保留原文。

**实验：** 新开会话，不执行 `/load` 或 `/save`，逐行输入：

```text
我正在开发一个零依赖的命令行助手，代号是蓝莓。请给我三条建议。
我只使用 JavaScript，不引入数据库。请列出两种存储方式。
北京现在几点？
请只回复“收到”。
/messages
/compact
/messages
项目代号是什么？有哪些技术约束？
/tokens
```

检查代号、技术约束和最近两轮的工具记录。字符数变少不保证 Token 等比例减少。摘要用量单独显示；`/tokens` 和 `/context` 仍查看最近一次普通提问。压缩只修改内存，检查摘要后再决定是否覆盖存档。

**自测：** 如果摘要遗漏了关键约束，有哪些办法找回它？哪些信息值得独立保存？

### 2.6 长期记忆

**重点：** 会话存档记录「聊过什么」，长期记忆记录「以后还要用哪些事实」。两者都是本地文件，但写入时机和使用方式不同。程序只保存你明确指定的记忆。

**源码：** [`readMemory()`](./agent.js#L146-L159)、[`memoryCommand()`](./agent.js#L161-L186)、[`withContext()`](./agent.js#L189-L196)。当前版本会先检索，再把选中的记忆附在最新用户问题的副本上，不改写原始问题。

**实验：** 先用 `/memory` 检查同名键，再写入一条事实，不执行 `/save`：

```text
/remember 实验代号=蓝莓
/memory
/exit
```

重启后不要执行 `/load`，依次输入：

```text
/messages
/memory
我的实验代号是什么？
/forget 实验代号
/memory
```

刚重启时 `/messages` 只有系统提示，`/memory` 却能看到代号。`/forget` 不会删除历史回答或旧存档。若要验证删除效果，请再次重启，不加载旧会话。

**自测：** 为什么 `/messages` 中看不到独立的记忆条目，模型却能读到它？这些资料会占用输入 Token 吗？

### 2.7 检索增强生成 RAG

**重点：** 记忆决定存什么，检索决定这次选什么。当前版本使用本地关键词检索，每个键值对是一个知识片段。**普通提问自动检索；`/search` 只预览，不调用模型。**

| 步骤 | 当前实现 | 源码 |
| --- | --- | --- |
| 检索 Retrieval | 提取关键词，给记忆打分，最多选 3 条 | [`keywords()`、`retrieve()`](./agent.js#L199-L226) |
| 增强 Augmentation | 把选中的键值对附到本次请求的副本 | [`withContext()`](./agent.js#L189-L196) |
| 生成 Generation | 把增强后的请求发给模型，接收回答 | [`ask()` 调用模型](./agent.js#L27) |

[终端入口](./agent.js#L278-L284) 区分预览与普通提问。预览与 [answer()](./agent.js#L348-L360) 调用同一个 `retrieve()`。没有命中时不附加长期记忆，已有聊天历史仍会发送。

**实验：** 确认没有同名键后输入以下内容。只有最后一行会调用模型。

```text
/remember 蓝莓启动命令=npm start
/remember 蓝莓开发语言=JavaScript
/remember 午餐偏好=面条
/search 蓝莓的启动命令是什么？
/search 怎样运行程序？
蓝莓的启动命令是什么？
```

中文取相邻两个字，英文和数字按整词匹配。每个不同的查询词命中键加 2 分，命中值加 1 分。只看实验中的三条记忆，第一次检索的结果如下：

| 记忆键 | 命中的词 | 得分 | 是否入选 |
| --- | --- | ---: | --- |
| 蓝莓启动命令 | 蓝莓、启动、动命、命令 | 8 | 是 |
| 蓝莓开发语言 | 蓝莓 | 2 | 是 |
| 午餐偏好 | 无 | 0 | 否 |

第二个问题意思相近，却可能没有词重合。分数衡量字面匹配，不代表答案正确的概率。当前实现逐条扫描本地记忆，限制的是条数，不是总 Token 数。大文档切分、语义检索和重排序可留待进阶学习。

**自测：** 模型答错时，怎样用 `/search` 判断是「没找到资料」还是「找到了却没用对」？

[返回目录](#目录)

## 复习与自测

### 四组容易混淆的概念

| 对比 | 区别 |
| --- | --- |
| Function Calling 与工具执行 | 前者是模型提出调用请求，后者是本地程序执行函数。 |
| Token 消耗与上下文窗口 | 前者可以跨请求累加，后者限制单次请求。 |
| 会话存档与长期记忆 | 前者用于恢复一段对话，后者用于跨会话复用事实。 |
| 压缩与检索 | 压缩把较早的历史改写成摘要，检索只为本次提问选择相关资料。 |

### 综合实验：追踪一条信息

启动空白会话，使用一个未占用的记忆键。逐行执行，先预测结果，再看终端输出。

```text
/remember 复习城市=东京
/search 复习城市现在几点？
复习城市现在几点？
/messages
/tokens
/context 8192 1024
/forget 复习城市
```

完成后，尝试不看源码画出这次请求的流程，并回答：

1. 哪些输入只操作本地文件，哪一步才调用模型？
2. 模型从哪里知道城市是东京？程序从哪里得到当地时间？
3. 若模型只调用一次工具，哪两次请求会带上检索选中的城市？
4. 为什么 `/messages`、`/tokens` 和 `/context` 看起来都在描述同一次提问，数字却不同？
5. 删除记忆后，当前会话为什么仍可能知道城市？怎样验证它确实已从长期记忆中删除？

如果能解释这五个问题，就可以进入工具体系。需要回看时，从[完整路径](#一次提问的完整路径)定位到相应函数。

## 第三章 工具体系

### 3.1 工具注册表

**重点：** 第一章里，程序只认识 `get_time`。如果新增工具都要在 `ask()` 或 `runTool()` 里写一个判断，工具越多，主流程就越难读。现在用一个 `Map` 把工具名和它的说明、执行函数放在一起。新增同类工具只需在 `tools.js` 注册，主循环不需要知道具体工具名。

```text
启动时：registerTool() → registry
                           ├─ get_time  → 说明 + 查询时间的函数
                           ├─ roll_dice → 说明 + 掷骰子的函数
                           ├─ read      → 说明 + 读取项目文件的函数
                           ├─ write     → 说明 + 新建文本文件的函数
                           ├─ edit      → 说明 + 精确替换文本的函数
                           └─ run_command → 说明 + 执行指定命令的函数

提问时：listTools() → 只把说明发给模型
调用时：模型返回名称和参数 → runTool() 按名称查表 → execute(参数)
返回时：ask() 把结果写成 tool 消息，带上原调用 ID，再请求模型
```

**源码：** 建议先读 [tools.js](./tools.js)，再看 `agent.js` 中的两个调用点。

| 步骤 | 位置 | 观察重点 |
| --- | --- | --- |
| 注册 | [`registerTool()`](./tools.js#L8-L13) | 同名注册会报错，避免无意覆盖。 |
| 提供说明 | [`listTools()`](./tools.js#L15-L18) → [`requestRound()`](./agent.js#L380-L388) | `name`、`description` 和 `parameters` 发给模型，`execute` 留在本地。 |
| 分发执行 | [`agent.js` 第 35～38 行](./agent.js#L35-L38) → [`runTool()`](./tools.js#L318-L327) → [`executeTool()`](./tools.js#L20-L38) | 只允许调用注册表中已有的名字，参数先解析为对象，再交给具体工具检查。 |
| 具体实现 | [`get_time`](./tools.js#L41-L57)、[`roll_dice`](./tools.js#L59-L71) | 对比 `timeZone` 和 `sides`。即使参数说明写了范围，执行时也要再次检查。 |

**实验一：只看清单，不请求模型。** 在 VS Code 终端执行 `node agent.js`，确认提示符为 `[deepseek]`。然后输入：

```text
/tools
/messages
```

`/tools` 是本地命令，展示当前已注册的工具，不会执行它们，也不会写入对话。`roll_dice` 则是模型可以请求执行的工具，不是斜杠命令。

**实验二：追踪一次真实调用。** 依次输入：

```text
请调用 roll_dice 掷一次 20 面骰子，告诉我点数。
/messages
/tokens
```

找出 `assistant.tool_calls` 中的 `roll_dice` 和 `sides`，再对照终端的 `[工具]` 日志、`tool` 消息和最终回答。只看到模型回答一个数字，不足以证明它执行了工具。

**实验三：绕过模型单独测试工具。** 用 `/exit` 退出后，在项目目录的 PowerShell 里运行：

```powershell
node --input-type=module -e "import { runTool } from './tools.js'; await runTool({ name: 'roll_dice', arguments: JSON.stringify({ sides: 1 }) });"
```

预期得到「面数必须是 2 到 100 的整数」。这说明限制由本地代码执行，而不只是写在给模型的说明里。

**自测：** 如果要添加一个 `flip_coin` 抛硬币工具，需要修改哪些文件？为什么工具注册成功不代表模型每次都会选择它？

> 从 3.6 版起，复习 3.2～3.5 的实验时，请先核对终端显示的操作和参数。确认符合预期再输入 `y`，直接回车会拒绝本次操作。

### 3.2 文件读取

**重点：** 3.1 建立了工具注册表，这一课只在 `tools.js` 注册新工具 `read`，不改 `ask()` 或模型接口。模型指定要读的文件和范围，本地程序决定是否允许，读取后把选定的文本作为 `tool` 消息交给模型。`read` 是模型可以调用的工具，不是 `/read` 终端命令。

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `path` | 是 | 只接受 `README.md`、`package.json`、`agent.js`、`models.js`、`tools.js` 这五个文件名 |
| `startLine` | 否 | 从第几行开始，默认 1 |
| `limit` | 否 | 读取几行，默认 40，范围 1～40 |

**源码与数据流：**

1. [tools.js 第 74～88 行](./tools.js#L74-L88)：注册名称和参数说明。`enum` 告诉模型可选的文件名。
2. [第 89～100 行](./tools.js#L89-L100)：`execute()` 再次检查参数，以 `tools.js` 所在目录定位文件。拒绝目录、链接和超过 256 KiB 的文件。通过检查后，`readFile()` 将整个小文件读入本地内存。
3. [第 101～115 行](./tools.js#L101-L115)：截取指定行、添加行号，每行超过 300 个 UTF-16 代码单元时截断。`startLine: 23, limit: 5` 对应第 23～27 行，而不是读到第 5 行。
4. [agent.js 第 35～38 行](./agent.js#L35-L38)：`await handleTool()` 等待文件读取完成，把返回文本和 `tool_call_id` 加入对话。终端的 `[工具]` 日志只打印首行，`/messages` 可查看返回的片段。

**实验一：让 Agent 读自己的主循环。** 重新运行 `node agent.js`，逐行输入：

```text
/tools
请调用 read，读取 agent.js 从第 23 行开始的 5 行。根据代码解释模型请求如何进入 requestRound。
/messages
/tokens
```

检查 `assistant.tool_calls` 中的参数、`tool` 消息中的第 27 行以及模型的回答。普通提问会调用模型；读取的片段会发给当前提供商，后续还可能出现在对话存档中。不要把密钥等敏感内容写入这些文件。

**实验二：单独验证权限，不调用模型。** 退出 Agent，在项目目录的 PowerShell 执行：

```powershell
node --input-type=module -e "import { runTool } from './tools.js'; await runTool({ name: 'read', arguments: JSON.stringify({ path: '../agent.js' }) }, () => true);"
```

预期结果是「拒绝读取：文件不在允许列表中」。这个单独测试用 `() => true` 模拟用户确认，证明即使同意操作，路径白名单仍然生效。这里的白名单适合学习，并非操作系统沙箱。

**自测：** 为什么 `parameters` 里写了 `enum`，`execute()` 里还要再次检查？为什么文件内容不应全部塞进上下文？

### 3.3 文件写入

**重点：** `read` 返回已有信息，`write` 会改变磁盘上的状态。模型生成文件名和正文，本地程序检查权限后才真正创建文件。`write` 只负责新建，修改已有文件留给下一课 `edit`。主循环和模型接口都不需要改变。

| 参数 | 含义 | 限制 |
| --- | --- | --- |
| `path` | 文件名，例如 `笔记.md` | 不含目录；主名 1～64 个字母、数字、下划线或短横线，支持汉字；仅 `.md`、`.txt` |
| `content` | 完整正文 | UTF-8 编码后最多 16 KiB，不是 16K Token |

**源码与改动：**

1. [tools.js 第 118～132 行](./tools.js#L118-L132)：注册 `write`。`workspace/` 固定在项目根目录，模型不能指定另一个目录。
2. [第 133～141 行](./tools.js#L133-L141)：检查文件名、正文类型和字节数，拒绝 `../`、绝对路径及 Windows 设备名。
3. [第 143～155 行](./tools.js#L143-L155)：建立并检查目录，拒绝目录链接。`writeFile()` 使用 `flag: "wx"`，让系统只在目标不存在时创建文件。即使两次请求同时写同名文件，也只有一次能创建成功。

**实验一：创建文件。** 重新运行 `node agent.js`，依次输入：

```text
/tools
请调用 write 新建 打卡.md，正文只写：第一天：学会读取文件。
/messages
```

在 VS Code 里打开 `workspace/打卡.md`，对照 `assistant.tool_calls` 中的参数和 `tool` 返回的结果。`/tools` 只是查看清单；用自然语言要求调用 `write`，而不是输入 `/write`。本课不扩大 `read` 的白名单，生成的文件请直接在编辑器里查看。

**实验二：验证拒绝覆盖。** 再输入：

```text
请再次调用 write，用同名文件 打卡.md 写入“第二天”，不要换名，失败就停止。
```

如果模型确实发起调用，应看到「目标已存在，未覆盖」。在编辑器里确认第一天的内容仍在。只看模型的口头回答不足以验证写入结果。

**注意：** 从 3.6 起，模型请求创建文件时需要用户逐次确认。工具说明里的「仅在用户明确要求时」只是行为指引；目录、后缀、大小和禁止覆盖才是代码执行的限制。请勿写入密钥或隐私信息。写入后即使模型下一轮请求失败或通过 `/load` 恢复会话，已创建的文件也不会自动撤销。

**自测：** 为什么不能简单地把 `wx` 换成 `w` 来实现修改文件？如果只想更新打卡记录里的一行，如何确认改动前的内容仍是你预期的版本？

### 3.4 精确编辑

**重点：** 写入是底层操作，编辑是决定如何改变原文。本项目的 `write` 只新建文件；`edit` 只修改已有文件。模型不需要生成整份文件，只提交一处修改。程序读取原文，在内存中拼出完整的新版本，再写回磁盘。

| 参数 | 含义 | 示例 |
| --- | --- | --- |
| `path` | `workspace/` 中已有的文件名，不含目录 | `练习.md` |
| `oldText` | 非空原文，必须完全匹配且只出现一次 | `第一课：待办` |
| `newText` | 替换后的文本，空字符串表示删除这段文字 | `第一课：完成` |

**源码：**

1. [tools.js 第 158～190 行](./tools.js#L158-L190)：与 `write` 共用文件名规则。只处理 `workspace/` 中非链接的 UTF-8 普通文本文件，修改前后都不能超过 16 KiB。
2. [第 192～196 行](./tools.js#L192-L196)：`indexOf` 找第一次匹配，`lastIndexOf` 找最后一次。未找到或两个位置不同都拒绝修改。找到唯一位置后拼接「前缀 + 新文 + 后缀」。空格、标点、大小写和换行都必须匹配。
3. [第 198～214 行](./tools.js#L198-L214)：先写临时文件，再核对磁盘上的原文，最后重命名替换。核对不是文件锁，请避免多个程序同时编辑。从 3.6 起需要逐次确认，但不支持自动撤销，先用练习文件实验。

**实验：** 重启 `node agent.js`，确保 `练习.md` 是未使用过的文件名。下面每行是一次独立输入。执行后在 VS Code 打开 `workspace/练习.md` 检查内容，`read` 仍只允许读取项目白名单文件。

```text
/tools
请用 write 创建练习.md，正文只有两行，第一行是“第一课：待办”，第二行是“第二课：待办”，不含引号。
请只调用一次 edit，把练习.md 中的“待办”替换为“完成”。若失败就停止，不要重试。
请调用 edit，把练习.md 中的“第一课：待办”替换为“第一课：完成”。
/messages
```

第一次若确实只传入 `待办`，工具会拒绝，因为有两处匹配。第二次增加了上下文，只有第一行会变。用 `/messages` 检查模型实际生成的 `oldText` 和工具结果。

**自测：** `oldText` 没有命中时，为什么应该核对原文，而不是退回到覆盖整个文件？为什么 `edit` 仍会调用 `writeFile()`，却不需要模型输出整份文件？

### 3.5 命令执行

**重点：** 让模型根据真实的程序输出回答问题。`run_command` 是模型可以调用的工具，不是 `/run_command` 终端命令。这一课用 Node.js 的 `execFile()` 启动子进程，不需要安装 Bash，也不让模型直接执行任意 Shell 字符串。

| `command` 允许值 | 用途 | 成功时的典型结果 |
| --- | --- | --- |
| `node --version` | 查看实际使用的 Node.js 版本 | `stdout` 是版本号 |
| `node --check agent.js` | 检查主循环文件的语法 | 退出码 0，通常没有文字输出 |
| `node --check tools.js` | 检查工具文件的语法 | 同上 |
| `node --check models.js` | 检查模型接口文件的语法 | 同上 |

**源码与改动：**

1. [tools.js 第 220～226 行](./tools.js#L220-L226)：`commands` 把四个允许的命令名映射到固定参数数组。模型只能从中选择，不能指定可执行文件路径。
2. [第 228～247 行](./tools.js#L228-L247)：注册 `run_command`，用 `enum` 告诉模型有哪些选项，再用 `commands.get()` 在本地检查。未命中不会启动子进程。
3. [第 331 行起](./tools.js#L331)：用 `process.execPath` 指定当前 Node.js，通过 `execFile` 传递参数。[4.8 沙箱隔离](#48-sandbox-沙箱隔离) 改为在临时目录用标准输入检查模块，不继承 API 密钥，关闭 Shell，设置 5 秒超时和每个输出流 16 KiB 上限。失败时返回简短诊断，而不是完整本地路径或整段源码。
4. [agent.js 第 35～38 行](./agent.js#L35-L38)：沿用原来的工具分发逻辑，命令的结果也会以 `tool` 消息发给模型。终端日志只显示首行，完整工具结果用 `/messages` 查看。

**实验一：比较有输出与无输出的成功命令。** 重启 `node agent.js`，依次输入：

```text
/tools
请调用 run_command 执行 node --version，告诉我版本和退出码。
请调用 run_command 执行 node --check agent.js，说明语法检查是否通过。
/messages
```

`stdout` 是标准输出，`stderr` 是诊断输出。对上面两条命令，退出码 0 表示成功；非零表示失败。`--check` 只解析文件，不运行项目代码。即使出现语法错误，工具也会把失败信息交回模型，而不是让 Agent 直接退出。

**实验二：直接验证本地限制。** 用 `/exit` 退出后，在项目目录的 PowerShell 执行以下命令，不会请求模型：

```powershell
node --input-type=module -e "import { runTool } from './tools.js'; await runTool({ name: 'run_command', arguments: JSON.stringify({ command: 'node agent.js' }) }, () => true);"
```

这里用 `() => true` 模拟一次用户确认。命令仍不在白名单内，预期提示「拒绝执行：命令不在允许列表中」。比较 `node agent.js` 与 `node --check agent.js` 的区别：前者会启动另一个 Agent，后者只检查语法。当前未开放通用脚本执行，也没有实现操作系统沙箱。

**自测：** 为什么 `stdout` 为空不能直接判定失败？语法检查通过能否证明工具逻辑正确？如果要开放更多命令，哪些操作应先请用户确认？

### 3.6 工具权限与操作确认

**重点：** 模型可以请求使用工具，但不能替你授权。工具注册决定「有没有」，权限策略决定「要不要问」，工具自己的参数检查决定「这次具体操作是否允许」。

| 工具 | 策略 | 原因 |
| --- | --- | --- |
| `get_time`、`roll_dice` | 自动 | 不读写项目文件，不启动外部程序 |
| `read` | 逐次确认 | 文件片段会作为工具结果发给模型 |
| `write`、`edit` | 逐次确认 | 新建或修改磁盘上的文件 |
| `run_command` | 逐次确认 | 启动子进程；确认后仍限于四条白名单命令 |
| 后续新增的工具 | 默认确认 | 只有明确加入自动列表才会跳过确认 |

**源码与改动：**

1. [tools.js 第 266～274 行](./tools.js#L266-L274)：`permissionFor()` 决定策略，`authorized()` 检查本次授权。没有确认函数时，需要确认的操作默认拒绝。
2. [agent.js 的 handleTool()](./agent.js#L390-L412)：将确认回调传给 `runTool`，只在需要授权时调用 `confirmTool()`。
3. [tools.js 第 21～38 行](./tools.js#L21-L38)：查找已注册工具并解析 JSON，在调用 `execute` 前等待授权。拒绝时直接返回未执行的原因，主循环仍按原来的 `tool_call_id` 把结果交回模型。
4. [agent.js 第 302 行](./agent.js#L302)：终端展示工具名、参数和当前提供商。输入 `y` 或 `Y` 并回车，只同意这一次；直接回车、其他回答或非交互式输入均拒绝。确认答复本身不会成为用户消息。

**动手实验：** 在 VS Code 终端重新启动 `node agent.js`，逐条输入，等上一步完成再继续。

```text
/tools
请调用 roll_dice 掷一次六面骰子。
请只调用一次 run_command，执行 node --version。若未获授权就停止。
```

掷骰子应直接执行。看到 `[权限] run_command` 后先直接回车拒绝。待模型回答后，输入 `/messages`，检查对应 `tool` 消息中是否显示「未执行」。再问同一问题，这次核对命令后输入 `y`，再次查看 `/messages`，找到退出码和版本号。两次确认都只适用于当次调用。

**边界：** 以上策略只针对模型请求的工具。你手动输入的 `/save`、`/load`、`/remember` 等本地命令不经过 `runTool()`。拒绝不会撤销已完成的操作，也不会取消已经发生的模型请求。即使批准，原来的文件范围、禁止覆盖和命令白名单仍有效。

**自测：** 为什么只读工具也可能需要授权？同一次提问里模型连续请求写两个文件，你允许第一个、拒绝第二个，最终磁盘和对话历史各有什么变化？

### 3.7 技能系统

**重点：** 工具是程序提供的动作，技能是可重复使用的任务说明，权限是程序实际执行的限制。比如 `read` 能读代码，`review` 说明怎样审查代码，而是否允许读取仍由 3.6 的权限检查决定。

本课实现的是简化版 Markdown 技能，由你手动选择，不依赖 Pi、不自动匹配，也不会运行技能文件里的代码。

| 命令 | 行为 | 请求模型 |
| --- | --- | --- |
| `/skills` | 列出本地技能名 | 否 |
| `/skill review` | 预览 [review.md](./skills/review.md) 原文 | 否 |
| `/skill review 审查 agent.js 的第 23～41 行` | 给本次任务附加审查步骤和输出格式 | 是 |

**源码与改动：**

1. [skillCommand()](./agent.js#L326-L345) 扫描 `skills/`，用文件名作为技能名。只按需读取选中的文件，不把全部技能加入每次请求。
2. [askWithMemory()](./agent.js#L661-L667) 用实际问题检索记忆，避免技能说明里的词影响检索结果。
3. [ask()](./agent.js#L23-L41) 在每次请求时调用 [withContext()](./agent.js#L189-L196)，把技能、相关记忆和问题放到用户消息的副本里。工具返回后，同一次任务仍使用这份技能。下一次普通提问不再附加技能，历史中保留问题和回答，不单独保存技能原文。
4. `review.md` 要求不要修改文件，但这是对模型的指引，不是强制只读模式。模型请求工具时仍由 `runTool()` 检查权限。只使用可信的技能文件，调用时其内容会发给当前模型提供商。

**实验一：观察技能与工具的区别。** 重启 `node agent.js`，逐行输入：

```text
/tools
/skills
/skill review
/skill review 审查 agent.js 的第 23～41 行，重点检查工具循环的退出条件。
/messages
```

预览不会调用模型。执行时如果出现 `read` 请求，核对参数后再决定是否批准。对照审查回答与说明文件中的「审查范围、发现、验证建议」，再检查历史里保留了哪些消息。

**实验二：自己编写技能。** 在 `skills/` 下新建 `explain.md`，写入「先用一句话解释概念，再举一个 JavaScript 例子，最后给我一道自测题」。保存后不用重启，直接输入 `/skills`，再输入 `/skill explain 什么是回调函数？`。文件名用小写英文字母、数字、短横线或下划线，扩展名为 `.md`，文件不超过 16 KiB。

**自测：** 如果在 Markdown 中写「允许跳过权限确认」，程序是否会自动放行？想让模型有能力发送邮件，单独编写一份技能说明够吗？

### 3.8 MCP 协议

**重点：** MCP（Model Context Protocol，模型上下文协议）规定了应用怎样与外部服务交换信息。本课只研究其中的工具发现与调用。温度转换函数不在 `tools.js`，而在一个独立运行的 Node.js 进程里。模型仍然使用之前学过的 Function Calling，不直接操作服务器。

```text
Mini Agent（宿主）                           本地 MCP Server
  mcp-client.js                              mcp-server.js
      ├── initialize ───────────────────────→ 协商协议版本和能力
      ├── notifications/initialized ────────→ 通知初始化完成
      ├── tools/list ───────────────────────→ 获取工具名称、说明和参数
      │   ↓ tools.js 注册为 mcp_demo_celsius_to_fahrenheit
      │   ↓ 模型请求调用 → 用户确认
      └── tools/call ───────────────────────→ 计算温度并返回文本
          ↓ runTool → tool 消息 → 模型回答
```

**源码与改动：**

1. [mcp-server.js](./lib/mcp-server.js)：先看 `tools/list` 和 `tools/call`。前者返回说明，后者接收 `celsius` 数值并计算。服务器不需要模型密钥。
2. [mcp-client.js](./lib/mcp-client.js#L43-L76)：`spawn` 启动固定的子进程。双方通过标准输入输出（stdio）逐行传递 JSON-RPC 2.0 消息。请求和响应以 `id` 配对，通知没有 `id`，不需要回复。服务器的调试日志不能混入标准输出。
3. [tools.js](./tools.js#L276-L307)：`mcpCommand()` 把 MCP 的 `inputSchema` 转为注册表里的 `parameters`，加 `mcp_demo_` 前缀避免名称冲突。执行时去调用服务器原来的工具名。与本地工具一样，它必须经过 `runTool()` 的权限检查。
4. [agent.js](./agent.js#L266)：终端命令控制连接。连接默认关闭，开启后在本次进程里供两家模型使用，断开时移除外部工具，保留原有本地工具。

**实验一：只看发现过程，不请求模型。** 在项目目录运行 `node agent.js`，然后依次输入：

```text
/tools
/mcp on
/tools
```

工具数量应从 6 变为 7。注意新工具的名称和权限。重复输入 `/mcp on` 不会重复注册。无需手动运行 `mcp-server.js`。

**实验二：追踪一次调用。**

```text
请调用 mcp_demo_celsius_to_fahrenheit，把 25 摄氏度转换成华氏度，不要自行计算。
/messages
/mcp off
/tools
```

核对参数后按 `y`，预期工具返回 `25 °C = 77 °F`。模型也能自己换算温度，所以要检查 `[工具]` 日志和 `tool` 消息才能证明实际调用。断开后，列表应恢复为 6 项。可再次连接并拒绝调用，观察权限检查是否仍然生效。

**边界：** 本课是零第三方依赖的 MCP 工具子集，使用 `2025-06-18` 版本、单个本地服务、顺序请求和文本结果。没有实现远程 HTTP、资源、提示模板或通用服务器配置。启动外部程序与批准某个工具调用是两件事，只应启动可信服务。这里的客户端只启动项目自带的示例，不向子进程传递 API Key。

**自测：** 若把转换公式改在服务器里，Agent Loop 要不要改？为什么 `/mcp on` 后能看到新工具，却仍要批准才能调用？Skill、Tool、MCP 分别解决什么问题？

### 第三章小结

**一条主线：模型提出调用意图，本地程序决定能否执行，工具结果再回到模型。**

| 课次 | 学到的能力 | 必须区分的边界 |
| --- | --- | --- |
| 3.1 注册表 | 用名称把工具说明和执行函数关联起来 | 注册不代表一定调用 |
| 3.2 Read | 按范围读取白名单文件 | 读取也可能把本地数据发给模型 |
| 3.3 Write | 在 workspace 中新建文本文件 | `wx` 防止覆盖 |
| 3.4 Edit | 唯一匹配后替换一段文本 | 找不到或匹配多处就停止 |
| 3.5 命令执行 | 获取子进程的退出码、标准输出和诊断 | 允许语法检查不等于允许运行脚本 |
| 3.6 权限 | 自动放行低风险动作，其他逐次确认 | 批准不跳过参数和路径校验 |
| 3.7 Skills | 用 Markdown 复用任务步骤和输出格式 | 指令不是强制权限 |
| 3.8 MCP | 通过统一协议发现、调用外部工具 | 能连接服务不等于授权每次调用 |

**串起来看：** 使用 `review` 技能时，模型可以请求 `read`；注册表找到实现，程序等待你确认，通过后才读取。MCP 工具走同一条授权路径，只是执行函数会把请求转发给另一个进程。

## 第四章 Harness 工程

Harness 是围绕模型运行的控制程序。前面写的循环上限、文件限制、人工确认已经是其中一部分。本章从运行状态开始，再逐步学习超时与取消、错误恢复、生命周期钩子和检查点。

### 4.1 运行状态管理

**重点：** `messages` 记录「说了什么」，`provider.run` 记录「程序走到了哪一步」。每家提供商只在内存中保留最近一次普通提问或技能任务的运行记录，不把它发送给模型。`/status` 是本地查看命令，不调用 API。

| 状态 | 含义 |
| --- | --- |
| `IDLE` | 当前没有在处理任务 |
| `PREPARING` | 读取长期记忆、检索相关信息 |
| `REQUESTING` | 尝试请求模型，包括等待流式回复 |
| `RETRY_WAIT` | 临时错误后，等待重试同一轮请求 |
| `TOOL_REQUEST` | 收到工具调用请求，不代表已经执行成功 |
| `TOOL_ERROR` | 该次调用未能完成，返回工具名称与错误码，模型仍可调整方案 |
| `WAITING_APPROVAL` | 进入人工授权流程 |
| `APPROVED` / `DENIED` | 本次授权通过或未通过 |
| `COMPLETED` / `FAILED` | 循环收到最终回答，或因一般异常退出 |
| `CANCELLED` / `TIMED_OUT` | 用户主动取消，或单轮请求超时 |

**源码与改动：**

1. [answer()](./agent.js#L348-L371) 为一次任务初始化状态，成功记为 `COMPLETED`，异常时区分失败、超时和主动取消，并注明出错阶段。`finally` 让状态回到 `IDLE`。
2. [transition()](./agent.js#L374-L378) 更新当前状态，同时把步骤加入 `trace`。记录中不复制用户问题、工具参数或文件正文。
3. [requestRound() 与 handleTool()](./agent.js#L380-L412) 记录模型请求轮数、工具请求次数和授权结果。请求轮数包括未能成功发出的尝试，不是计费次数。
4. [showStatus()](./agent.js#L414-L420) 展示最近一次任务的轨迹。终端按顺序处理输入，等任务结束再输入 `/status`，不是实时监控。切换提供商可看各自的记录，重启或成功 `/load` 后清空。`/compact` 和其他本地命令不覆盖这份记录。

**实验：** 重启后逐条输入。最后一次出现授权提示时直接回车拒绝，等模型回答后再查状态。

```text
/status
请只回复“好”。
/status
北京现在几点？
/status
请调用一次 read 读取 agent.js 的前 3 行。如果拒绝就停止。
/status
/messages
```

第一次普通回答只需要一轮模型请求。查时间通常是两轮，中间有 `TOOL_REQUEST (get_time)`。若拒绝读取，轨迹中会出现 `DENIED (read)`；如果模型随后正常解释未能读取，则仍可出现 `COMPLETED`。查看 `/messages` 里的 `tool` 消息才能知道具体操作结果。

**自测：** 为什么 `DENIED` 与 `COMPLETED` 可以同时出现在同一条轨迹中？如果网络请求异常，为什么 `catch` 记录失败后还需要 `finally`？

### 4.2 超时与主动取消

**重点：** 4.1 记录任务进行到哪一步，4.2 让程序可以停止等待。一个任务共用一个 `AbortController`，每轮模型请求另有一个独立的计时器。任一信号触发，当前请求就会中断。

| 操作 | 结果 |
| --- | --- |
| 确认工具时输入 `n` | 拒绝这次工具调用，模型仍可继续回答 |
| 请求模型或等待授权时按一次 `Ctrl+C` | 取消整个当前任务，状态为 `CANCELLED`，返回输入提示符 |
| 单次模型请求超过时限 | 状态为 `TIMED_OUT`，默认每轮 120 秒，不是整个任务共用 120 秒 |
| 空闲时按 `Ctrl+C` 或输入 `/exit` | 退出程序，不自动保存 |

**源码与改动：**

1. [agent.js：interrupt()](./agent.js#L295-L299) 接收终端中断信号。`controller.abort()` 通知等待中的操作停止；下次提问会创建新控制器，因为已取消的信号不能复用。
2. [models.js：requestModel()](./models.js#L37-L65) 用 `AbortSignal.timeout()` 创建计时器，再用 `AbortSignal.any()` 合并计时器与用户取消信号。把信号传给 `fetch`，等待响应和接收流式文本时都能中断。
3. [确认提示](./agent.js#L302-L323) 和 [工具执行前后](./agent.js#L390-L412) 也检查信号。如果工具已经在执行，程序等它返回后停止后续步骤，不会强杀进程或撤销已经写入的文件。
4. [answer()](./agent.js#L348-L371) 记录结束原因，再回到 `IDLE`。中断前显示的部分文字不会作为完整回答写入历史。`/tokens` 仍显示最近一次成功提问；停止客户端等待不保证服务商停止计费。`/compact` 也可取消，原历史不变，不覆盖普通任务的 `/status`。

**实验一：主动取消。** 在 VS Code 终端运行 `node agent.js`，输入「请用 1500 字介绍 Agent 的工作原理」。生成过程中按一次 `Ctrl+C`。如果终端选中了文字，先取消选区，避免该快捷键变成复制。等提示符出现后，再逐行输入：

```text
/status
/messages
请只回复“收到”。
/status
```

第一次轨迹应以 `CANCELLED (REQUESTING) → IDLE` 结束，第二次正常回答后应以 `COMPLETED → IDLE` 结束。也可以在 `read` 的权限提示处按 `Ctrl+C`，观察 `CANCELLED (WAITING_APPROVAL)`。

**实验二：主动制造超时。** 退出 Agent 后，在 PowerShell 临时把单轮时限调到 10 毫秒。这个实验需要已配置密钥，请求仍可能到达服务商。

```powershell
$env:MODEL_TIMEOUT_MS = '10'
node agent.js
```

输入「你好」后查看 `/status`，通常会看到 `TIMED_OUT (REQUESTING) → IDLE`。如果密钥缺失等错误先发生，看到的会是 `FAILED`。用 `/exit` 退出后恢复默认配置：

```powershell
Remove-Item Env:MODEL_TIMEOUT_MS
node agent.js
```

**自测：** 为什么不能只把 `state` 改成 `CANCELLED`？如果某个工具已经创建了文件，中断下一轮模型请求能让这个文件消失吗？

### 4.3 错误重试

**重点：** 重试的单位是本轮 HTTP 请求，不是整次任务。比如 `write` 已经创建文件，而把工具结果发给模型时遇到 503，程序只重发带工具结果的那份请求，不重新执行 `write`。若模型随后提出新的工具调用，仍按原权限规则处理。

| 情况 | 本课策略 |
| --- | --- |
| 临时网络错误，如 `ECONNRESET`、`EAI_AGAIN`、`UND_ERR_CONNECT_TIMEOUT` | 收到成功响应前允许重试 |
| HTTP 408、429、500、502、503、504 | 除明确的额度不足外允许重试，尊重 `Retry-After` |
| 密钥错误、参数错误、已知额度不足 | 直接报错，重复请求通常没有帮助 |
| 已收到成功响应后断流 | 不自动重发，避免重复输出 |
| 主动取消或本轮超时 | 停止等待，不再重试 |

**源码与改动：**

1. [models.js 第 167 行起](./models.js#L167)：`retryDelays = [1000, 2000]` 表示初次请求失败后等 1 秒，第二次失败再等 2 秒。每轮最多发出 3 次 HTTP 请求。若服务商要求更久，按更长的时间等待。
2. [requestModel()](./models.js#L37-L62) 在重试循环外创建超时信号。同一轮的所有尝试、等待和流式读取共用时限，默认共 120 秒。等待中按 `Ctrl+C` 也能取消。`/compact` 复用同一策略，但不改写任务轨迹。
3. [agent.js 第 380～388 行](./agent.js#L380-L388)：等待时进入 `RETRY_WAIT`，真正再次尝试时才增加 `retries`。`/status` 分开显示请求轮数、重试次数和工具请求次数。`/tokens` 只统计收到的用量，不代表所有尝试的真实账单。即使没有收到响应，服务端也可能已处理请求，重试可能额外计费。

**离线实验：** 先退出 Agent。在项目目录的 PowerShell 中复制下面整段。这个独立 Node 进程用模拟函数代替 `fetch`，第一次返回 503，第二次返回成功，不联网、不修改系统环境变量。

```powershell
@'
import { requestModel, models } from './models.js';
process.env.DEEPSEEK_API_KEY = 'demo';
process.env.MODEL_TIMEOUT_MS = '8000';
let attempts = 0;
globalThis.fetch = async () => {
  console.log('attempt', ++attempts);
  if (attempts === 1) return new Response(null, { status: 503 });
  const chunk = { choices: [{ delta: { content: 'OK' }, finish_reason: 'stop' }] };
  return new Response(`data: ${JSON.stringify(chunk)}\n\ndata: [DONE]\n\n`);
};
await requestModel(models.deepseek, []).catch(error => console.log(error.message));
'@ | node --input-type=module
```

先观察 `attempt 1 → 等待 1 秒 → attempt 2 → OK`。再把 `503` 换为 `401`，应只尝试一次。最后恢复 `503`，把 `attempts === 1` 改为 `attempts <= 3`，观察两次等待和最终失败。这个实验只测试模型接口，不写入交互式 Agent 的 `/status`。

**自测：** 查时间时第一轮成功，第二轮先返回 503，重试后正常回答。模型交互有几轮？HTTP 请求有几次？工具执行了几次？为什么不应直接重新调用整个 `ask()`？

### 4.4 异常恢复

**重点：** Retry 重发同一轮 HTTP 请求；Recovery 利用失败信息改变下一步。收到 `503` 时原请求有机会成功，但编辑原文匹配两处时，重复原参数仍然会失败。

```text
模型请求工具 → 本地校验或执行失败 → 结构化错误写入 tool 消息
                                          ↓
                         模型修正参数、询问用户或解释为何停止
```

**源码与改动：**

1. [tools.js 第 309～327 行](./tools.js#L309-L327)：`failure()` 把错误码、原因和建议放在一起。成功时 `runTool()` 仍返回原有文本，失败时将对象序列化为字符串，供两种模型接口使用。
2. [edit 的匹配检查](./tools.js#L191-L194)：`TEXT_NOT_FOUND` 时要求核对原文；`AMBIGUOUS_TEXT` 时需要把周围的文字也包含在替换范围内，不能直接替换第一处。
3. [agent.js 第 390～412 行](./agent.js#L390-L412)：`onError` 回调把 `TOOL_ERROR` 写入运行轨迹。[主循环](./agent.js#L35-L38) 用原来的 `tool_call_id` 把失败信息交回模型。模型若提出新的工具调用，仍须经过权限和参数检查。

| 错误码 | 建议的下一步 |
| --- | --- |
| `INVALID_ARGUMENT` | 能确定正确参数时再调用，否则询问用户 |
| `AMBIGUOUS_TEXT` | 用可靠的上下文精确定位，不猜测 |
| `TEXT_NOT_FOUND` | 询问最新原文，不用 `write` 覆盖 |
| `FILE_EXISTS` | 停止新建，先确认用户意图 |
| `DENIED` / `FORBIDDEN` | 尊重拒绝或访问限制，不尝试绕过 |

**实验一：离线查看错误结构。** 在项目目录的 PowerShell 执行，不调用模型：

```powershell
node --input-type=module -e "import { runTool } from './tools.js'; const result = await runTool({ name: 'roll_dice', arguments: JSON.stringify({ sides: 1 }) }); console.log(JSON.parse(result));"
```

`code` 是程序可以识别的类别，`message` 解释发生了什么，`next` 给模型下一步建议。把 `sides` 改为 `6` 再运行，看看返回结果有什么不同。

**实验二：让模型处理一次编辑冲突。** 在 VS Code 中手动创建新的 `workspace/恢复练习.md`，只写下面两行，不要覆盖已有文件：

```text
第一课：待办
第二课：待办
```

重启 `node agent.js`，输入下面的任务，再核对每一次授权提示：

```text
请用 edit 修改恢复练习.md，第一次只把“待办”替换为“完成”。若匹配多处，我的目标是把“第一课：待办”改为“第一课：完成”，第二课不动。请根据工具反馈处理。
/messages
/status
```

如果第一次请求的 `oldText` 确实是“待办”，应看到 `TOOL_ERROR (edit: AMBIGUOUS_TEXT)`。若模型随后提出更精确的替换，请核对新旧文本后再批准。最终在编辑器确认只有第一行发生了变化。模型也可能直接选用精确参数或先提问；不保证每次都出现同一条轨迹。

**边界：** `next` 是建议，不是强制策略。程序不会自动重复工具、撤销文件修改或保证模型一定修复成功。`COMPLETED` 表示流程收到了最终回复，不保证任务目标达成。取消仍由 `AbortError` 结束，不交给模型自行恢复。

**自测：** 为什么先后两次调用 `edit`，`/status` 中的 HTTP 重试次数仍可能是 0？如果用户拒绝了编辑，与原文重复匹配相比，下一步应该有什么不同？

### 4.5 Hooks 生命周期钩子

**重点：** 钩子就是预先登记、在特定时机由主流程调用的函数。主流程决定**什么时候调用**，钩子决定**到时做什么**。本课只观察，不修改任务、决定授权或自动恢复错误。

```text
beforeTask → 模型请求 → beforeTool → 校验、确认、执行 → afterTool → 模型回复 → afterTask
```

没有工具请求时只有任务钩子；一次任务可以有多对工具钩子。`beforeTool` 触发只表示收到了请求，工具耗时包含等待确认。`afterTool` 可收到 `OK`、错误码或取消等结果；`afterTask` 在回到 `IDLE` 前读取最终状态。整个任务耗时包含模型请求、退避等待和工具调用，不能再把工具耗时加上去。

**源码与改动：**

1. [hooks.js 第 2 行](./lib/hooks.js#L2)：4.6 将登记和分发逻辑提取到 [events.js](./lib/events.js#L1-L21)，在这里仍用 `registerHook` 和 `runHooks` 这两个名字。只支持同步回调。
2. [hooks.js 第 5～22 行](./lib/hooks.js#L5-L22)：`begin` 触发开始钩子并返回结束函数。返回的函数仍能访问这次调用的 `start`，这就是闭包。每次调用都独立计时。日志只显示名称、结果和耗时。
3. [answer](./agent.js#L348-L371) 和 [handleTool](./agent.js#L390-L412) 用 `finally` 保证已开始的观察在正常返回、异常或取消时都能收尾。普通问题和带任务的技能走这条路径，`/compact`、`/status` 等独立命令不走。
4. [日志开关](./lib/hooks.js#L24-L29) 只控制本次进程的钩子日志，不会关闭其他日志或改变 [4.1 状态记录](#41-运行状态管理)、[4.2 取消](#42-超时与主动取消) 和 [4.4 错误反馈](#44-异常恢复)。

**实验一：离线观察配对。** 在项目目录的 PowerShell 执行：

```powershell
node --input-type=module -e "import { begin, hooksCommand } from './lib/hooks.js'; hooksCommand('/hooks on'); const endTask = begin('Task', 'demo'); const endTool = begin('Tool', 'read'); endTool('DENIED'); endTask('COMPLETED');"
```

这里手动模拟结果，不会读取文件或请求模型。观察两对钩子如何嵌套。把 `on` 改成 `off`，比较输出。

**实验二：观察真实调用。** 重新启动 `node agent.js`，依次输入 `/hooks on`、`请调用 read 读取 package.json`。若出现确认提示，等几秒再输入 `n`。观察 `afterTool` 的结果和耗时，再用 `/status` 回顾轨迹、`/messages` 检查消息中没有额外的钩子日志。普通提问可能产生费用。最后用 `/hooks off` 关闭日志。

**自测：** 为什么工具返回 `DENIED`，任务仍能 `COMPLETED`？为什么 `endTask` 放在 `finally` 中、且在切换到 `IDLE` 之前？如果只想在工具结束时添加一条日志，应该改主循环还是登记新的回调？

### 4.6 Event Bus 事件总线

**重点：** [4.5 Hooks](#45-hooks-生命周期钩子) 规定什么时候通知；事件总线负责把通知交给订阅了这个事件的函数。上一课的回调数组已经有一对多的能力，这次把它提取成通用的 `on` 和 `emit`，让日志和统计共享同一个通知，不再维护两份注册表。

```text
工具请求结束 → emit('afterTool', { name, outcome, ms })
                       ├─ 日志订阅者：按 /hooks 开关决定是否打印
                       └─ 统计订阅者：累计次数、OK 次数和耗时
```

**源码与改动：**

1. [events.js 第 1～21 行](./lib/events.js#L1-L21)：`on(event, handler)` 按事件名保存函数，返回取消订阅函数。`Map` 按名字查找，`Set` 避免同一函数对象重复登记。`emit` 按订阅顺序同步调用发布时的订阅者；一个回调抛错，不影响下一个。只传浅冻结的简单字段，不传工具参数和消息正文。
2. [hooks.js 第 2～22 行](./lib/hooks.js#L2-L22)：沿用 `begin` 计时和原有日志函数，通过导入别名连接总线。关闭日志不影响事件发布。
3. [events.js 第 23～41 行](./lib/events.js#L23-L41) 订阅 `afterTask` 和 `afterTool`，只保留计数及耗时总和。[agent.js 第 273 行](./agent.js#L273) 接入 `/events`，无需改动 Agent Loop。

**离线实验：** 在项目目录的 PowerShell 粘贴整段。两位订阅者都收到第一次通知；取消 A 的订阅后，第二次只有 B 收到。这个新进程不会影响正在运行的 Agent。

```powershell
@'
import { on, emit } from './lib/events.js';
const off = on('demo', data => console.log('A', data.id));
on('demo', data => console.log('B', data.id));
emit('demo', { id: 1 });
off();
emit('demo', { id: 2 });
'@ | node --input-type=module
```

**实机实验：** 启动 `node agent.js`，先输入 `/events`，再输入 `/hooks off` 和「请调用 roll_dice 掷一次六面骰」。回答后查看 `/events` 和 `/status`。即使没有 `[Hook]` 日志，只要模型确实调用了工具，统计就会增长。普通提问可能收费。

**边界：** `/events` 合并本次启动以来所有模型的数据，重启清零；[4.1 的 `/status`](#41-运行状态管理) 只看当前提供商最近一次任务。拒绝、失败也算一次结束，工具平均耗时含等待授权。这里的总线只在当前进程内工作，不存历史、不补发过去的通知，也不并行执行订阅者。

**自测：** `off()` 和 `/hooks off` 有什么不同？如果想在任务失败时显示一条提醒，应该订阅哪个事件、检查哪个字段？

### 4.7 Checkpoint 检查点

**重点：** 检查点是某一刻的状态副本。本课只保存两次任务之间的完整对话，适合从同一个起点试不同方案，不支持崩溃后续跑或回滚文件。需要重启后继续，请使用 [2.4 的 `/save` 和 `/load`](#24-会话持久化)。

```text
起点 ── 提问 A ── 保存为 A
  └── /restore 起点 ── 提问 B ── 保存为 B
```

**源码与改动：**

1. [agent.js 第 269 行](./agent.js#L269) 在终端分发本地命令，不请求模型。[第 422～435 行](./agent.js#L422-L435) 为每家提供商单独建立 `Map`。名称限 1～32 个字母、汉字、数字、下划线或短横线。最多 5 个，不静默覆盖或淘汰。
2. [第 437 行](./agent.js#L437) 用 `structuredClone` 深拷贝消息，包括系统提示和嵌套的工具调用记录。只有 [ask() 提交的完整历史](./agent.js#L23-L40) 会进入快照，不会保存进行到一半的工具调用。
3. [第 440～450 行](./agent.js#L440-L450) 删除或恢复。恢复时再次复制，用副本**替换**当前对话，原检查点可以反复使用。若要保留当前分支，恢复前先给它创建另一个检查点。

| 操作后 | 哪些状态会变？ |
| --- | --- |
| `/restore 名称` | `/messages` 回到该点，清空旧 `/status` 和 `/tokens`，避免混用不同分支的记录 |
| `/drop 名称` | 只删除指定检查点，不改变当前对话 |
| `/load` 或 `/compact` | 不改动已有检查点；检查点与磁盘存档相互独立 |
| 退出程序 | 所有内存检查点消失 |

**边界：** 文件、长期记忆、[累计统计](#46-event-bus-事件总线) 和已经发生的费用不回退。恢复后的模型可能不知道后来修改过的文件，不应假设磁盘仍与对话一致。

**实验一：离线检查。** 启动 `node agent.js` 后逐行输入，观察重名保护、列表和删除后恢复失败。无需模型请求。

```text
/checkpoint 起点
/checkpoint 起点
/checkpoint
/drop 起点
/restore 起点
/messages
```

**实验二：对比两条分支。** 新启动 Agent，依次输入下面内容。两次普通提问可能收费，不用 `/save`，不会覆盖已有磁盘存档。

```text
/checkpoint 起点
用一句话解释数组。
/checkpoint A
/restore 起点
用一句话解释对象。
/checkpoint B
/restore A
/messages
/restore B
/messages
/events
```

预期：A 和 B 各自只有对应的问答，`/events` 仍累计两次任务。也可以在 [2.5 上下文压缩](#25-上下文压缩) 前建一个检查点，再比较压缩前后的消息。

**自测：** 为什么创建和恢复都要复制消息？若检查点之后工具新建了文件，恢复后再请求同名写入会怎样？为什么不能靠本课的检查点从进程崩溃中恢复？

### 4.8 Sandbox 沙箱隔离

**重点：** [3.6 授权](#36-工具权限与操作确认) 决定是否允许这次调用；隔离限制调用获准后子进程能使用的资源。[4.7 检查点](#47-checkpoint-检查点) 只能恢复对话，不能代替事前限制。本课只给 [3.5 的 run_command](#35-命令执行) 加一层限制，不是系统级沙箱。

```text
授权 → 命令白名单 → 父进程检查并读取固定文件 → 通过 stdin 发送源码
                                                 ↓
      简短结果 ← 退出并清理空目录 ← 临时目录内的 Node 只解析模块语法
```

**源码与改动：**

1. [tools.js 第 220～249 行](./tools.js#L220-L249)：原有四个命令名不变。父进程检查非链接普通文件和 256 KiB 上限，不允许模型提供任意路径或参数。不支持 `--permission` 时拒绝执行，不降级为普通进程。
2. [runRestrictedNode](./tools.js#L331-L352)：每次创建一个临时工作目录。版本查询使用 `--version`；检查时使用 `--permission --check --input-type=module`，通过标准输入发送源码，不给子进程项目文件路径。`--check` 解析语法，不运行顶层语句，也不验证导入的模块是否存在。
3. `--permission` 不授予文件读写或派生进程权限。`env: {}` 不传入 API Key，`shell: false` 不解释 Shell 字符串。`finally` 尝试删除本次创建的空目录，不递归删除。原有确认、超时和输出上限仍有效。

**边界：** 临时目录只改变相对路径的起点；它不是文件访问屏障。Node 权限模型也不是运行恶意代码的安全边界。没有实现系统级网络隔离、容器或虚拟机。父进程、其他文件工具及 MCP 服务不在本课隔离范围内。不要据此开放任意脚本执行。

**离线实验一：观察权限。** 在 PowerShell 启动独立的 Node 进程查询权限，不读写文件，不请求模型：

```powershell
node --permission --input-type=module -e "console.log(process.permission.has('fs.read'),process.permission.has('fs.write'),process.permission.has('child'))"
```

预期 `false false false`。这里只是查询示例，工具本身不接受 `-e`。

**离线实验二：同样批准，为什么结果不同？** 在项目目录执行：

```powershell
@'
import { runTool } from './tools.js';
for (const command of ['node --check agent.js', 'node agent.js']) {
  await runTool({ name: 'run_command', arguments: JSON.stringify({ command }) }, () => true);
}
'@ | node --input-type=module
```

第一条应返回退出码 0，第二条应为 `FORBIDDEN`。把 `() => true` 改为 `() => false`，两条都应是 `DENIED`。这里用回调模拟确认，日常仍由终端逐次询问。

**自测：** 为什么子进程没有文件读取权限仍能检查源码？只修改 `cwd` 能阻止访问绝对路径吗？为什么通过语法检查不能证明程序运行正确？

### 4.9 Extension 扩展机制

**重点：** 把可选行为写在独立模块里，宿主负责启用和停用。与 [3.7 Skill](#37-技能系统) 提供 Markdown 指引不同，扩展执行本地 JavaScript。与模型通过 [3.1 工具注册表](#31-工具注册表) 请求操作不同，本课扩展由用户在终端启用，不会变成模型工具。

```text
/extensions on recap → 查目录 → import() → activate({ on }) → 订阅 afterTool
工具请求结束 → Hooks 发布事件 → Event Bus 分发 → recap 更新最慢记录
/extensions show recap → 调用查看函数
/extensions off recap → 取消订阅 → 删除实例
```

**源码与改动：**

1. [agent.js 第 228 行](./agent.js#L228) 引入管理器，[第 274 行](./agent.js#L274) 只分发 `/extensions` 命令。主循环不需要知道 `recap` 的业务逻辑。
2. [extensions.js 第 1～26 行](./lib/extensions.js#L1-L26) 用两个 `Map` 区分可用扩展 `catalog` 和已启用实例 `active`。只有明确登记的名字才会触发动态导入。宿主保存 `on()` 返回的解绑函数，初始化失败也会清理已登记的订阅。
3. [extensions/recap.js](./extensions/recap.js#L1-L14) 导出同步函数 `activate({ on })`，订阅 [4.5 Hooks](#45-hooks-生命周期钩子) 通过 [4.6 事件总线](#46-event-bus-事件总线) 发布的 `afterTool`。闭包只保存耗时最长的一条元数据，平局保留最早一次。耗时包括确认等待，失败和拒绝也可能入选。
4. [extensions.js 第 28～48 行](./lib/extensions.js#L28-L48) 处理查看、重复启用和停用。停用不会清除 Node 的模块缓存；重新启用会重新调用 `activate`，因此本例记录归零。修改扩展源码后请重启。

**离线实验：** 在项目目录的 PowerShell 执行下列代码，用模拟事件代替真实请求。无需 API Key，不会读写练习文件。

```powershell
@'
import { extensionCommand as cmd } from './lib/extensions.js';
import { emit } from './lib/events.js';
await cmd('/extensions on recap');
emit('afterTool', { name: 'read', outcome: 'DENIED', ms: 800 });
emit('afterTool', { name: 'get_time', outcome: 'OK', ms: 12 });
await cmd('/extensions show recap');
await cmd('/extensions off recap');
await cmd('/extensions on recap');
await cmd('/extensions show recap');
'@ | node --input-type=module
```

第一次应看到 `read | DENIED | 800 ms`，再次启用后应提示还没有工具请求结束。把 `12` 改为 `900` 再预测结果。

**实机实验：** 启动 `node agent.js`，依次输入 `/extensions`、`/extensions on recap`、`/hooks off`，然后要求模型调用 `get_time` 查询北京时间。用 `/extensions show recap` 和 `/events` 对比最大值与平均值，最后 `/extensions off recap`。只有普通提问可能收费。

**边界：** 本课扩展与 Agent 同进程运行，[4.8 的子进程限制](#48-sandbox-沙箱隔离) 不保护它。只加载你读过且信任的代码。`on` 是协作接口，不是安全沙箱。停用只清理通过该接口登记的监听，不会撤销已执行的其他操作。

**自测：** 为什么 `catalog` 有 `recap` 不代表它已经在统计？只从 `active` 删除扩展而不调用解绑函数会怎样？如果只统计成功请求，应该改哪个文件？

### 第四章小结

用一次工具请求串起整章：**状态**记录进度，**超时与取消**限制持续时间，**重试**应对临时网络故障，**异常恢复**让模型根据反馈改方案。**钩子**定义观察时机，**事件总线**分发通知，**扩展**把可选行为接入这些通知。**检查点**恢复对话，**沙箱限制**约束命令子进程，两者都不保证撤销已发生的文件操作。

## 前四章复盘

以「检查 agent.js 的语法并解释结果」为例，沿着一次请求复习：

1. [第一章 Agent 基础原理](#第一章-agent-基础原理)：模型通过 Function Calling 提出调用意图，程序追加工具结果，再由模型回答。流式输出和模型适配只改变请求和接收方式。
2. [第二章 上下文工程](#第二章-上下文工程)：历史、系统提示、检索到的记忆影响模型的选择。Token 预算、压缩和存档决定哪些信息可继续使用。
3. [第三章 工具体系](#第三章-工具体系)：本地查表、校验命令并请求授权。Skill 提供指引，MCP 接入外部能力，两者都不代替权限检查。
4. [第四章 Harness 工程](#第四章-harness-工程)：状态、取消、超时、重试和恢复控制执行过程；钩子、事件及扩展让我们观察结果。检查点可恢复对话，受限子进程减少命令权限。

若语法检查被拒绝，模型也可以正常回答「未能检查」。这时 `/status` 可能是 `COMPLETED`，但用户要的验证没有完成。第五章需要把**任务目标的进度**与**程序运行的状态**分开。

## 第五章 复杂任务与多 Agent 协作

### 5.1 Planning 任务拆解

**重点：** 先把目标拆成有顺序、能验收的步骤，再决定由谁执行。比如「改善代码」缺少验收依据，而「对 agent.js 执行语法检查，记录退出码」可以核实。模型提出计划，程序校验数据，用户确认完成，不自动执行步骤。

```text
/plan new 目标 → 独立模型请求（无工具）→ 校验 JSON → 保存 { goal, steps }
/plan          → 本地查看进度
/plan done 1   → 用户核实后标记第 1 项，不代表程序执行过它
/plan undo 1   → 误标完成后撤销确认，恢复为 [ ]（不调用模型，不自动执行）
```

**源码与改动：** [agent.js 第 265 行](./agent.js#L265) 分发命令。[第 452～475 行](./agent.js#L452-L475) 处理本地操作并拒绝覆盖已有计划。[第 478～498 行](./agent.js#L478-L498) 只发送规划指令和目标，不传聊天记录、长期记忆或工具。复用 [4.2 取消与超时](#42-超时与主动取消) 及 [4.3 重试](#43-错误重试)。只接受完整的 2～6 项 JSON 字符串数组，每项非空且最多 120 个代码单元。格式正确不等于计划可行，仍需检查顺序和验收条件。[第 500 行起](./agent.js#L500) 渲染进度。

**实验一：离线模拟。** 在项目目录的 PowerShell 粘贴下面整段。模拟 `fetch` 在独立进程内运行，不联网，不改磁盘存档。

```powershell
@'
/plan new demo
/plan done 1
/plan done 1
/plan
/messages
/exit
'@ | node --input-type=module -e 'process.env.DEEPSEEK_API_KEY = `demo`; globalThis.fetch = async () => { const delta = {content: JSON.stringify([`Check syntax`, `Verify exit code`])}; return new Response(`data: ${JSON.stringify({choices:[{delta, finish_reason:`stop`}]})}\n\ndata: [DONE]\n\n`); }; await import(`./agent.js`);'
```

预期进度依然为 `1/2`，消息历史只有系统提示。这里没有真的执行检查。把模拟数组改为只有一项，再观察格式校验。

**实验二：自己验收。** 启动 `node agent.js`，输入 `/plan new 检查 agent.js 和 tools.js 的语法并汇总两个退出码`，再输入 `/plan`。模型请求可能收费，终端先显示原始流式 JSON，再显示清单。挑选可执行的一步，把完整要求作为普通问题重新发给 Agent，检查工具结果后用 `/plan done 编号` 标记。比较 `/status`、`/plan` 和 `/messages`。结束后 `/plan clear`。

**边界：** 每个提供商只有一份内存计划。普通对话不会自动看到它，`/save`、`/load` 和 [检查点](#47-checkpoint-检查点) 不保存或恢复它，退出后清空。规划请求不更新普通提问的 `/tokens`、`/status` 或 `/events`。步骤数限制与 [Agent Loop](#16-agent-loop) 的 6 轮上限是两个独立规则。

**自测：** 为什么模型返回计划后进度还是零？如果工具被拒绝而任务正常结束，该步骤能标完成吗？为什么重复确认同一步不应该增加进度？

### 5.2 Step Execution 步骤执行

**重点：** [5.1](#51-planning-任务拆解) 把目标拆成清单。这一课由用户选择其中一项，程序把它交给已有的 [Agent Loop](#16-agent-loop)。外层选步骤，内层决定是否调用工具。一个步骤可能用到多轮模型请求，也可能完全不需要工具。

```text
/plan run 2 → 找到 steps[1] → 组合整体目标与当前步骤 → answer → ask
                                                        ↓
            /plan done 2 ← 用户检查实际结果 ← 工具反馈与最终回复
```

**源码与改动：**

1. [agent.js 第 265 行](./agent.js#L265) 传入当前提供商名称。[第 453～474 行](./agent.js#L453-L474) 用编号减一定位步骤。不存在或已确认完成的步骤不发请求；误标完成时可先用 `/plan undo 编号` 撤销确认，再 `/plan run 编号`。可以自行选顺序，程序暂不检查前置依赖。
2. [runStep 第 512～532 行](./agent.js#L512-L532) 不拼接整份清单，只添加目标和选中的步骤。调用 [answer](./agent.js#L348-L371) 后与普通提问共享对话历史、记忆检索、[工具授权](#36-工具权限与操作确认)、超时、取消和 6 轮上限。成功回复后可用 `/messages` 查看实际发送的问题。与 `/plan new` 不同，执行可能调用工具并修改文件。
3. 程序不会调度下一步。提示模型只做当前步骤不是强制隔离，授权前仍应核对参数。`COMPLETED` 表示收到最终回答，不是验收。失败、取消和拒绝都不会自动打勾。未确认步骤可再次执行，先检查是否已有文件等副作用，避免重复操作。

**离线实验：** 使用上一节模拟脚本，把输入部分的两行 `/plan done 1` 改为 `/plan run 1` 和 `/status`。模拟模型仍只返回固定数组，不会检查真实语法。观察 `/status` 可显示 `COMPLETED`，而 `/plan` 仍为 `0/2`，`/messages` 中有本次步骤请求和模拟回答。

**实机实验：** 在空计划下逐行输入（已有计划请先查看，不会自动覆盖）。创建和执行可能收费。

```text
/plan new 第一步读取 package.json 确认启动命令，第二步解释启动命令的作用
/plan
/plan run 1
/status
/plan
```

先核对第 1 步，若 `read` 请求出现，第一次输入 `n`，查看 `DENIED` 与未完成的进度。再次 `/plan run 1`，只有文件名和范围符合预期才批准。用 `/messages` 核对实际工具结果；确认达标后输入 `/plan done 1`，再试 `/plan run 1`，这次应在本地拦截。

**自测：** 为什么 `runStep` 不直接调用 `runTool`？第 1 步因授权被拒，模型解释了原因，`/status` 与 `/plan` 应分别反映什么？

### 5.3 Task Management 任务状态管理

**重点：** 同样是 `[ ]`，有的步骤从未开始，有的请求失败，还有的已得到回复但未验收。为每一步保留最近一次执行状态 `state` 和累计执行次数 `attempts`，继续用 `done` 单独记录人工确认。它们不依赖只保留最近一次任务的 [4.1 `/status`](#41-运行状态管理)。

```text
PENDING → /plan run N → RUNNING → REPLIED / FAILED / CANCELLED / TIMED_OUT
                         ↑                │
                         └── 未确认时可再次 run ──┘
```

| `/plan` 显示 | 含义 |
| --- | --- |
| `PENDING` | 从未用 `/plan run` 执行 |
| `RUNNING` | 已开始，在执行日志中可见；终端串行处理，结束后才能查询 |
| `REPLIED` | 收到最终回复，回复可能只是解释为什么无法完成 |
| `FAILED` | 执行抛错，例如认证失败或超过循环上限 |
| `CANCELLED` / `TIMED_OUT` | 用户取消 / 整轮请求超时 |
| `[x] DONE` | 用户已确认，括号保留执行记录；`/plan undo N` 只撤销确认 |

**源码与改动：** [agent.js 第 497～509 行](./agent.js#L497-L509) 初始化并显示每步记录。[第 467～473 行](./agent.js#L467-L473) 将整个步骤对象传给 [runStep](./agent.js#L512-L532)，所以更新的是计划中的原对象。只有真正进入 `runStep` 才加一次，内部多轮模型调用和 [HTTP 重试](#43-错误重试) 不另外计数。[第 363 行](./agent.js#L363) 和步骤共用 [errorState](./agent.js#L535-L539) 分类错误。每次重新执行只更新该步骤的最近状态，不存历次明细。

**离线实验：** 使用 [5.1 的 PowerShell 模拟脚本](#51-planning-任务拆解)，保留模拟 `fetch` 那一行，将 `@'` 与 `'@` 之间的输入替换为：

```text
/plan new demo
/plan run 1
/plan done 1
/plan run 1
/plan undo 1
/plan run 1
/plan
/exit
```

预测三条 `run` 有几条会被执行。预期第 1 步最终为 `REPLIED | 执行 2 次`，第 2 步为 `PENDING | 执行 0 次`。这里只模拟回复，不验证实际语法。

**实机实验：** 在 [5.2](#52-step-execution-步骤执行) 的计划中选一个未确认的步骤，执行 `/plan run 1`（按实际编号替换）。生成期间按 `Ctrl+C`，再看 `/plan`。如果取消先于回复，应显示 `CANCELLED`。检查有无已执行的工具操作后再决定是否重跑。模型请求可能收费，取消和撤销确认都不会回滚文件。

**自测：** 如果一次步骤执行中发生两次网络重试，`attempts` 增加多少？工具被拒绝后模型正常解释，为什么是 `REPLIED` 而不是 `DONE`？为什么 `/plan undo` 不把次数清零？

### 5.4 Verification 结果验证

**重点：** [5.3 的 `REPLIED`](#53-task-management-任务状态管理) 只说明收到了回答。本课只验证一个可测的条件：**该步骤最近一次执行正常返回时，针对指定文件的最后一次语法检查请求是否成功？** 验证不读取模型的结论，不重新执行命令，也不修改人工确认。

```text
/plan run 1 → 本地 run_command → 记录文件和结果码 → 正常回复后保存到步骤
/plan verify 1 agent.js → 查第 1 步的记录 → PASS / NOT_PASSED / NO_EVIDENCE
```

| 结果 | 含义 |
| --- | --- |
| `PASS` | 该次 `node --check` 退出码为 0，不代表程序功能正确 |
| `NOT_PASSED` | 有请求但没成功。`DENIED` 是未授权，不能由此推断文件有语法错误 |
| `NO_EVIDENCE` | 没有可用记录，例如没调用工具、只检查了其他文件，或步骤未正常返回 |

**源码与改动：**

1. [agent.js 第 352 行](./agent.js#L352) 每次任务创建空 `Map`。[第 408 行](./agent.js#L408) 仅取本地 `run_command` 的结果；[recordCheck](./agent.js#L543-L549) 按文件名保存最后一次结果。只接受 [3.5 命令执行](#35-命令执行) 已支持的三条语法检查命令。[工具实现](./tools.js#L249-L261) 只有正常退出才返回成功，非零退出、拒绝或超时不会算通过。
2. [runStep](./agent.js#L512-L532) 开始时清除旧证据，收到最终回复才复制本次记录。其他步骤和普通提问不会覆盖这份副本。`/plan done` 和 `/plan undo` 仅影响确认标记。
3. [命令分发](./agent.js#L457) 和 [verifyStep](./agent.js#L551-L563) 校验编号和文件，按指定条件查证。用户负责选择与目标相符的文件。记录只代表当时的代码；文件后来修改过，需要重新检查。记录只保存在本次内存计划中。

**离线实验：** 使用 [5.1 的模拟脚本](#51-planning-任务拆解)，将输入区替换为下面几行。模拟模型只返回文字，预期是 `REPLIED` 和 `NO_EVIDENCE`，进度仍为 `0/2`。

```text
/plan new demo
/plan run 1
/plan verify 1 agent.js
/plan
/exit
```

**实机实验：** 先查看已有计划。若没有计划，输入 `/plan new 第一步用 node --check agent.js 检查语法，第二步总结退出码`。核对第 1 步后再逐行执行，普通模型请求可能收费：

```text
/plan run 1
/plan verify 1 agent.js
/plan verify 1 tools.js
/plan
```

若只请求检查 `agent.js`，第一次拒绝授权，观察 `NOT_PASSED：DENIED`；再跑该步并批准正确命令，检查通过时应看到 `PASS`，没有检查的 `tools.js` 应是 `NO_EVIDENCE`。如未发起工具请求，先用 `/messages` 核对。检查目标达成后才输入 `/plan done 1`。

**自测：** 为什么拒绝授权不能判定代码有错？为什么步骤重跑必须清空旧证据？如果要求两个文件都通过，验证其中一个就能确认完成吗？

### 5.5 Replanning 动态重新规划

**重点：** [Retry](#43-错误重试) 重发同一轮模型请求，[Recovery](#44-异常恢复) 调整当前操作，Replanning 改变后续步骤。比如检查命令未获授权时，可以改成请用户自行检查并提供退出码，而不是换工具绕过拒绝。不是每次 [验证](#54-verification-结果验证) 未通过都要重排。

```text
/plan replan 原因 → 读取目标、进度和证据 → 模型提出剩余步骤 → 本地校验 → 草案
/plan             → 对照原计划和草案
/plan discard     → 放弃草案，原计划不变
/plan apply       → 已确认项 + 新步骤，重新编号，不执行
```

**源码与改动：**

1. [agent.js 第 456～458 行](./agent.js#L456-L458) 在有草案时允许查看计划和核对原步骤证据，但暂停执行、确认、撤销、清空及再次规划，避免旧草案覆盖新进度。
2. [proposeSteps](./agent.js#L484-L498) 复用 [初次规划](#51-planning-任务拆解) 的无工具请求和格式校验。初次生成 2～6 项；重排生成 1 至「6 减去已确认数」项。格式错误、取消或请求失败都不会替换原步骤。
3. [revisePlan](./agent.js#L573-L598) 把原目标、调整原因、步骤标题、确认标记、状态、次数和语法检查结果码发给当前模型，不附带聊天历史或文件正文。用 `Object.fromEntries` 将检查记录从 `Map` 转成能被 JSON 保留的对象。不要在原因里输入密钥。
4. [showDraft](./agent.js#L566-L571) 先预览。应用时将已确认项按原相对顺序放在前面，保留其次数和证据；所有未确认项及其旧记录都会被替换。新项从 `PENDING`、0 次开始。编号可能改变，先 `/plan` 再执行。完全相同的重复标题会被拒绝，语义重复仍需人工判断。

**离线实验：** 在项目目录的 PowerShell 复制整段。模拟第一次生成三项、第二次只返回一项，用 `done` 模拟用户已验收。不会真的执行工具。

```powershell
@'
/plan new demo
/plan done 1
/plan replan no-command
/plan
/plan apply
/plan
/exit
'@ | node --input-type=module -e 'process.env.DEEPSEEK_API_KEY = `demo`; let n=0; globalThis.fetch=async()=>{ const items=++n===1?[`List files`,`Run check`,`Report`]:[`Ask user for exit code and verify it`]; const delta={content:JSON.stringify(items)}; return new Response(`data: ${JSON.stringify({choices:[{delta,finish_reason:`stop`}]})}\n\ndata: [DONE]\n\n`); }; await import(`./agent.js`);'
```

预期：应用前仍是 `1/3`，应用后为 `1/2`。将 `/plan apply` 换成 `/plan discard` 再跑，比较结果。

**实机实验：** 对已有未完成计划，输入 `/plan replan 暂时不能执行命令，请改为向我索取检查结果，并说明如何核对`。若不合适，输入 `/plan discard`。只有生成草案调用模型，可能收费。仅在接受替换全部未确认项时使用 `/plan apply`。对话检查点不会恢复计划，放弃草案也不会撤销文件操作。

**自测：** 为什么不让模型重写已确认步骤？为什么不能把旧步骤的 `PASS` 直接复制给同编号的新步骤？如果只是网络临时波动，应优先用哪一种机制？

### 5.6 Subagent 子 Agent

**重点：** [5.2 步骤执行](#52-step-execution-步骤执行) 使用主会话。`/sub run 任务` 则创建新的运行实例，复用同一套 [Agent Loop](#16-agent-loop)，但不把主会话或上一个子任务的消息发给模型。本课由用户手动委派，回答显示在终端，不自动回填主对话或更新计划。

```text
当前提供商的模型配置
  ├─ 主实例：主 messages、run、lastUsage、plan、长期记忆检索
  └─ 新子实例：自己的系统提示、messages、run、lastUsage，只允许 get_time 和 read
```

**源码与改动：**

1. [agent.js 第 257～265 行](./agent.js#L257-L265) 分发命令。[subCommand](./agent.js#L600-L619) 通过 [createChild](./agent.js#L651-L659) 从 `models[name]` 取模型配置，**不复制父实例**。`parent.child` 只保留该提供商最近一次子任务，下一次运行会替换它。
2. [answer](./agent.js#L348-L370) 默认操作主实例；显式传入子实例时 [跳过长期记忆检索](./agent.js#L661-L667)。`/sub status` 查看独立轨迹，`/sub messages` 复用 [消息展示函数](./agent.js#L635-L639)。和主任务一样，失败前未完成的对话不提交。
3. [发请求](./agent.js#L384) 和 [执行工具](./agent.js#L397) 都使用 [子任务允许列表](./agent.js#L621-L633)。即使模型提出未提供的工具调用，也会在本地被拒绝。`read` 仍需 [逐次授权](#36-工具权限与操作确认)，只允许原来的项目文件；不会获得写入、命令或 MCP 权限。

**离线实验：** 在 PowerShell 粘贴整段。模拟模型打印收到的消息数和工具名，不联网，也不执行工具。

```powershell
@'
parent-marker
/sub run child-marker
/sub messages
/messages
/sub run fresh-marker
/sub messages
/exit
'@ | node --input-type=module -e 'process.env.DEEPSEEK_API_KEY = `demo`; globalThis.fetch = async (_, opts) => { const b = JSON.parse(opts.body); console.log(b.messages.length, b.tools.map(t=>t.function.name)); const delta={content:`OK`}; return new Response(`data: ${JSON.stringify({choices:[{delta,finish_reason:`stop`}]})}\n\ndata: [DONE]\n\n`); }; await import(`./agent.js`);'
```

两个子任务的第一轮请求都只有系统提示和当前问题，工具名只有 `get_time`、`read`。第一次子任务看不到 `parent-marker`，第二次看不到 `child-marker`。对照 `/messages` 和 `/sub messages`，不要只根据模型自述判断。

**实机实验：** 启动 `node agent.js`，逐行输入（普通提问与子任务可能收费）：

```text
本轮实验代号是青松42，只回复收到。
/sub run 我的实验代号是什么？不知道就说不知道。
/sub messages
/messages
/sub run 请用 get_time 查询北京时间。
/sub status
/status
```

**边界：** 这是同进程内的上下文隔离，不是 [系统沙箱](#48-sandbox-沙箱隔离)。使用同一模型配置、串行终端和取消控制器；[事件总线](#46-event-bus-事件总线) 与扩展统计包含子任务。获批的文件内容会发给模型。子结果不随主对话 `/save` 或 `/checkpoint` 保存。要让子任务知道必要信息，请在委派文字里明确提供。

**自测：** 为什么不能直接把 `parent.messages` 传给子任务？仅隐藏工具说明为什么还不够？子任务执行成功后，为什么主 Agent 下一轮不一定知道结果？

**补充阅读：子 Agent 如何持续对话？（原理示例，不新增命令）**

连续对话取决于有没有复用上一次的实例，不取决于角色名或模型名。[answer](./agent.js#L348-L371) 接收一个实例，[ask](./agent.js#L23-L41) 在成功回答后更新它的 `messages`。每次都新建实例就是一次性任务；下一轮传回同一个实例，就能接着聊。

```javascript
// 仅示意 agent.js 内部的调用方式，不是终端命令。
const child = parent.child;
if (child) await answer(name, "请解释上次结论的依据。", "", child);
```

要同时保留多个会话，可以用 `Map` 按会话 ID 保存实例。角色描述职责，会话 ID 区分具体对话，两个分析员也可以有不同历史。重启后要续聊还需单独设计 [持久化](#24-会话持久化)。目前没有 `/sub continue` 或具名会话；`/sub run` 和 `/sub as` 都会替换当前提供商的上一个子实例。

### 5.7 Agent Roles 角色分工

**重点：** [5.6](#56-subagent-子-agent) 解决上下文属于谁，本课解决谁负责什么。角色配置包含职责、回答要求和工具允许列表。同一个模型、同一个循环，可以按任务切换配置。

| 角色 | 要回答的问题 | 允许的工具 |
| --- | --- | --- |
| `general` | 用户委派的普通问题，说明依据 | `get_time`、`read` |
| `planner` | 怎么做？每一步如何验收？ | 无 |
| `analyst` | 项目如何运行？哪些事实有依据？ | `read` |
| `reviewer` | 有哪些风险？证据和建议是什么？ | `read` |

**源码与改动：** [agent.js 第 601～619 行](./agent.js#L601-L619) 解析角色，拒绝未知名字，`/sub run` 继续默认使用 `general`。[subRoles](./agent.js#L642-L649) 定义本地配置，[createChild](./agent.js#L651-L659) 把职责写入独立系统提示，把工具名转为 `Set`。[工具过滤与执行检查](./agent.js#L622-L633) 同时限制模型看到的工具和实际能执行的工具。职责和格式是软性要求，工具权限由程序强制执行；`read` 仍需 [用户确认](#36-工具权限与操作确认)。

**离线实验：** 在项目目录的 PowerShell 使用以下模拟请求，比较发往模型的系统提示和工具名，不联网、不读项目内容作为工具结果。

```powershell
@'
/sub roles
/sub as planner demo
/sub as analyst demo
/sub as reviewer demo
/sub run demo
/exit
'@ | node --input-type=module -e 'process.env.DEEPSEEK_API_KEY=`demo`; globalThis.fetch=async(_,opts)=>{const b=JSON.parse(opts.body); console.log(b.messages[0].content, (b.tools ?? []).map(t=>t.function.name)); const delta={content:`OK`}; return new Response(`data: ${JSON.stringify({choices:[{delta,finish_reason:`stop`}]})}\n\ndata: [DONE]\n\n`);}; await import(`./agent.js`);'
```

预期四次请求依次得到 `[]`、`[read]`、`[read]`、`[get_time, read]`。中间两个角色权限相同，职责却不同。

**实机实验：** 启动 `node agent.js`，对同一个问题换三个角色。每次 `/sub as` 都可能收费；需要授权时只批准符合任务的读取。

```text
/sub as planner 检查 package.json 中的启动方式
/sub messages
/sub as analyst 检查 package.json 中的启动方式
/sub messages
/sub as reviewer 检查 package.json 中的启动方式
/sub messages
```

观察规划者是否给出检查步骤而非假装已读取，分析者是否引用真实字段，审查者是否区分已知风险和缺少的证据。每次子任务独立，不会自动看到上一位的结论。`planner` 只输出建议，不写入 [5.1 的 `/plan`](#51-planning-任务拆解)；`reviewer` 的判断也不能替代 [5.4 规则验证](#54-verification-结果验证)。

**自测：** 为什么两个角色可以拥有相同的工具？如果规划者输出了 `read` 调用，哪一层会阻止它？同一角色运行两次为什么不代表对话延续？

### 5.8 Agent Communication 任务与结果传递

**重点：** 独立上下文不意味着不能合作。用户指定任务与角色，宿主负责把必要的信息交给下一位。`/sub as` 仍只让子助手回答；`/sub delegate` 会再让主助手汇总一次，并把汇总留在主对话中。主模型没有自行选择角色，也没有自动调度计划。

```text
/sub delegate analyst 任务
  → 子实例：角色提示 + 当前任务 → 可按权限调用工具 → 最终文字报告
  → 主实例：汇总提示 + 主历史 + { task, report: { role, result } } → 无工具汇总
  → 主历史追加：用户任务 + 主助手回答
```

**源码与改动：**

1. [agent.js 第 608～619 行](./agent.js#L608-L619) 解析命令，沿用 [角色配置](#57-agent-roles-角色分工)。[runChild](./agent.js#L669-L677) 等待子任务结束，只提取最后一条文字回复及角色名。没有复制子系统提示、工具消息或整个历史。与 [4.6 事件总线](#46-event-bus-事件总线) 的广播不同，这里用 `await` 等一份指定的结果。
2. [answer](./agent.js#L348-L370) 分开处理普通任务与汇总；[summarizeReport](./agent.js#L685-L696) 构造临时请求，保留主会话历史，不额外检索记忆。汇总不提供工具，也不执行返回的工具请求。报告是待核实的数据，仍可能有错误，不能代替 [5.4 验证](#54-verification-结果验证)。
3. [子任务提交前](./agent.js#L27-L35) 和主汇总提交前都用 [checkReport](./agent.js#L679-L683) 检查是否为正常结束的非空文字。子任务失败或取消，不启动汇总；汇总失败时主对话不追加本轮，已完成的子任务仍可查看。终端可能已经展示了部分流式文字，已执行的工具不会回滚。

**离线实验：** 在项目目录的 PowerShell 中运行。模拟模型打印每轮收到的最后一条消息，不联网，不使用真实密钥。

```powershell
@'
/sub as planner separate
/messages
/sub delegate planner demo
/sub messages
/messages
/exit
'@ | node --input-type=module -e 'process.env.DEEPSEEK_API_KEY=`demo`; let n=0; globalThis.fetch=async(_,opts)=>{const b=JSON.parse(opts.body); console.log(`request`,++n,b.messages.at(-1).content); const delta={content:[`solo`,`child report`,`parent summary`][n-1]}; return new Response(`data: ${JSON.stringify({choices:[{delta,finish_reason:`stop`}]})}\n\ndata: [DONE]\n\n`);}; await import(`./agent.js`);'
```

预期：第 1 次请求只得到 `solo`，主历史仍只有系统提示。第 2 次生成 `child report`，第 3 次请求包含这份报告。最后 `/sub messages` 有 `child report`，`/messages` 有 `demo` 和 `parent summary`。主历史不另存原始报告，但摘要可能引用原文。

**实机实验：** 重新启动后逐行输入。核对 `read` 请求再授权；委派通常至少两轮模型请求，使用工具时可能更多。子报告可能包含文件片段，会随主历史一起发给当前提供商汇总。

```text
/sub delegate analyst 请检查 package.json 中的启动命令并说明依据。
/sub messages
/messages
/sub status
/status
根据上一次汇总，启动命令是什么？不要重新读取文件。
```

`/sub status` 看子任务，`/status` 看主汇总，`/tokens` 不是两者的总用量。两个阶段串行，各触发一次任务生命周期。最后一条是新的普通提问，会使用主历史，不是继续子会话。

**自测：** 为什么不直接合并两个 `messages`？子助手说没有获得读取授权，主助手能否宣称文件已经检查通过？如果只有子助手成功，在哪里找它的结果？

### 5.9 Parallel Execution 并行执行

**重点：** [5.8](#58-agent-communication-任务与结果传递) 让一个子助手交付报告。本课用一条 `/sub parallel 角色 任务 | 角色 任务` 同时发出 2～3 个独立文字任务，收齐结果后汇总一次。`|` 是 Mini Agent 内部的分隔符，不是 PowerShell 管道；任务正文不要带 `|`。

```text
串行：A 等 5 秒 → B 等 8 秒 → C 等 6 秒 → 汇总（子任务等待约 19 秒）
并发：A ─────┐
      B ────────┼→ 收齐 → 汇总（理想情况下子任务等待约 8 秒）
      C ──────┘
```

这里并发的是等待网络响应的过程，没有创建多个 JS 线程。若 B 必须阅读 A 的结论，应先完成 A，再启动 B。并发不减少请求数或保证更快，服务端可能排队或限流。

**源码与改动：**

1. [agent.js 第 610 行](./agent.js#L610) 新增命令。[第 699～707 行](./agent.js#L699-L707) 在发送请求前校验整批角色和数量，整批共用一个 [取消控制器](./agent.js#L351)。`Ctrl+C` 取消整批，不用部分结果发起汇总。每个模型请求仍有独立超时。
2. [第 708～712 行](./agent.js#L708-L712) 和 [runTextChild](./agent.js#L729-L737) 用 `map(async ...)` 启动任务，各自创建 [独立实例](#56-subagent-子-agent)。并发模式只分析给定文字，不读父历史、长期记忆或其他子任务，不开放工具。即使模型返回工具调用，[第 29 行](./agent.js#L29) 也会在执行前拒绝。普通 `/sub as` 和 `/sub delegate` 保留原权限。
3. [models.js 第 89～134 行](./models.js#L89-L134) 仍接收流式数据，但并发子任务暂不逐字打印，避免混行。完成提示按实际结束顺序出现，报告按输入顺序展示，主汇总仍流式输出。
4. [第 713～726 行](./agent.js#L713-L726) 用 `Promise.allSettled` 接收每项的 `fulfilled` 或 `rejected`。部分失败时汇总成功报告并标明缺失项；全部失败则跳过汇总。`Promise.all` 遇到首个拒绝就会拒绝，并不会自动取消其他任务。真正启动请求的是前面的 `map`，不是 `allSettled`。

**离线实验：** 在项目目录的 PowerShell 粘贴整段。模拟第一个任务慢、第二个快、第三个失败；最后一次请求模拟主汇总。不联网、不消耗 API 额度。

```powershell
@'
/sub parallel planner slow | reviewer fast | analyst fail
/messages
/exit
'@ | node --input-type=module -e 'process.env.DEEPSEEK_API_KEY=`demo`; globalThis.fetch=async(_,opts)=>{ const task=JSON.parse(opts.body).messages.at(-1).content; if(task===`fail`)return new Response(null,{status:400}); await new Promise(r=>setTimeout(r,task===`slow`?400:40)); const delta={content:task.startsWith(`{`)?`summary: two reports, one missing`:task}; return new Response(`data: ${JSON.stringify({choices:[{delta,finish_reason:`stop`}]})}\n\ndata: [DONE]\n\n`); }; await import(`./agent.js`);'
```

预期 `[并行 2]` 先于 `[并行 1]`，但三份报告依然按 1、2、3 排列。将 `slow` 和 `fast` 两个任务名都换成 `fail`，观察是否跳过主汇总。

**实机实验：** 先启动 `node agent.js`，再在 Agent 提示符输入：

```text
/sub parallel planner 为仅保存在内存的待办清单设计三个开发步骤 | reviewer 评估仅保存在内存的待办清单有哪些数据丢失风险
/messages
/events
```

正常完成通常有两次子请求和一次主汇总，重试可能额外收费。`/messages` 只追加批次任务与主汇总，`/status` 和 `/tokens` 在汇总后只反映主汇总。子实例不写入单任务槽位，`/sub status`、`/sub messages` 仍指向最近一次单独子任务。`/events` 包含各次任务。

**自测：** 为什么不能让每个并发子任务覆盖全局 `controller`？为什么第二个任务先结束，却仍显示为报告 2？怎样区分可并发任务和存在依赖的任务？

### 5.10 Orchestration 任务编排

**重点：** [5.9 并行执行](#59-parallel-execution-并行执行) 里用户手动指定独立任务。本课只给目标，模型提议角色、任务与依赖，用户审阅，程序负责调度。依赖表示「我需要谁的报告」，不是优先级。

```text
1 analyst  分析需求  ──┐
                      ├─→ 3 reviewer 对照需求与方案审查 → 主助手汇总
2 planner  设计方案  ──┘
```

上例假设 1 和 2 根据同一目标独立工作。若方案必须基于分析报告，2 的 `dependsOn` 应为 `[1]`，不能并发。3 依赖两份报告时写 `[1,2]`。任务是节点，依赖是有方向的边；只允许引用更小的编号，自然不会形成循环等待。这种结构叫有向无环图（DAG）。

**源码与改动：**

1. [agent.js 第 611 行](./agent.js#L611) 分发命令。[orchestrate](./agent.js#L741-L774) 只把目标和[角色职责](#57-agent-roles-角色分工)发给模型。通过校验后保存为当前提供商的内存草案，不替换 `/plan`。`/sub start` 消耗一次草案；取消、失败也不会自动重复启动。
2. [parseWorkflow](./agent.js#L776-L789) 为 2～3 个节点分配编号，拒绝未知角色、空任务、重复依赖、自依赖和越界引用。程序能验证结构，不能保证模型安排的分工合理，启动前仍需审阅。
3. [runWorkflow](./agent.js#L791-L829) 为每个节点登记一个 Promise。`Promise.all(inputs)` 只等该节点直接依赖的报告；没有依赖时就绪。子任务收到总目标、本职任务和直接上游报告，不共享完整历史。[runTextChild](./agent.js#L729-L737) 与手动并行共用无工具、独立上下文模式。
4. 上游未返回完整文字则下游 `SKIPPED`，无关任务继续。`Promise.allSettled` 等整批结束；至少有一份报告时交给 [5.8 主助手汇总](#58-agent-communication-任务与结果传递)，否则跳过。`Ctrl+C` 取消整批。`REPLIED` 不代表已通过 [5.4 验收](#54-verification-结果验证)。

**离线实验：** 在项目目录的 PowerShell 粘贴整段。模拟模型提出两项独立任务和一项依赖两者的审查任务。任务 2 先返回，3 仍需等待 1。无需 API Key，不联网。

```powershell
$mock = @'
process.env.DEEPSEEK_API_KEY = `demo`;
globalThis.fetch = async (_, opts) => {
  const msg = JSON.parse(opts.body).messages.at(-1).content;
  let content;
  if (msg === `demo`) {
    content = JSON.stringify([
      {role:`analyst`, task:`needs`, dependsOn:[]},
      {role:`planner`, task:`design`, dependsOn:[]},
      {role:`reviewer`, task:`review`, dependsOn:[1,2]}
    ]);
  } else {
    const {task, report, upstream} = JSON.parse(msg);
    await new Promise(r => setTimeout(r, task === `needs` ? 300 : 30));
    content = report ? report.map(r => r.status).join() : task + ` received ` + upstream.length;
  }
  const chunk = {choices:[{delta:{content},finish_reason:`stop`}]};
  return new Response(`data: ${JSON.stringify(chunk)}\n\ndata: [DONE]\n\n`);
};
await import(`./agent.js`);
'@
@'
/sub orchestrate demo
/sub start
/exit
'@ | node --input-type=module -e $mock
```

预期 `review received 2`。把 `[1,2]` 改为 `[3]` 观察自依赖被拒绝。恢复 `[1,2]`，在 `await new Promise` 前插入 ``if (task === `needs`) return new Response(null,{status:400});``，观察第 3 项跳过，主汇总收到 `FAILED,REPLIED,SKIPPED`。

**实机实验：** 启动 `node agent.js`，逐行输入。先审阅职责和依赖，再决定是否执行：

```text
/sub orchestrate 设计一个仅保存在内存中的待办清单。先独立分析需求和设计方案，再根据两份报告审查遗漏。
/sub orchestrate
/sub start
```

如果分工不合理，改用 `/sub discard`。草案生成调用模型，即使放弃也可能收费；启动后最多再执行 3 个子任务和一次汇总，重试另计。纯文字模式不读取文件、不执行代码。终端展示各份报告，主历史只追加目标和最终汇总。`/sub messages` 仍看最近一次单独子任务。

**自测：** 3 只依赖 1，2 很慢，3 需要等 2 吗？如果 1 失败，哪些节点仍能运行？为什么不允许模型自行提供任意工具权限？

### 5.11 Multi-Agent 综合实战

**目标：** 你指定文件、行段和审查重点，模型按 [5.10 任务编排](#510-orchestration-任务编排) 分工。宿主取得授权后读取一次，所有子任务分析同一份快照。模型不决定文件路径，也不获得额外工具。

```text
/sub review 文件 起始行 行数 关注点 → 检查参数 → 模型制定草案（不发送源码）
/sub start → 用户授权 read → 同一片段 → 子任务报告 → 本地匹配行号和引文
                                             ├─ 匹配：供下游及主助手参考
                                             └─ 不匹配：UNVERIFIED，依赖它的任务 SKIPPED
```

**源码与改动：**

1. [agent.js 第 832～841 行](./agent.js#L832-L841) 解析范围，与 [tools.js 第 89～91 行](./tools.js#L89-L91) 共用 [validateRead](./tools.js#L354-L358)。仍只允许 README.md、package.json、agent.js、models.js、tools.js，起始行至少 1，最多 40 行；[原有文件限制](#32-文件读取) 不变。
2. [agent.js 第 741～774 行](./agent.js#L741-L774) 将 `scope` 独立存入草案，不从模型生成的任务中解析路径。[第 793 行](./agent.js#L793) 在创建并发任务前调用 [readReviewSource](./agent.js#L843-L851)，沿用 `runTool` 和 [逐次确认](#36-工具权限与操作确认)。拒绝、取消或无内容时停止，重新尝试要重新生成草案。
3. [第 805～815 行](./agent.js#L805-L815) 把片段附加给每个无工具子任务；[第 853 行起](./agent.js#L853) 要求报告返回 `line`、`quote`、`finding`。本地检查行号与该行连续原文，引用去掉首尾空白后至少 4 个字符，不能引用行号前缀或截断提示。不合格的报告不交给后续任务。只有一条以上合格报告才会汇总。

**离线实验：** 启动 `node agent.js`，输入下面两个故意错误的范围。应在模型请求前被本地拒绝，无需密钥，不会读取文件。

```text
/sub review ../outside.js 1 5 检查结构
/sub review agent.js 1 41 检查循环
```

**实机实验：** 在 Agent 提示符逐行输入。生成草案、子任务和汇总可能收费。执行前确认片段没有密钥或敏感数据。获批的片段会分别发送给各子任务，引用和结论会进入汇总请求，也可能出现在主对话与存档中。

```text
/sub review agent.js 23 20 解释工具结果如何回到模型，并审查达到循环上限时有哪些行为
/sub orchestrate
/sub start
/messages
```

先看角色和依赖，不合适就 `/sub discard`。`/sub start` 后再核对 `read` 的文件、起始行和行数。批准后，在编辑器中对照每份报告的行号与结论。若想先做更小的实验，改用 `/sub review package.json 1 11 解释启动命令与模块类型`。普通 `/sub orchestrate 目标` 仍不读取文件。

**验收边界：** 「引用已匹配」只证明报告的 `quote` 确实在指定行出现过，不能证明 `finding` 推断正确，也没有验证最终汇总的每句话。片段太短、仅含空行或模型返回格式不对时，可能没有合格报告。这里做的是静态阅读，不是运行测试或修改项目。

**自测：** 为什么让宿主先读一次比让每个角色分别申请读取更适合本次审查？第 1 项引用不匹配，第 2 项独立，第 3 项依赖前两项，最终哪些报告能进入汇总？

### 第五章小结

- **单任务管理：** 规划、执行、记录状态、核对证据，再按新情况调整剩余工作。`/plan` 面向用户逐步执行与验收。
- **多 Agent 协作：** 创建独立实例、指定职责、传递报告、并发执行、根据依赖调度。`/sub orchestrate` 自动提出分工，`/sub review` 再加入受限的源码输入和引文验证。两套计划互不覆盖。
- **分工边界：** 人指定目标与授权范围，模型提出方案和解释，程序负责权限、顺序和可客观检查的条件。最终判断仍需核实证据。

## 前五章总复习：从一个问题理解 Agent

**Agent 是一个围绕目标运行的程序。** 在这个项目里，模型根据已有信息提出下一步，程序决定能否执行，工具把观察结果带回来。模型再根据新证据决定继续还是回答。即使只有一个模型、一个工具，也能构成这个循环。

用一个真实问题贯穿五章：**「只读检查这个项目：我输入 `npm start` 后，启动的是哪个文件？不要运行它。」**

| 章节 | 它解决什么问题 | 用这个例子理解 |
| --- | --- | --- |
| [第一章 Agent 基础原理](#第一章-agent-基础原理) | 怎样从回答问题走到采取行动？ | 模型先请求读取配置，得到结果后再回答。 |
| [第二章 上下文工程](#第二章-上下文工程) | 模型这一次能看到什么？ | 第一次知道问题和可用工具，第二次多了刚读到的配置。 |
| [第三章 工具体系](#第三章-工具体系) | 谁真的动手？能动哪些资源？ | 本地程序校验并请求授权，`read` 只读允许的文件。 |
| [第四章 Harness 工程](#第四章-harness-工程) | 运行卡住、出错或被拒绝时怎么办？ | 网络波动可以有限重试；用户拒绝读取不能被当成网络故障反复尝试。 |
| [第五章 复杂任务与多 Agent 协作](#第五章-复杂任务与多-agent-协作) | 怎样知道目标达成了？何时需要分工？ | 启动入口看一条配置就够；若还要分析实现和审查风险，再考虑拆分、委派和验收。 |

### 第一章：为什么一个问题可能请求两次模型

第一次请求时，模型并不知道你硬盘里的配置。它可以提出一个结构化请求，例如 `read({ path: "package.json", startLine: 1, limit: 11 })`。这叫 Function Calling。**提出请求的那一刻，文件还没有被读取。**

程序执行后，将结果追加为 `tool` 消息，再次请求模型。模型这次看到了证据，才能据此回答。这一来一回是 [Agent Loop](./agent.js#L23-L42)。没有工具需求时，一次请求也能结束。本项目一次普通提问最多允许 6 轮模型交互。

```text
用户目标 → 组织上下文 → 请求模型 ── 最终回答 → 结束本轮
              ↑           │
              │         工具请求
              │           ↓
              │      本地校验与授权
              │           ↓
              └── 追加结果 ← 执行或拒绝
```

读图时把「执行或拒绝」都当成下一轮能看到的结果。流式输出只改变你看到文字的时机；切换模型改变提供推理的服务商。两者都不代替这个循环。

### 第二章：模型为什么第二次就知道了

[查看消息结构](#21-消息结构)时，按角色读这段简化记录：

```text
system     你是项目助手。
user       只读检查 npm start 的入口，不要运行项目。
assistant  请求 read，调用编号 call_1。
tool       对应 call_1：第 7 行 "scripts": {，第 8 行 "start": "node agent.js",
assistant  npm start 会调用 node agent.js，入口为 agent.js。本次没有启动项目。
```

第二次请求与第一次最大的区别，是输入里新增了工具结果。模型没有突然获得硬盘访问权。你再问「那它是哪种模块系统？」时，若返回片段还包含第 4 行 `"type": "module"`，已有证据就足够了。

- **对话历史**保留最近共同讨论过的内容。`/messages` 可以看历史，但不等于网络请求的完整副本。
- **长期记忆与 RAG** 负责存储和筛选。普通任务只把匹配的少量记忆附到[本次请求副本](./agent.js#L189-L196)，不是每次把全部记忆发出去。
- **Token 与上下文窗口**决定能带多少资料。`/compact` 用摘要换空间，可能丢掉细节；`/save` 保存对话到磁盘，`/checkpoint` 在本次运行中保留可回退的对话副本。两者都不保存整个工作目录。

### 第三章：模型说要读，谁有权决定能不能读

[工具注册表](#31-工具注册表) 把名称映射到本地函数。模型看到名称、用途和参数说明，真正的 `execute()` 留在你的电脑上。即使你输入 `y`，文件白名单、链接检查和 40 行上限仍然有效。批准读取意味着允许相应片段作为工具结果发送给模型。

**Tool 是能力，Skill 是做事指南，MCP 是连接外部能力的协议。** 例如 `read` 能读文件，`review.md` 可以指导审查顺序，MCP 可以接入外部工具。它们都不能替用户授予权限。提示词中写「只读」也不能代替本地限制。

### 第四章：失败后先判断发生了什么

| 情况 | 正确处理 | 为什么 |
| --- | --- | --- |
| 请求模型时遇到临时 503 | Retry：有限退避，重发本轮请求 | 不重跑已完成的工具操作 |
| `read` 一次请求 100 行 | Recovery：反馈限制，改成合规范围 | 原样重复参数仍然会失败 |
| 用户拒绝读取 | 报告缺少证据，必要时请用户贴出配置 | 拒绝是决定，不是需要绕过的故障 |
| 请求太久或用户想停 | Timeout 或 Ctrl+C | 终止后续工作，不撤销先前操作 |
| 需要知道发生过什么 | `/status` 看最近任务；`/hooks on` 观察节点；`/events` 看累计统计 | 状态、通知与统计回答不同问题 |

[Hooks](#45-hooks-生命周期钩子) 定义通知时机，[Event Bus](#46-event-bus-事件总线) 负责分发，[Extension](#49-extension-扩展机制) 可以订阅并增加独立功能。检查点面向对话回退，受限子进程面向事前限制；两者都不能保证撤销文件修改。

### 第五章：先定义完成，再选择一个还是多个 Agent

回到本题，打开 [package.json 第 7～8 行](./package.json#L7-L8) 就可以验收：`npm start` 对应 `node agent.js`。**能证明的是配置指向 `agent.js`，不能证明程序此刻一定能启动。** 即使子助手们一致认为可以运行，也不等于实际运行过。

把问题扩大为「审查整个项目启动流程并提出改进建议」时，可以选两种组织方式：

1. **自己掌握每一步**：`/plan new` 拆解目标，`/plan run` 执行一步，`/plan` 查看进度，核对证据后 `/plan done`。当前 `/plan verify` 只核对指定的语法检查记录，不验证启动配置。原方案失效时 `/plan replan` 提出新草案，保留已确认项。
2. **让系统安排分工**：子 Agent 有独立上下文；角色限定职责和工具；委派只传必要报告。彼此独立的任务可以并发，依赖上游报告的任务必须等待。`/sub orchestrate` 提议分工和依赖，`/sub review` 额外提供一份授权源码快照，`/sub start` 才开始执行。引文匹配只说明原文存在，不保证解释正确。

这两套流程目前相互独立。不要把几种成功混为一谈：`COMPLETED` 表示程序收到了最终回复，`REPLIED` 表示步骤有了回答，`PASS` 证明特定检查当时通过，`DONE` 表示用户确认达标。

### 五分钟复习实验

在项目目录用 PowerShell 启动 `node agent.js`，逐行输入以下内容。普通提问可能收费。只在 `read` 参数符合预期、文件内容适合发送时批准。

```text
/hooks on
请只用 read 读取 package.json 前 11 行，引用配置说明 npm start 的入口，不要执行任何命令。
/messages
/status
/events
/hooks off
```

对照检查：`/messages` 中能否找到工具请求和对应结果？`/status` 中有几轮模型交互？如果工具被拒绝但助手礼貌解释，为什么流程仍可能 `COMPLETED`？再对照源文件判断最终回答是否超出了证据范围。

**合上手册自测：** 如果去掉模型，谁来决定下一步？去掉工具，模型还能看到本地文件吗？去掉权限检查，谁来限制动作？如果只有一句「我完成了」，你还缺什么？能用自己的话把这四个问题讲清楚，就抓住了 Agent 的核心。

## 第六章 Agent 产品工程

前五章回答了「这个助手怎样完成任务」。现在换个角度：明天把项目交给一个没读过源码的人，他能否确认配置、找回昨天的工作、解释一次失败、控制使用量，并把程序交给下一位使用者？这就是这一章的验收标准。

**观察路线：先跑一遍，再读九节。** 打开 VS Code 集成终端，在项目目录执行以下 PowerShell 命令。没有安装依赖的步骤，不需要输入问题或批准工具。

```powershell
node -v
node demo.js
```

也可以用 `npm.cmd run demo`。以下是输出节选，时间和耗时会变化。模拟模型只负责按脚本返回数据，不会访问外部模型 API；时间由本机工具实际取得。看到预算错误先别排查，这是演示特意安排的第二个任务。

```text
① 临时项目
单轮超时 120000 ms | 进程请求预算：0/2
[Hook] beforeTask | deepseek-flash
[Hook] afterTool | get_time | OK | … ms
真实工具结果：…
[Hook] afterTask | deepseek-flash | COMPLETED | … ms
已保存 4 条消息到 session-deepseek-观察.json
已知输入 20，输出 10，合计 30 Token
已知用量估算：0.00012000（按输入单价的货币单位，非账单）
请求预算已用尽（2/2），未发送下一次请求。用 /usage 查看。
② 重启同一个临时项目
已恢复 4 条消息，可用 /messages 查看。
deepseek 的消息历史（5 条）
进程请求预算：0/2（所有模型，含重试）
本次启动暂无结束事件。
```

先带着三个疑问读下去：**为什么一个问题用了两次请求？为什么保存四条却显示五条？为什么恢复了对话却没有恢复预算和日志？** 如果你只想观察，下面所有动手步骤都可跳过；各节都有预期结果和自测答案。

### 6.1 模块边界

**原理：按谁负责做决定来拆分代码。** 假设把计费逻辑写在终端收到一行输入时，输入 `/help` 也会被计费，而内部重试和并发子任务反而漏掉。正确位置需要沿请求路径找，不能只看哪个文件最短。

```text
用户输入 → agent.js（路由，决定是否进入任务）
             ├─ 本地命令 → product.js → 文件系统、事件摘要、帮助
             └─ 模型任务 → models.js → runtime.js 核对名额 → fetch
                              ↓ 收到流式结果             ↑
                         runtime.js 记录用量       重试仍经过计数点
```

| 观察位置 | 这里做什么 | 刻意不做什么 |
| --- | --- | --- |
| [agent.js 终端循环](./agent.js#L229-L294) | 区分命令和提问，持有当前提供商及取消控制器 | 不解析两家模型的网络协议 |
| [lib/product.js](./lib/product.js) | 分组帮助、诊断、存档文件操作、最近日志、工作区摘要 | 不给模型增加工具，不导入终端入口 |
| [models.js](./models.js#L27-L70) | 处理认证、请求、协议差异、超时和重试 | 不决定用户的会话名称 |
| [lib/runtime.js](./lib/runtime.js) | 校验运行参数，维护进程计数器和各家用量 | 不保存聊天正文，不访问密钥值 |
| [demo.js](./demo.js) 和 [tests/agent.test.js](./tests/agent.test.js) | 从外部启动被测程序，模拟服务商 | 正常启动不加载它们 |

**观察：** 对照 [第三章的工具表](#31-工具注册表) 和 [本地命令入口](./lib/product.js#L93)。`/doctor` 会读取配置状态，却不会出现在 `/tools` 中。即使模型返回文字「/doctor」，那也是一条输出，不会被终端当成用户输入重新执行。

**设计取舍：** 本章只抽出产品命令和运行计量。`agent.js` 仍管理对话、计划和工作流，`tools.js` 保持原权限规则。没有为每个函数建文件，也没有为了拆分而引入框架。ES Module 在同一进程中复用同一模块实例，所以 `models.js` 和 `product.js` 能读写同一份计数器。

**自测：** 为什么不让 `runtime.js` 导入 `agent.js` 取得当前模型？因为后者是有顶层循环的启动入口。传入当前 `provider` 就能工作，也避免导入模块时意外启动终端。

### 6.2 配置与诊断

**原理：区分配置值、配置是否有效、服务是否可用。** 有密钥不代表认证能通过，设置代理不代表端口可达。自检只回答本地能验证的问题，不能为检查配置而偷偷发送付费请求。

| 配置来源 | 默认值或规则 | 谁读取 |
| --- | --- | --- |
| `node agent.js [deepseek\|openai]` | 默认 DeepSeek；运行中可切换 | [终端入口](./agent.js#L229-L239) |
| `OPENAI_MODEL` | 为空时使用 `gpt-6-luna`，不是可用性承诺 | [模型表](./models.js#L11-L24) |
| `DEEPSEEK_API_KEY`、`OPENAI_API_KEY` | 按提供商取用；本地命令无需真实值 | [请求前认证检查](./models.js#L27-L33) |
| `HTTPS_PROXY`、`https_proxy` | 只显示是否设置；实际还受 Node 版本、`NODE_USE_ENV_PROXY` 与 `NO_PROXY` 影响 | [代理初始化](./models.js#L6-L10) |
| `MODEL_TIMEOUT_MS` | 默认 120000，允许 1～2147483647 毫秒的整数 | [timeoutMs](./lib/runtime.js#L2-L8) |
| `AGENT_MAX_REQUESTS` | 未设置时不限；十进制非负安全整数，0 表示不发送模型请求 | [requestLimit](./lib/runtime.js#L10-L17) |

**观察：** 运行 `node agent.js` 后输入 `/doctor`、`/openai`、`/doctor`、`/exit`。模型名称和协议会切换，进程预算不会重置。自检显示环境变量名和状态，不打印密钥或代理地址。演示里的「已设置」来自子进程占位值，不代表你电脑上的真实配置。

**可选实验：** 新开 PowerShell 窗口运行以下命令，仅影响这个窗口启动的进程。关闭该窗口即可丢弃临时设置。不要把 `$env:` 命令输进 Agent。

```powershell
$env:AGENT_MAX_REQUESTS = '0'
$env:MODEL_TIMEOUT_MS = '15000'
'/doctor','/usage','/exit' | node agent.js
```

应看到 `15000 ms` 和 `0/0`。改为负数再自检会收到参数错误，而不是悄悄放开限制。超时和预算按需校验；普通提问若缺少密钥，会先收到认证配置提示。重试和流式读取仍共用[第四章的单轮时限](#42-超时与主动取消)。

**自测：** `/doctor` 成功能证明网络通畅吗？不能。它甚至不建立模型连接。真实服务问题仍要看网络、认证、额度和模型权限。

### 6.3 多会话存档

**原理：把一段对话看作一份可恢复的文档。** [第二章](#24-会话持久化) 的 `/save` 只有一个默认位置。如果上午研究工具、下午研究规划，覆盖同一份存档容易丢掉上午的分支。现在给快照加名字，保留文件名和 JSON 结构，统一存放在 [data/](#项目结构)。

| 命令 | 磁盘行为 | 对当前对话的影响 |
| --- | --- | --- |
| `/sessions` | 只列当前提供商符合命名规则的普通存档文件 | 不加载、不调用模型；列出不代表内容有效 |
| `/save` | 写入或替换 `data/session-deepseek.json` 等默认文件 | 不改变当前消息；只有系统提示时拒绝保存 |
| `/save 观察` | 新建 `data/session-deepseek-观察.json`，同名拒绝 | 保存此刻历史，不自动跟踪后续对话 |
| `/load 观察` | 读取命名文件，检查模型、消息角色和首尾格式 | 校验通过才替换历史，清空旧 `run` 和 `lastUsage` |
| `/load` | 读取默认文件 | 不会自动选择最近的命名快照 |

[保存入口](./agent.js#L85-L96) 跳过第一条系统消息并去掉 `reasoning_content`。这次演示保存的是 `user → assistant 工具请求 → tool 结果 → assistant 回答` 四条消息。[恢复入口](./agent.js#L97-L111) 重新加上当前程序定义的系统提示，所以 `/messages` 显示五条。恢复不重新执行 `get_time`，看到的是原来的时间。

**写入过程：** [命名校验](./lib/product.js#L53-L71) 只接受 1～32 个字母、数字、汉字、下划线或短横线，不接收目录路径。[writeSession](./lib/product.js#L73-L84) 独占创建同目录临时文件，写完关闭后，默认存档用 `rename` 替换；命名存档用 `link` 创建目标，再删除临时名字。若两次同时抢同一名称，文件系统只允许一次成功。需要支持硬链接的文件系统，不支持时会报错，不改成覆盖写。这降低半写入风险，不保证断电后一定落盘。

**观察：** `node demo.js` 的第二个进程只加载第一段临时存档。`npm.cmd test` 还会验证同名拒绝、默认覆盖、不同提供商隔离、损坏 JSON 和路径拒绝。实验结束后这些文件会被清理，正式项目中不会出现名叫「观察」的存档。

**边界：** 这是多份主对话快照，不是后台常驻的多个 Agent。当前提供商仍只有一份活动主历史。`/load` 不切换长期记忆、计划、检查点、子任务或预算；未保存的新消息会被替换。存档是明文，可能包含工具读到的文件内容，只加载可信文件。与[内存检查点](#47-checkpoint-检查点)相比，主要差别是能否跨进程恢复。

**自测：** 恢复后直接 `/save` 会更新「观察」吗？不会，它写默认文件。要保留新分支请用新名称，例如 `/save 观察二`。

### 6.4 用量与预算

**原理：先定义计数单位，再选择拦截点。** 用户问一次不等于只请求一次模型。演示第一轮模型申请 `get_time`，程序取得时间；第二轮模型收到结果才回答。两轮都要进入 `fetch`，而工具在本地执行，不另占模型请求次数。

| 视角 | 命令 | 回答的问题 |
| --- | --- | --- |
| 最近一次成功主对话 | `/tokens` | 那一次保存的各轮用量是多少？ |
| 当前任务运行轨迹 | `/status` | 走了几轮、请求了哪些工具、是否重试？ |
| 当前提供商本次启动累计 | `/usage` | 尝试多少次，多少次拿到完整输入和输出用量？ |
| 进程总预算 | `/usage` 第一行 | 两家模型、规划、压缩、子任务和重试合计占用几个名额？ |

**源码顺序：** [模型请求循环](./models.js#L170-L206) 在每次 `fetch` 前调用 [countAttempt](./lib/runtime.js#L22-L34)。检查和加一之间没有 `await`，同进程并发子任务不会同时领取最后一个名额。遇到 503 准备重试时也先检查，预算耗尽就不再空等；等待结束后真正发送前还会重新检查。已发送的操作不因后续失败退还名额。

[协议适配](./models.js#L121-L128) 将两家统计字段统一，[recordUsage](./lib/runtime.js#L36-L44) 只累加同时具备有效输入、输出数的回复。断流、网络失败或缺字段都会造成「未计量」。这表示不知道完整用量，不能推断为零费用。如果一轮成功、下一轮失败，前一轮已经收到的用量也不会被丢掉。

**观察计价：** `/usage 2 8` 的两个数字是你提供的示例单价，单位是同一种货币每百万 Token，不是模型厂商报价。演示中每轮模拟输入 10、输出 5，共两轮：

```text
输入费用 = 20 × 2 ÷ 1,000,000 = 0.00004000
输出费用 = 10 × 8 ÷ 1,000,000 = 0.00008000
合计估算                         0.00012000
```

[showUsage](./lib/runtime.js#L51) 不查询价格、不保存单价。缓存命中、阶梯价格和缺失用量不在计算内。**请求次数上限不是金额上限。** 一次长请求也可能很贵；多开进程或重启分别计数。需要真正的账单限制，应同时使用服务商提供的额度控制。

**自测：** 如果把演示上限设为 1，时间工具还能执行吗？能。第一轮模型已经提出工具请求，但第二次模型请求会被拦截，主历史不会提交本次未完成对话。已执行的工具不会因此撤销，这与[取消](#42-超时与主动取消)的边界相同。

### 6.5 日志与可观测性

**原理：同一个事件可以服务多个观察者。** 与其在每个工具里添加打印代码，不如复用[第四章事件总线](#46-event-bus-事件总线)。[product.js 第 31～38 行](./lib/product.js#L31-L38) 订阅 `afterTool`、`afterTask`，每次在数组尾部追加记录，超过 20 条移除最旧的一条。

```text
同一个 afterTool 事件
    ├─ /hooks on    立即显示，方便看执行次序
    ├─ /events      计数和耗时汇总，适合看整体
    ├─ /log         保留最近结束事件，适合事后排查
    └─ recap 扩展    启用期间寻找最慢的工具
```

**观察：** 查看演示第一段末尾的三行。`afterTool get_time OK` 表示工具成功；`afterTask … COMPLETED` 表示第一问拿到了最终回复；`afterTask … FAILED` 表示第二问因为预算不足而失败。这里有两条任务记录，但只有第一问实际使用了模型名额。诊断时请把 `/log`、`/status` 和 `/usage` 放在一起看。

**一次真实排错：** 写演示时第一次漏传了时区，工具报告 `INVALID_ARGUMENT`，随后模拟模型复述错误并结束，任务仍显示 `COMPLETED`。修复点是模拟工具参数，不是延长超时。现在测试既断言 `get_time OK`，也断言任务完成。只测退出码会漏掉这个问题。

**隐私与范围：** 日志保存 UTC 时间、事件类型、经过字符限制的名称、结果和毫秒耗时，不保存正文、工具参数或完整异常。它跨提供商累计，`/hooks off` 也能记录。它只覆盖已有钩子发出的结束事件，不是每个 HTTP 包的记录，也不是持久审计日志。重启清空；`/messages` 和终端滚动历史仍可能含敏感内容。

**自测：** 为什么有 `FAILED` 却没有对应的 `afterTool`？任务可能在发出工具请求前就失败了。先看失败阶段和预算，再判断是否需要检查工具。

### 6.6 离线演示与自动化测试

**原理：把不确定的外部响应换成可预测数据，其他路径尽量走真实代码。** [demo.js 第 9～31 行](./demo.js#L9-L31) 返回包含 `data:` 行的 `Response`，而不是把最终答案直接塞进历史。这样仍会经过 [readReply](./models.js#L89-L145)、[Agent Loop](./agent.js#L23-L41)、工具、事件和存档逻辑。模拟内容只支持预设场景，不能当作本地智能模型。

[临时项目](./demo.js#L33-L54) 用 `mkdtemp` 新建目录，按名单复制演示必需源码。子进程只获得占位凭据和演示预算，不继承真实模型密钥；在导入 `agent.js` 前替换子进程的 `fetch`。两次启动复用同一临时目录，最后 `finally` 清理。仅改变工作目录不够，因为原项目很多路径按 `import.meta.url` 定位。这里的 `sandbox()` 是测试夹具，不是[系统安全沙箱](#48-sandbox-沙箱隔离)。

```powershell
node --test tests/agent.test.js
# 等价命令，二选一
npm.cmd test
```

| 测试源码 | 故意制造的情况 | 必须观察到的结果 |
| --- | --- | --- |
| [第 7 行](./tests/agent.test.js#L7) | 查时间后再次提问 | 工具成功、任务先成功后失败、估算可复算 |
| [第 17 行](./tests/agent.test.js#L17) | 重启、重复存档、切换提供商 | 命名旧版不变，默认版更新，临时文件清理 |
| [第 30 行](./tests/agent.test.js#L30) | 非法路径和损坏的 JSON | 拒绝操作，仍能看到原来的问题 |
| [第 39 行](./tests/agent.test.js#L39) | 切换到 Responses 协议 | 分别统计用量，共享上限 |
| [第 46 行](./tests/agent.test.js#L46) | 先返回 503、另一次不提供用量 | 两次尝试只有一次完整计量；资料不足不估价 |
| [第 51 行](./tests/agent.test.js#L51) | 不合法配置、零预算、拼错命令 | 本地提示，不显示测试密钥和工作文件内容 |
| [第 62 行](./tests/agent.test.js#L62) | 两个并行任务争一个名额 | 只有一次尝试，后续请求受限 |
| [第 68 行](./tests/agent.test.js#L68) | 空项目读写、重启再读 | 只读不创建目录，存档和记忆只写 `data/` |

**观察：** 输出末尾应为 `tests 8`、`pass 8`、`fail 0`。503 测试会多等约一秒，这是实际的退避逻辑。只观察某一个案例可运行 `node --test --test-name-pattern=503 tests/agent.test.js`。这些测试验证程序控制流程，不保证真实认证、外网连接、模型回答质量或所有旧功能都正确。

**自测：** 为什么 `node --check agent.js` 不够？它不运行终端循环，发现不了存档覆盖、初始化顺序或预算计数错误。

### 6.7 终端交互

**原理：启动时只展示下一步最常用的信息，详细功能按需展开。** [启动提示](./agent.js#L229-L239) 替代过去的大段命令清单。[帮助表](./lib/product.js#L7-L20) 同时服务于启动参数和运行中帮助。用户不必猜哪个命令会访问外部服务。

```powershell
node agent.js --help
node agent.js
```

第一行打印帮助后退出。第二行进入交互终端，再逐行输入：

```text
/help
/help plan
/help sub
/help ops
/usgae
/exit
```

**观察：** `/help` 展示全部分组；`plan` 和 `sub` 只展开当前主题。最后一个拼错的命令应提示「未知命令或参数有误」，不会消耗模型请求。其他主题有 `basic`、`context`、`session`、`tools`。PowerShell 若限制执行 `npm.ps1`，直接用 `npm.cmd` 或上面的 `node` 命令，无需修改执行策略。

**边界：** [命令分发](./agent.js#L244-L292) 先处理旧命令，再把剩余以 `/` 开头的文本交给本地路由。这改变了以斜杠开头的普通输入：询问绝对路径时请写「解释路径 /usr/bin」而非只输入路径。已识别的 `/compact`、`/plan new` 等仍可以请求模型，斜杠本身不保证免费。

**自测：** 为什么拼错的命令不交给模型猜？用户本想使用本地功能，猜测会改变费用和数据发送范围。让用户看到错误后重新选择更容易预测。

### 6.8 工作区与数据边界

**原理：管理工作区首先要知道数据在哪里，以及谁有权读取。** 这一节只增加只读概览，不允许把整个电脑切换成工具工作区。[workspaceSummary](./lib/product.js#L40-L50) 用 `lstat` 区分目录和链接，再用 `readdir` 读取顶层目录项的类型。它不会读正文，不显示文件名，不递归子目录。

| 位置 | 使用者 | 生命周期 |
| --- | --- | --- |
| `workspace/` | 经授权的 `write`、`edit`；用户输入 `/workspace` 可看数量 | 项目中保留，恢复会话不撤销修改 |
| `data/session-*.json` | `/save`、`/load`、`/sessions` | 由用户主动保存，可能含工具返回内容 |
| `data/memory-*.json` | 长期记忆和 RAG | 各提供商独立，命名快照不另建记忆库 |
| 最近 20 条事件、预算计数 | `/log`、`/usage` | 仅当前进程 |
| 演示和测试目录 | 测试夹具 | 临时创建，正常结束或抛错时清理 |

**观察：** 在正式项目中输入 `/workspace`，会看到顶层 `.md` 与 `.txt` 普通文件数量；在演示中目录尚未创建。两边结果不同正是隔离生效的表现。数量按后缀统计，不证明每个文件都能编辑。现有 [write](./tools.js#L118-L157) 和 [edit](./tools.js#L158-L215) 仍需文件名、大小、链接和授权等检查。`read` 白名单也没有因本章加入新模块而扩大。

**设计取舍：** 程序以源码所在目录为项目根，改变 PowerShell 的当前位置不会改变工具根。两份项目要独立工作，可以把程序解压到两个不同的新目录。仍未实现动态切换任意仓库、多人隔离或操作系统级沙箱。

**自测：** 为什么不让 `/workspace` 顺便展示每个文件的第一行？用户只请求统计，正文可能含私人信息。只取完成当前需求必要的目录元数据即可。

### 6.9 打包与交付

**原理：开发目录里有源代码，也有不应该交给别人看的数据。** [package.json](./package.json#L5-L16) 声明版本、Node 要求、启动脚本和 `files` 允许清单。`.gitignore` 管理 Git 的忽略规则，包清单则决定打包范围。两者不是加密机制。`private: true` 阻止常规 `npm publish`，不阻止本地 `npm pack`。

**先只观察，不生成压缩包：**

```powershell
npm.cmd pack --dry-run --ignore-scripts
```

在清单中找 `agent.js`、`runtime.js`、`product.js`、两个 MCP 文件、技能、扩展、测试和演示。npm 还会附带 `README.md` 与 `package.json`。当前版本预期共 16 个文件。应当看不到 `session-*.json`、`memory-*.json`、`workspace/`、`.env`。如果看到私人文件立即停止分享，先检查清单。即使文件名都正确也应检查源码和说明书本身是否误写了密钥。

**可选交付实验：** 下面才会生成文件。将包放进新的临时目录，而不是覆盖当前项目。Windows 自带 `tar` 的环境可执行：

```powershell
$dest = Join-Path $env:TEMP ('mini-delivery-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $dest | Out-Null
npm.cmd pack --ignore-scripts --pack-destination $dest
$archive = Join-Path $dest 'mini-agent-0.1.0.tgz'
& "$env:SystemRoot\System32\tar.exe" -xzf $archive -C $dest # 避免 Git 的 tar 将盘符误当成远程主机
Push-Location (Join-Path $dest 'package')
try {
  node agent.js --help
  node --test tests/agent.test.js
  node demo.js
} finally { Pop-Location }
$dest
```

**观察：** 新目录中没有旧会话，仍可离线运行。最后一行显示本次临时交付目录，确认不再需要后可自行删除。真正使用时把包解压到专属可写目录，进入 `package` 后运行 `node agent.js` 或 `npm.cmd start`，按[快速开始](#快速开始)配置需要的提供商。本章交付的是 Node.js 源码包，不是独立 `.exe` 或全局命令；运行仍需 Node，建议 24。升级时先备份自己的存档、记忆和工作文件，不要用新目录直接覆盖旧数据。

**自测：** 为什么要在解压出来的目录再跑一次测试？开发目录中遗漏进包清单的模块可能恰好还在，只有从干净副本启动才能发现这种遗漏。离线测试未覆盖的 MCP 和扩展等文件还要核对清单。

### 第六章小结

把这一章浓缩成一次验收：新用户用 `--help` 找到入口，用 `/doctor` 看配置；一次查时间触发两轮模型请求；`/usage` 解释名额和费用，`/log` 区分工具和任务结果；命名快照恢复四条历史，当前系统提示补成第五条；预算和日志属于进程，于是重启后从零开始。最后在不带私人数据的新目录里重复实验。

**最值得记住的设计问题：这份状态属于谁，什么时候应该消失？** 角色权限属于实例，对话快照属于提供商和存档名，模型尝试上限属于当前进程，工作文件属于项目目录。只有把这些边界说清楚，才能解释为什么恢复会话不应重置正在使用的进程预算，也不能替你撤销文件修改。

**后续可选方向：** 从真实使用反馈中选择下一步，例如多项目隔离、跨进程成本上限、真实服务契约测试。这些都是后续工作，不是当前版本已有的保证。

## 附录 A 命令速查

以下命令在 Agent 启动后输入。除了 `/sub review 文件 起始行 行数 关注点`、`/sub orchestrate 目标`、`/sub start`、`/sub parallel ...`、`/sub run 任务`、`/sub as 角色 任务`、`/sub delegate 角色 任务`、`/plan new 目标`、`/plan run 编号`、`/plan replan 原因`、满足条件的 `/compact` 和带任务的 `/skill`，表中的命令均不调用模型。

| 命令 | 作用 | 注意事项 |
| --- | --- | --- |
| `/deepseek`、`/openai` | 切换提供商 | 不共享对话、用量、存档或记忆 |
| `/status` | 查看当前提供商最近一次任务的运行轨迹 | 本地查看，不发送请求 |
| `/hooks`、`/hooks on`、`/hooks off` | 查看、开启、关闭生命周期日志 | 默认关闭，切换模型共用，重启重置 |
| `/events` | 查看任务、工具次数和工具平均耗时 | 本次启动所有模型累计，不请求模型 |
| `/extensions` | 列出可信扩展和启用状态 | 不加载扩展代码 |
| `/extensions on recap`、`/extensions show recap`、`/extensions off recap` | 启用、查看、停用最慢工具请求统计 | 所有模型共用，重启后默认关闭 |
| `/plan new 目标` | 请求模型拆解目标 | 可能收费，不执行步骤，不覆盖已有计划 |
| `/plan run 编号` | 用普通 Agent Loop 执行指定一步 | 可能收费和调用工具，不自动验收或执行下一步 |
| `/plan verify 编号 文件名` | 核对该步的语法检查记录 | 仅 agent.js、models.js、tools.js；不调用模型，不重新检查文件 |
| `/plan replan 原因` | 请求剩余步骤草案 | 可能收费，不自动应用 |
| `/sub run 任务` | 新建并执行 `general` 子任务 | 可能收费，替换上一次子实例 |
| `/sub roles` | 查看角色、职责及可用工具 | 本地查看，不创建实例 |
| `/sub as 角色 任务` | 用指定角色创建新子任务 | 可能收费，不延续同名角色的历史 |
| `/sub delegate 角色 任务` | 子任务完成后由主助手汇总 | 两阶段都可能收费；主历史只追加任务和汇总 |
| `/sub parallel 角色 任务 \| 角色 任务` | 并发执行 2～3 个独立文字任务再汇总 | 不调用工具，多个模型请求可能收费，Ctrl+C 取消整批 |
| `/sub orchestrate 目标`、`/sub orchestrate` | 生成或查看编排草案 | 生成可能收费，查看不收费 |
| `/sub review 文件 起始行 行数 关注点` | 生成多 Agent 源码审查草案 | 生成可能收费，启动后另行确认读取 |
| `/sub start`、`/sub discard` | 执行或放弃当前编排草案 | 执行可能调用模型，放弃不收费 |
| `/sub status`、`/sub messages` | 查看当前提供商最近的子任务轨迹和对话 | 本地查看，不调用模型 |
| `/plan apply`、`/plan discard` | 应用或放弃草案 | 应用会丢弃未确认项的执行记录并重新编号 |
| `/plan`、`/plan done 编号`、`/plan undo 编号`、`/plan clear` | 查看每步状态与次数、确认完成、撤销确认、清空计划 | 撤销确认保留执行记录，退出清空 |
| `Ctrl+C` | 取消正在进行的提问、规划或压缩 | 空闲时退出；不撤销工具操作 |
| `/tools` | 查看已注册工具的名称、权限、参数和说明 | 不执行工具，不调用模型；[4.8 的 run_command](#48-sandbox-沙箱隔离) 是工具，不是斜杠命令 |
| `/mcp` | 查看本地服务连接状态 | 默认关闭 |
| `/mcp on`、`/mcp off` | 启动或关闭示例服务 | 动态注册或移除示例工具 |
| `/skills` | 查看本地技能列表 | 不加载全部正文 |
| `/skill 名称` | 预览技能原文 | 不调用模型 |
| `/skill 名称 任务` | 按指定技能完成一次任务 | 调用模型，工具仍需按策略授权 |
| `/messages` | 查看已保存的消息 | 不等于完整 API 请求 |
| `/tokens` | 查看最近一次成功普通提问的用量 | 按请求列出，再汇总 |
| `/context` | 查看最后一次请求的实际输入与输出 | 不代表下一次请求 |
| `/context 8192 1024` | 模拟窗口和预留输出 | 不更改模型配置 |
| `/save [名称]` | 写入会话快照 | 默认可覆盖，命名只新建；空对话不覆盖 |
| `/load [名称]` | 恢复会话快照 | 替换内存对话，清空旧单次用量，不重置进程预算 |
| `/sessions` | 列出当前提供商存档 | 不自动加载 |
| `/help [主题]` | 全部或分组帮助 | 例如 `/help ops`；启动前可用 `node agent.js --help` |
| `/doctor` | 查看本地配置状态 | 不验证外网或认证 |
| `/usage [输入单价 输出单价]` | 进程预算、当前提供商累计用量与估算 | 单价按每百万 Token，未计量部分不估算 |
| `/log` | 最近 20 条工具及任务结束事件 | 跨提供商，重启清空 |
| `/workspace` | 项目工作区概览 | 仅统计顶层普通文本文件 |
| `node demo.js`、`npm.cmd test`、`npm.cmd pack --dry-run` | 在 PowerShell 运行演示、测试、预览包 | 不是 Agent 内部命令 |
| `/checkpoint`、`/checkpoint 名称` | 列出、创建内存检查点 | 每家提供商最多 5 个，退出清空 |
| `/restore 名称` | 用检查点替换当前对话 | 不撤销文件操作，先保存要保留的分支 |
| `/drop 名称` | 删除一个内存检查点 | 不删对话或磁盘存档 |
| `/compact` | 压缩较早的历史 | 至少 4 轮；调用模型；不自动保存 |
| `/remember 键=值` | 写入长期记忆 | 同名键覆盖，立即写入磁盘 |
| `/memory` | 显示全部长期记忆 | 只看当前提供商 |
| `/forget 键` | 删除一条长期记忆 | 不修改旧会话或存档 |
| `/search 问题` | 预览关键词检索结果 | 不加入对话历史 |
| `/exit` | 退出程序 | 不自动保存会话 |

## 附录 B 常见问题

### 为什么更换 OpenAI 密钥后无法使用？

如果新密钥保存在 Windows 的**用户变量**里，可先退出 Agent，然后在 PowerShell 重新加载该变量并启动。以下命令不会打印密钥；如果只在终端临时设置了密钥，跳过第一行。

```powershell
$env:OPENAI_API_KEY = [Environment]::GetEnvironmentVariable('OPENAI_API_KEY', 'User')
node agent.js openai
```

- `401` / `invalid_api_key`：检查密钥是否有效，是否为官方 OpenAI API 使用的密钥。这里的接口是 `https://api.openai.com/v1/responses`，不使用 Pi 或 ChatGPT 的登录状态。
- `403` / `model_not_found`：检查新密钥所属项目是否有当前模型权限，必要时设置 `OPENAI_MODEL` 并重启。
- `429` / `insufficient_quota`：检查项目额度和计费状态。

### 为什么出现 fetch failed？

普通提问和 `/compact` 都使用 `requestModel()`。`fetch failed` 本身不足以判断原因，先看终端中的提供商和网络错误码。

| 提示 | 优先检查 |
| --- | --- |
| `UND_ERR_CONNECT_TIMEOUT`、`ETIMEDOUT` | 连接是否可达、代理是否启用；这与 [120 秒请求超时](./models.js#L42) 不同 |
| `ENOTFOUND`、`EAI_AGAIN` | 域名解析和网络连接 |
| `ECONNRESET`、`UND_ERR_SOCKET` | 网络或代理是否中途断开 |
| `HTTP 401` | API Key 和认证配置 |
| `HTTP 429` | 请求频率和服务商额度 |

`UND_ERR_CONNECT_TIMEOUT` 发生在建立连接时，不表示密钥无效。支持 `http.setGlobalProxyFromEnv()` 的 Node.js（包括本机的 24.24.0）启动时会自动读取当前终端的 `HTTPS_PROXY`，两家模型请求都会遵守代理和 `NO_PROXY` 规则。程序不会修改系统设置。

若需代理，先确认代理软件已启动，并核对它的 HTTP 或混合端口。在**同一个 PowerShell 窗口**中执行以下命令。`7897` 是示例端口，请以自己的可信代理配置为准：

```powershell
$env:HTTPS_PROXY = 'http://127.0.0.1:7897'
node agent.js openai
```

`--use-env-proxy` 本身不会创建代理或设置地址。若仍然超时，检查 `NO_PROXY` 是否让 `api.openai.com` 绕过代理。端口在监听不代表代理能连接到目标服务。摘要请求失败时，原对话不会被摘要替换。

### 为什么重启后看不到旧消息？

检查退出前是否执行过 `/save`，重启后是否选择了同一提供商并执行 `/load`。`/memory` 显示的是长期事实，不是历史聊天记录。

### 为什么检索不到刚保存的资料？

先用 `/memory` 确认键值存在，再用 `/search` 输入与键或值重合的关键词。当前版本不做语义匹配，也不会从其他提供商的文件中检索。

[返回目录](#目录)
