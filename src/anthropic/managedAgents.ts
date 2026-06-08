import fs from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";
import { config } from "../config.js";
import { getAnthropicClient } from "./client.js";
import { logger } from "../logger.js";

interface ManagedState {
  environmentId?: string;
  agents: Record<string, { id: string; version?: string }>;
}

const statePath = () => path.join(config.paths.dataDir, "managed-agents.json");
const configDir = () => path.resolve("agent-config", "managed-agents");

async function loadState(): Promise<ManagedState> {
  await fs.mkdir(config.paths.dataDir, { recursive: true });
  try {
    return JSON.parse(await fs.readFile(statePath(), "utf8")) as ManagedState;
  } catch {
    return { agents: {} };
  }
}

async function saveState(state: ManagedState): Promise<void> {
  await fs.writeFile(statePath(), JSON.stringify(state, null, 2), "utf8");
}

export async function setupManagedAgents(): Promise<ManagedState> {
  const client = getAnthropicClient();
  const state = await loadState();
  const environmentYaml = YAML.parse(await fs.readFile(path.join(configDir(), "environment.yaml"), "utf8"));

  if (!state.environmentId) {
    const environment = await (client.beta as any).environments.create(environmentYaml);
    state.environmentId = environment.id;
    logger.info(`Created environment ${environment.id}`);
  }

  for (const file of ["global-monitor.agent.yaml", "research-agent.agent.yaml"]) {
    const body = YAML.parse(await fs.readFile(path.join(configDir(), file), "utf8"));
    const key = file.replace(".agent.yaml", "");
    if (!state.agents[key]) {
      const agent = await (client.beta as any).agents.create(body);
      state.agents[key] = { id: agent.id, version: String(agent.version ?? "") };
      logger.info(`Created managed agent ${key}: ${agent.id}`);
    }
  }

  await saveState(state);
  return state;
}

export async function runManagedAgent(agentKey: string, message: string): Promise<void> {
  const client = getAnthropicClient();
  const state = await loadState();
  const agent = state.agents[agentKey];
  if (!agent || !state.environmentId) {
    throw new Error(`Managed agent ${agentKey} or environment is missing. Run: agnet managed setup`);
  }

  const session = await (client.beta as any).sessions.create({
    agent: agent.version ? { type: "agent", id: agent.id, version: agent.version } : agent.id,
    environment_id: state.environmentId,
    title: `Agnet ${agentKey}`,
    vault_ids: config.managedAgents.vaultIds,
  });

  console.log(`Session: ${session.id}`);
  console.log(`Watch in Console: https://platform.claude.com/workspaces/default/sessions/${session.id}`);

  const stream = await (client.beta as any).sessions.events.stream(session.id);
  await (client.beta as any).sessions.events.send(session.id, {
    events: [{ type: "user.message", content: [{ type: "text", text: message }] }],
  });

  for await (const event of stream) {
    if (event.type === "agent.message") {
      for (const block of event.content ?? []) {
        if (block.type === "text") process.stdout.write(block.text);
      }
    } else if (event.type === "agent.custom_tool_use") {
      logger.warn(`Custom tool requested but no handler is registered: ${event.name}`);
      await (client.beta as any).sessions.events.send(session.id, {
        events: [{
          type: "user.custom_tool_result",
          custom_tool_use_id: event.id,
          content: [{ type: "text", text: `No local handler registered for ${event.name}.` }],
          is_error: true,
        }],
      });
    } else if (event.type === "session.status_idle") {
      if (event.stop_reason?.type === "requires_action") continue;
      break;
    } else if (event.type === "session.status_terminated") {
      break;
    } else if (event.type === "session.error") {
      logger.error("Managed Agent session error", event);
      break;
    }
  }
  process.stdout.write("\n");
}
