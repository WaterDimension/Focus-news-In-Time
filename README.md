# Agnet

<p align="right">
  <a href="README.md"><strong>English</strong></a> | <a href="README.zh-CN.md">简体中文</a>
</p>

Agnet is a TypeScript CLI and React dashboard for building Claude-powered personal agents. It combines persistent Markdown memory, tool-using ReAct and plan-and-execute workflows, current-event monitoring, in-app/email notifications, MCP and local skill scaffolding, and Anthropic Managed Agents templates.

> Status: MVP / experimental. The project is useful for learning, prototyping, and extending agent workflows, but you should review the security and privacy notes before running it with sensitive data or publishing it as a public service.

## Highlights

- **Claude-powered chat** with contextual recall from local Markdown memory.
- **ReAct tool-use loop** for multi-step tasks with local tools and web/search helpers.
- **Plan-and-execute workflow** that creates a structured plan, executes steps, and evaluates results.
- **Current-event monitors** for people, topics, events, or keywords.
- **Notification pipeline** with in-app notifications and optional SMTP email delivery.
- **React dashboard** for health, monitors, notifications, chat, memory, Managed Agents, MCP, and skills.
- **Local Markdown memory** with PII/secret-aware memory policy.
- **Local skills** loaded from `knowledge/skills/<skill-name>/SKILL.md`.
- **MCP configuration scaffolding** for local or remote MCP servers.
- **Anthropic Managed Agents support** with reusable YAML templates and persisted agent/environment IDs.

## Tech Stack

- **Runtime:** Node.js 22+
- **Language:** TypeScript / ESM
- **CLI:** Commander + TSX
- **Backend:** Express
- **Frontend:** React + Vite
- **Testing:** Vitest
- **AI SDK:** `@anthropic-ai/sdk`
- **Optional integrations:** SMTP via Nodemailer, MCP server definitions, Anthropic Managed Agents

## Repository Structure

```text
.
├── agent-config/
│   └── managed-agents/        # Managed Agents YAML templates
├── data/                      # Runtime JSON state, ignored by git except .gitkeep
├── knowledge/                 # Markdown memory, monitor digests, local skills
├── src/
│   ├── agents/                # Chat orchestration, ReAct, plan-and-execute
│   ├── anthropic/             # Claude client, messages, streaming, Managed Agents
│   ├── mcp/                   # MCP config and adapter scaffolding
│   ├── memory/                # Markdown memory, extraction, search, policy, PII redaction
│   ├── monitoring/            # Monitor registry, event detection/scoring, digests, scheduler
│   ├── notifications/         # In-app/email notification routing
│   ├── server/                # Express server, routes, SSE events
│   ├── shared/                # Shared request/response schemas
│   ├── skills/                # Local skill registry/loader
│   └── tools/                 # Agent tool registry and tool implementations
├── tests/                     # Unit and integration tests
└── web/                       # React + Vite dashboard
```

## Prerequisites

- Node.js **22 or newer**
- npm
- An Anthropic API key for live Claude calls
- Optional SMTP credentials for email notifications

## Quick Start

```bash
npm install
cp .env.example .env
```

Edit `.env` and set at least:

```env
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-opus-4-8
```

Then build and start the server:

```bash
npm run build
npm run dev:server
```

Open:

```text
http://localhost:3000
```

For frontend development with Vite hot reload, run the backend and frontend in two terminals:

```bash
npm run dev:server
npm run dev:web
```

Then open:

```text
http://localhost:5173
```

The Vite dev server proxies `/api` to `http://localhost:3000`.

## Configuration

Copy `.env.example` to `.env` and fill in the values you need.

### Claude / Anthropic

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `ANTHROPIC_API_KEY` | Yes for live calls | — | API key used by `@anthropic-ai/sdk`. |
| `ANTHROPIC_MODEL` | No | `claude-opus-4-8` | Claude model ID used by Agnet. |

Agnet defaults to **Claude Opus 4.8** via the exact model ID:

```text
claude-opus-4-8
```

