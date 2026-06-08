# Agnet

<p align="right">
  <a href="README.md">English</a> | <a href="README.zh-CN.md"><strong>简体中文</strong></a>
</p>

Agnet 是一个用于构建 Claude 驱动个人 Agent 的 TypeScript CLI 与 React 控制台。它集成了持久化 Markdown 记忆、ReAct 工具调用、Plan-and-Execute 工作流、热点/事件监控、站内/邮件通知、MCP 与本地 Skills 脚手架，以及 Anthropic Managed Agents 模板。

> 当前状态：MVP / 实验性项目。适合学习、原型开发和扩展 Agent 工作流。在处理敏感数据或作为公开服务部署前，请先阅读安全与隐私说明。

## 功能亮点

- **Claude 驱动的对话**：支持从本地 Markdown 记忆中检索上下文。
- **ReAct 工具调用循环**：支持多步骤任务、局部工具和 Web/Search 辅助能力。
- **Plan-and-Execute 工作流**：生成结构化计划，执行步骤并评估结果。
- **热点/事件监控**：支持人物、主题、事件或关键词监控。
- **通知管线**：支持站内通知和可选 SMTP 邮件通知。
- **React 控制台**：包含健康状态、监控、通知、聊天、记忆、Managed Agents、MCP 和 Skills 页面。
- **本地 Markdown 记忆**：包含 PII/密钥感知的记忆策略。
- **本地 Skills**：从 `knowledge/skills/<skill-name>/SKILL.md` 加载。
- **MCP 配置脚手架**：用于描述本地或远程 MCP Server。
- **Anthropic Managed Agents 支持**：提供可复用 YAML 模板，并持久化 agent/environment ID。

## 技术栈

- **运行时：** Node.js 22+
- **语言：** TypeScript / ESM
- **CLI：** Commander + TSX
- **后端：** Express
- **前端：** React + Vite
- **测试：** Vitest
- **AI SDK：** `@anthropic-ai/sdk`
- **可选集成：** Nodemailer SMTP、MCP Server 配置、Anthropic Managed Agents

## 仓库结构

```text
.
├── agent-config/
│   └── managed-agents/        # Managed Agents YAML 模板
├── data/                      # 运行时 JSON 状态，除 .gitkeep 外默认忽略
├── knowledge/                 # Markdown 记忆、监控摘要、本地 Skills
├── src/
│   ├── agents/                # Chat 编排、ReAct、Plan-and-Execute
│   ├── anthropic/             # Claude client、messages、streaming、Managed Agents
│   ├── mcp/                   # MCP 配置和 adapter 脚手架
│   ├── memory/                # Markdown 记忆、提取、搜索、策略、PII 脱敏
│   ├── monitoring/            # 监控注册表、事件检测/评分、摘要、调度器
│   ├── notifications/         # 站内/邮件通知路由
│   ├── server/                # Express server、routes、SSE events
│   ├── shared/                # 共享请求/响应 schemas
│   ├── skills/                # 本地 skill 注册表/加载器
│   └── tools/                 # Agent 工具注册表和工具实现
├── tests/                     # 单元测试和集成测试
└── web/                       # React + Vite 控制台
```

## 前置要求

- Node.js **22 或更高版本**
- npm
- 用于实时 Claude 调用的 Anthropic API Key
- 可选：用于邮件通知的 SMTP 凭据

## 快速开始

```bash
npm install
cp .env.example .env
```

编辑 `.env`，至少设置：

```env
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-opus-4-8
```

构建并启动服务：

```bash
npm run build
npm run dev:server
```

打开：

```text
http://localhost:3000
```

如果需要使用 Vite 热更新进行前端开发，请在两个终端分别运行：

```bash
npm run dev:server
npm run dev:web
```

然后打开：

```text
http://localhost:5173
```

Vite 开发服务器会把 `/api` 代理到 `http://localhost:3000`。

## 配置

复制 `.env.example` 为 `.env`，然后填写需要的配置项。

### Claude / Anthropic