For Opus 4.8, this project uses adaptive thinking defaults. If you customize Claude calls, do not add legacy parameters such as `budget_tokens`, `temperature`, `top_p`, or `top_k` to Opus 4.8 requests.

### App Paths and User Scope

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `AGNET_USER_ID` | No | `default` | Memory namespace under `knowledge/users/<id>/`. |
| `AGNET_KNOWLEDGE_DIR` | No | `knowledge` | Directory for Markdown memory, monitor digests, and local skills. |
| `AGNET_DATA_DIR` | No | `data` | Directory for runtime JSON state. |
| `AGNET_LOG_LEVEL` | No | `info` | Logger verbosity. |

### SMTP Email Notifications

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `SMTP_HOST` | No | — | SMTP host. |
| `SMTP_PORT` | No | `587` | SMTP port. |
| `SMTP_SECURE` | No | `false` | Whether to use secure SMTP. |
| `SMTP_USER` | No | — | SMTP username. |
| `SMTP_PASS` | No | — | SMTP password. |
| `EMAIL_FROM` | No | `agnet@example.com` | Sender address. |

Email is optional. Without SMTP settings, in-app/page notifications still work.

After configuring SMTP, send a test email with:

```bash
npm run dev -- email test --to you@example.com
```

You can also customize the subject/body:

```bash
npm run dev -- email test \
  --to you@example.com \
  --subject "Agnet test" \
  --text "SMTP is working."
```

### Managed Agents

| Variable | Required | Description |
| --- | --- | --- |
| `MANAGED_ENVIRONMENT_ID` | Optional | Existing Anthropic Managed Agents environment ID. |
| `MANAGED_GLOBAL_MONITOR_AGENT_ID` | Optional | Existing global monitor agent ID. |
| `MANAGED_GLOBAL_MONITOR_AGENT_VERSION` | Optional | Version for the global monitor agent. |
| `MANAGED_RESEARCH_AGENT_ID` | Optional | Existing research agent ID. |
| `MANAGED_RESEARCH_AGENT_VERSION` | Optional | Version for the research agent. |
| `MANAGED_VAULT_IDS` | Optional | Comma-separated Anthropic vault IDs attached to Managed Agent sessions. |

`npm run dev -- managed setup` can create/read Managed Agents from YAML templates in `agent-config/managed-agents/` and persists IDs to `data/managed-agents.json`.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev -- <command>` | Run the CLI through `tsx src/index.ts`. |
| `npm run dev:server` | Start the Express API server and serve built frontend when available. |
| `npm run dev:web` | Start the Vite frontend dev server on port `5173`. |
| `npm run build` | Build TypeScript server and production frontend. |
| `npm run build:server` | Build server TypeScript only. |
| `npm run build:web` | Build frontend only. |
| `npm run typecheck` | Typecheck server and frontend projects. |
| `npm test` | Run Vitest tests. |
| `npm run test:watch` | Run Vitest in watch mode. |

## CLI Usage

During development, prefix CLI commands with `npm run dev --`.

### Help

```bash
npm run dev -- --help
```

### Start the Server

```bash
npm run dev -- serve --port 3000
# or
npm run dev:server
```

### Chat with Memory

```bash
npm run dev -- chat "我是一个软件工程的学生"
npm run dev -- chat "你记得我什么？"
```

The chat command retrieves relevant Markdown memory, calls Claude, and may extract new durable memory when appropriate.

### ReAct Tool-Use Agent

```bash
npm run dev -- react "关注某个公开事件最近有什么重要动态，给出来源"
```

### Plan-and-Execute Workflow

```bash
npm run dev -- plan "研究最近某个技术趋势并总结关键信息"
```

### Memory Commands

```bash
npm run dev -- memory list
npm run dev -- memory forget "软件工程学生"
```

Default user memory is stored under:

```text
knowledge/users/default/
```

Agnet rejects common secret-like memory content such as API keys, passwords, tokens, SMTP credentials, and private keys.

### Email Test

After configuring SMTP in `.env`, send a test email to verify that the recipient can receive messages:

```bash
npm run dev -- email test --to you@example.com
```

Optional custom subject/body:

```bash
npm run dev -- email test \
  --to you@example.com \
  --subject "Agnet test" \
  --text "SMTP is working."