| 变量 | 是否必需 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ANTHROPIC_API_KEY` | 实时调用必需 | — | `@anthropic-ai/sdk` 使用的 API Key。 |
| `ANTHROPIC_MODEL` | 否 | `claude-opus-4-8` | Agnet 使用的 Claude 模型 ID。 |

Agnet 默认使用 **Claude Opus 4.8**，精确模型 ID 为：

```text
claude-opus-4-8
```

对于 Opus 4.8，本项目默认使用 adaptive thinking。如果你自定义 Claude 调用，不要给 Opus 4.8 请求添加旧参数，例如 `budget_tokens`、`temperature`、`top_p` 或 `top_k`。

### 应用路径和用户范围

| 变量 | 是否必需 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `AGNET_USER_ID` | 否 | `default` | 记忆命名空间，路径为 `knowledge/users/<id>/`。 |
| `AGNET_KNOWLEDGE_DIR` | 否 | `knowledge` | Markdown 记忆、监控摘要和本地 Skills 目录。 |
| `AGNET_DATA_DIR` | 否 | `data` | 运行时 JSON 状态目录。 |
| `AGNET_LOG_LEVEL` | 否 | `info` | 日志级别。 |

### SMTP 邮件通知

| 变量 | 是否必需 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `SMTP_HOST` | 否 | — | SMTP 主机。 |
| `SMTP_PORT` | 否 | `587` | SMTP 端口。 |
| `SMTP_SECURE` | 否 | `false` | 是否使用安全 SMTP。 |
| `SMTP_USER` | 否 | — | SMTP 用户名。 |
| `SMTP_PASS` | 否 | — | SMTP 密码。 |
| `EMAIL_FROM` | 否 | `agnet@example.com` | 发件人地址。 |

邮件是可选能力。未配置 SMTP 时，站内/页面通知仍然可用。

配置好 SMTP 后，可以发送一封测试邮件：

```bash
npm run dev -- email test --to you@example.com
```

也可以自定义标题和正文：

```bash
npm run dev -- email test \
  --to you@example.com \
  --subject "Agnet test" \
  --text "SMTP is working."
```

### Managed Agents

| 变量 | 是否必需 | 说明 |
| --- | --- | --- |
| `MANAGED_ENVIRONMENT_ID` | 可选 | 已存在的 Anthropic Managed Agents environment ID。 |
| `MANAGED_GLOBAL_MONITOR_AGENT_ID` | 可选 | 已存在的 global monitor agent ID。 |
| `MANAGED_GLOBAL_MONITOR_AGENT_VERSION` | 可选 | global monitor agent 版本。 |
| `MANAGED_RESEARCH_AGENT_ID` | 可选 | 已存在的 research agent ID。 |
| `MANAGED_RESEARCH_AGENT_VERSION` | 可选 | research agent 版本。 |
| `MANAGED_VAULT_IDS` | 可选 | 逗号分隔的 Anthropic vault ID，会挂载到 Managed Agent sessions。 |

`npm run dev -- managed setup` 可以从 `agent-config/managed-agents/` 的 YAML 模板创建/读取 Managed Agents，并将 ID 持久化到 `data/managed-agents.json`。

## NPM Scripts

| Script | 说明 |
| --- | --- |
| `npm run dev -- <command>` | 通过 `tsx src/index.ts` 运行 CLI。 |
| `npm run dev:server` | 启动 Express API 服务，并在存在构建产物时托管前端。 |
| `npm run dev:web` | 启动 Vite 前端开发服务器，端口为 `5173`。 |
| `npm run build` | 构建 TypeScript 服务端和生产前端。 |
| `npm run build:server` | 仅构建服务端 TypeScript。 |
| `npm run build:web` | 仅构建前端。 |
| `npm run typecheck` | 类型检查服务端和前端项目。 |
| `npm test` | 运行 Vitest 测试。 |
| `npm run test:watch` | 以 watch 模式运行 Vitest。 |

## CLI 使用

开发阶段请在 CLI 命令前加上 `npm run dev --`。

### 查看帮助

```bash
npm run dev -- --help
```

### 启动服务

```bash
npm run dev -- serve --port 3000
# 或者
npm run dev:server
```

### 带记忆的 Chat

```bash
npm run dev -- chat "我是一个软件工程的学生"
npm run dev -- chat "你记得我什么？"
```

Chat 命令会检索相关 Markdown 记忆、调用 Claude，并在合适时提取新的持久化记忆。

### ReAct 工具调用 Agent

```bash
npm run dev -- react "关注某个公开事件最近有什么重要动态，给出来源"
```

### Plan-and-Execute 工作流

```bash
npm run dev -- plan "研究最近某个技术趋势并总结关键信息"
```

### Memory 命令

```bash
npm run dev -- memory list
npm run dev -- memory forget "软件工程学生"
```

默认用户记忆存储在：

```text
knowledge/users/default/
```

Agnet 会拒绝常见密钥类记忆内容，例如 API keys、passwords、tokens、SMTP credentials 和 private keys。

### 测试邮件

在 `.env` 中配置好 SMTP 后，可以发送测试邮件，确认收件邮箱是否能收到：

```bash
npm run dev -- email test --to you@example.com
```

也可以自定义标题和正文：

```bash
npm run dev -- email test \
  --to you@example.com \
  --subject "Agnet test" \
  --text "SMTP is working."