```

### Monitor Commands

Create a monitor:

```bash
npm run dev -- monitor create \
  --type person \
  --query "Ada Lovelace" \
  --level ordinary \
  --interval 1440
```

Create a special monitor with email support:

```bash
npm run dev -- monitor create \
  --type topic \
  --query "Claude API updates" \
  --level special \
  --email you@example.com \
  --interval 1440
```

List and run monitors:

```bash
npm run dev -- monitor list
npm run dev -- monitor run <monitor-id>
npm run dev -- monitor daemon --tick 60000
```

Monitor digests are written under:

```text
knowledge/monitors/<monitor-id>/
```

Monitor state is stored in:

```text
data/monitors.json
```

### Managed Agents Commands

Managed Agents are persistent Anthropic resources. Create them once, store the IDs, then reuse them for sessions.

```bash
npm run dev -- managed setup
npm run dev -- managed run --agent global-monitor "搜索并总结一个公开热点"
npm run dev -- managed run --agent research-agent "研究这个主题并输出结构化结论"
```

`managed setup` reads YAML templates from:

```text
agent-config/managed-agents/
```

and writes persistent IDs to:

```text
data/managed-agents.json
```

Do not put credentials in YAML, prompts, or memory files. MCP credentials for Managed Agents should live in Anthropic vaults and be referenced through `MANAGED_VAULT_IDS`.

### MCP Commands

Create `data/mcp.config.json` to describe MCP servers:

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

Then list configured tools/servers:

```bash
npm run dev -- mcp list-tools
```

### Local Skills

Local skills are discovered from:

```text
knowledge/skills/<skill-name>/SKILL.md
```

The dashboard and API expose loaded skills so you can inspect what Agnet can discover.

## Web Dashboard

The React dashboard includes:

- **Dashboard:** health, runtime status, monitor and notification counts.
- **Monitors:** create, list, and run monitors.
- **Notifications:** view unread/all notifications and mark them as read.
- **Agent Chat:** run chat, ReAct, and plan modes from the browser.
- **Memory:** inspect memory files and forget matching memory blocks.
- **Managed Agents:** inspect setup status and trigger Managed Agent operations.
- **MCP & Skills:** view MCP configuration and local skills.

Development:

```bash
npm run dev:server
npm run dev:web
```

Production build:

```bash
npm run build
npm run dev:server
```

After a production build, the Express server serves the frontend from `web/dist`.

## HTTP API

The server exposes JSON APIs under `/api`.

### Health and Events

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Runtime health, configured integrations, and path information. |
| `GET` | `/api/events` | Server-sent event stream for internal runtime events. |

### Agent Routes

| Method | Path | Body | Description |
| --- | --- | --- | --- |
| `POST` | `/api/chat` | `{ "message": "..." }` | Chat with memory. |
| `POST` | `/api/react` | `{ "message": "..." }` | Run ReAct tool-use mode. |
| `POST` | `/api/plan` | `{ "message": "..." }` | Run plan-and-execute mode. |

### Memory Routes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/memory/files` | List Markdown memory files. |
| `GET` | `/api/memory/search?q=...` | Search memory. |
| `POST` | `/api/memory/forget` | Delete matching memory blocks. |

### Monitor Routes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/monitors` | List monitors. |
| `POST` | `/api/monitors` | Create a monitor. |
| `GET` | `/api/monitors/:id` | Get monitor details. |
| `POST` | `/api/monitors/:id/run` | Run one monitor immediately. |
| `GET` | `/api/monitors/:id/digests` | List monitor digests. |
| `GET` | `/api/monitors/:id/digests/:date` | Read one digest by date. |