```

### Monitor 命令

创建普通监控：

```bash
npm run dev -- monitor create \
  --type person \
  --query "Ada Lovelace" \
  --level ordinary \
  --interval 1440
```

创建带邮件支持的 special 监控：

```bash
npm run dev -- monitor create \
  --type topic \
  --query "Claude API updates" \
  --level special \
  --email you@example.com \
  --interval 1440
```

列出并运行监控：

```bash
npm run dev -- monitor list
npm run dev -- monitor run <monitor-id>
npm run dev -- monitor daemon --tick 60000
```

监控摘要会写入：

```text
knowledge/monitors/<monitor-id>/
```

监控状态存储在：

```text
data/monitors.json
```

### Managed Agents 命令

Managed Agents 是持久化的 Anthropic 资源。请创建一次、保存 ID，然后复用这些 ID 来创建 sessions。

```bash
npm run dev -- managed setup
npm run dev -- managed run --agent global-monitor "搜索并总结一个公开热点"
npm run dev -- managed run --agent research-agent "研究这个主题并输出结构化结论"
```

`managed setup` 会读取以下目录中的 YAML 模板：

```text
agent-config/managed-agents/
```

并将持久化 ID 写入：

```text
data/managed-agents.json
```

不要把凭据写入 YAML、prompts 或 memory 文件。Managed Agents 的 MCP 凭据应存储在 Anthropic vaults 中，并通过 `MANAGED_VAULT_IDS` 引用。

### MCP 命令

创建 `data/mcp.config.json` 来描述 MCP Servers：

```json
{
  "servers": [
    {
      "name": "example",
      "url": "https://example.com/mcp",
      "description": "Example MCP server"
    }
  ]
}
```

然后列出已配置的工具/服务器：

```bash
npm run dev -- mcp list-tools
```

### 本地 Skills

本地 Skills 会从以下路径发现：

```text
knowledge/skills/<skill-name>/SKILL.md
```

控制台和 API 会展示已加载的 Skills，方便你查看 Agnet 当前可发现的能力。

## Web 控制台

React 控制台包含：

- **Dashboard：** 健康状态、运行时状态、监控和通知数量。
- **Monitors：** 创建、查看和运行监控。
- **Notifications：** 查看未读/全部通知，并标记为已读。
- **Agent Chat：** 从浏览器运行 chat、ReAct 和 plan 模式。
- **Memory：** 查看 memory 文件并删除匹配的 memory blocks。
- **Managed Agents：** 查看 setup 状态并触发 Managed Agent 操作。
- **MCP & Skills：** 查看 MCP 配置和本地 Skills。

开发模式：

```bash
npm run dev:server
npm run dev:web
```

生产构建：

```bash
npm run build
npm run dev:server
```

生产构建后，Express 服务会从 `web/dist` 托管前端。

## HTTP API

服务端在 `/api` 下暴露 JSON API。

### Health 和 Events

| Method | Path | 说明 |
| --- | --- | --- |
| `GET` | `/api/health` | 运行时健康状态、已配置集成和路径信息。 |
| `GET` | `/api/events` | 内部运行时事件的 Server-Sent Events 流。 |

### Agent Routes

| Method | Path | Body | 说明 |
| --- | --- | --- | --- |
| `POST` | `/api/chat` | `{ "message": "..." }` | 带记忆聊天。 |
| `POST` | `/api/react` | `{ "message": "..." }` | 运行 ReAct 工具调用模式。 |
| `POST` | `/api/plan` | `{ "message": "..." }` | 运行 plan-and-execute 模式。 |

### Memory Routes

| Method | Path | 说明 |
| --- | --- | --- |
| `GET` | `/api/memory/files` | 列出 Markdown memory 文件。 |
| `GET` | `/api/memory/search?q=...` | 搜索 memory。 |
| `POST` | `/api/memory/forget` | 删除匹配的 memory blocks。 |

### Monitor Routes

| Method | Path | 说明 |
| --- | --- | --- |
| `GET` | `/api/monitors` | 列出 monitors。 |
| `POST` | `/api/monitors` | 创建 monitor。 |
| `GET` | `/api/monitors/:id` | 获取 monitor 详情。 |
| `POST` | `/api/monitors/:id/run` | 立即运行一次 monitor。 |
| `GET` | `/api/monitors/:id/digests` | 列出 monitor digests。 |
| `GET` | `/api/monitors/:id/digests/:date` | 按日期读取一个 digest。 |

### Notification Routes

| Method | Path | 说明 |
| --- | --- | --- |
| `GET` | `/api/notifications?unread=true` | 列出通知，可选只看未读。 |
| `PATCH` | `/api/notifications/read-all` | 将所有通知标记为已读。 |
| `PATCH` | `/api/notifications/:id/read` | 将单条通知标记为已读。 |

### Managed Agents Routes

| Method | Path | 说明 |
| --- | --- | --- |
| `GET` | `/api/managed/status` | 显示持久化 Managed Agents setup 状态。 |
| `POST` | `/api/managed/setup` | 运行 Managed Agents setup。 |
| `POST` | `/api/managed/run` | 按 key 和 message 运行 Managed Agent。 |

### MCP 和 Skills Routes

| Method | Path | 说明 |
| --- | --- | --- |
| `GET` | `/api/mcp/servers` | 列出已配置 MCP servers。 |
| `GET` | `/api/mcp/tools` | 列出 MCP tool placeholders。 |
| `GET` | `/api/skills` | 列出本地 skills。 |
| `GET` | `/api/skills/:name` | 读取一个本地 skill。 |

## 数据和持久化

Agnet 在 MVP 阶段有意使用简单的本地文件作为持久化方式。

| 数据 | 默认位置 |
| --- | --- |
| 用户记忆 | `knowledge/users/<AGNET_USER_ID>/` |
| 监控 Markdown 文件 | `knowledge/monitors/<monitor-id>/` |
| 监控状态 | `data/monitors.json` |
| 通知 | `data/notifications.json` |
| Managed Agents 状态 | `data/managed-agents.json` |
| MCP 配置 | `data/mcp.config.json` |
| 本地 Skills | `knowledge/skills/<skill-name>/SKILL.md` |

大多数运行时 JSON 和生成的 monitor Markdown 文件会被 git 忽略。发布前请检查 `.gitignore`，避免提交自己的运行时状态或样例数据。

## 安全与隐私说明

- **不要提交 `.env` 文件。** `.env` 和 `.env.*` 默认被忽略，只有 `.env.example` 例外。
- **不要把密钥存储在 prompts、memory、YAML 或 monitor 文件中。** 应优先使用环境变量和 Anthropic vaults。
- **分享 `knowledge/` 目录前请检查生成的 memory。** Memory 可能包含个人或项目特定信息。
- **发布前请检查 `data/`。** 运行时文件可能包含 monitor ID、通知内容或 Managed Agent resource ID。
- **Managed Agents 是持久化资源。** 请创建一次 agents/environments 并复用 ID；不要每次请求都创建新的 agent。
- **邮件通知会向外部发送数据。** 启用 `special` monitors 前请确认 SMTP 设置和收件人。
- **MCP servers 可能访问外部系统。** 请把 MCP 配置和 vault 凭据视为敏感集成点。

## 测试和验证

运行标准检查：

```bash
npm run typecheck
npm test
npm run build
```

实时 smoke tests 需要 `ANTHROPIC_API_KEY`。邮件行为需要 SMTP 配置。

当前测试覆盖 memory policy/extraction/storage、event detection、tool registry、monitor/notification 逻辑，以及 Managed Agents event handling。

## 开发说明

- package 使用 ESM（`"type": "module"`）。
- CLI 入口：`src/index.ts`。
- Server 入口：`src/server/server.ts`。
- Frontend 入口：`web/src/main.tsx`。
- Vite 配置：`web/vite.config.ts`。
- 前端开发服务器运行在 `5173` 端口，并把 `/api` 代理到 `3000` 端口。
- server 命令会在存在生产前端构建时托管 `web/dist`。

## Roadmap Ideas

适合贡献者继续推进的方向：

- 为 Web 控制台增加认证和多用户隔离。
- 扩展 MCP adapter，不止停留在配置占位。
- 在控制台中增加更完整的 monitor digest 查看能力。
- 增加 memory 和 monitor state 的导入/导出工具。
- 增加 Docker 和部署示例。
- 为 live Claude、SMTP 和 Managed Agents flows 增加更多集成测试。
- 增加正式的 tools 和 skills 插件 API。

## 贡献

欢迎贡献。建议流程：

1. Fork 仓库。
2. 创建 feature branch。
3. 使用 `npm install` 安装依赖。
4. 修改代码。
5. 运行：

   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

6. 提交 Pull Request，并清楚说明修改内容和测试方式。

请不要在 PR 中包含真实 API keys、个人 memory 文件、monitor output 或私有 Managed Agent IDs。

## License

当前还没有包含 `LICENSE` 文件。正式开源前，请添加 `LICENSE` 文件，并在此处更新你选择的许可证，例如 MIT、Apache-2.0 或其他符合你目标的许可证。

## 致谢

Agnet 基于 Claude API 和 Anthropic SDK 相关概念构建，包括 Messages、tool use、adaptive thinking、MCP、skills 和 Managed Agents。