### Notification Routes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/notifications?unread=true` | List notifications, optionally unread only. |
| `PATCH` | `/api/notifications/read-all` | Mark all notifications as read. |
| `PATCH` | `/api/notifications/:id/read` | Mark one notification as read. |

### Managed Agents Routes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/managed/status` | Show persisted Managed Agents setup status. |
| `POST` | `/api/managed/setup` | Run Managed Agents setup. |
| `POST` | `/api/managed/run` | Run a Managed Agent by key and message. |

### MCP and Skills Routes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/mcp/servers` | List configured MCP servers. |
| `GET` | `/api/mcp/tools` | List MCP tool placeholders. |
| `GET` | `/api/skills` | List local skills. |
| `GET` | `/api/skills/:name` | Read one local skill. |

## Data and Persistence

Agnet intentionally uses simple local files for MVP persistence.

| Data | Default Location |
| --- | --- |
| User memory | `knowledge/users/<AGNET_USER_ID>/` |
| Monitor Markdown files | `knowledge/monitors/<monitor-id>/` |
| Monitor state | `data/monitors.json` |
| Notifications | `data/notifications.json` |
| Managed Agents state | `data/managed-agents.json` |
| MCP config | `data/mcp.config.json` |
| Local skills | `knowledge/skills/<skill-name>/SKILL.md` |

Most runtime JSON and generated monitor Markdown files are ignored by git. Review `.gitignore` before publishing your own state or sample data.

## Security and Privacy Notes

- **Never commit `.env` files.** `.env` and `.env.*` are ignored except `.env.example`.
- **Do not store secrets in prompts, memory, YAML, or monitor files.** Use environment variables and Anthropic vaults where appropriate.
- **Review generated memory before sharing the `knowledge/` directory.** Memory can contain personal or project-specific information.
- **Review `data/` before publishing.** Runtime files may contain monitor IDs, notification content, or Managed Agent resource IDs.
- **Managed Agents are persistent resources.** Create agents/environments once and reuse IDs; do not create a new agent on every request.
- **Email notifications can send data externally.** Confirm SMTP settings and recipients before enabling `special` monitors.
- **MCP servers may access external systems.** Treat MCP configuration and vault credentials as sensitive integration points.

## Testing and Verification

Run the standard checks:

```bash
npm run typecheck
npm test
npm run build
```

Live smoke tests require `ANTHROPIC_API_KEY`. Email behavior requires SMTP settings.

Current test coverage includes memory policy/extraction/storage, event detection, tool registry behavior, monitor/notification logic, and Managed Agents event handling.

## Development Notes

- The package is ESM (`"type": "module"`).
- CLI entrypoint: `src/index.ts`.
- Server entrypoint: `src/server/server.ts`.
- Frontend entrypoint: `web/src/main.tsx`.
- Vite config: `web/vite.config.ts`.
- The frontend dev server runs on port `5173` and proxies `/api` to port `3000`.
- The server command serves `web/dist` when a production frontend build exists.

## Roadmap Ideas

Potential next steps for contributors:

- Add authentication and multi-user isolation for the web dashboard.
- Expand MCP adapter support beyond configuration placeholders.
- Add richer monitor digest viewing in the dashboard.
- Add import/export tools for memory and monitor state.
- Add Docker and deployment examples.
- Add more integration tests for live Claude, SMTP, and Managed Agents flows.
- Add a formal plugin API for tools and skills.

## Contributing

Contributions are welcome. Suggested workflow:

1. Fork the repository.
2. Create a feature branch.
3. Install dependencies with `npm install`.
4. Make your changes.
5. Run:

   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

6. Open a pull request with a clear description of the change and any setup needed to test it.

Please do not include real API keys, personal memory files, monitor output, or private Managed Agent IDs in pull requests.

## License

No license file is currently included. Before publishing this repository as open source, add a `LICENSE` file and update this section with your chosen license, for example MIT, Apache-2.0, or another license that matches your goals.

## Acknowledgements

Agnet is built around the Claude API and Anthropic SDK concepts including Messages, tool use, adaptive thinking, MCP, skills, and Managed Agents.
