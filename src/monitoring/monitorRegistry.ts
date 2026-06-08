import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";

export type MonitorType = "person" | "event" | "topic" | "keyword";
export type FollowLevel = "ordinary" | "special";

export interface Monitor {
  id: string;
  type: MonitorType;
  query: string;
  followLevel: FollowLevel;
  email?: string;
  intervalMinutes?: number;
  importanceThreshold: number;
  inAppThreshold: number;
  emailThreshold: number;
  createdAt: string;
  lastRunAt?: string;
}

interface MonitorState {
  monitors: Monitor[];
}

const dataDir = () => path.resolve(process.env.AGNET_DATA_DIR || config.paths.dataDir);
const knowledgeDir = () => path.resolve(process.env.AGNET_KNOWLEDGE_DIR || config.paths.knowledgeDir);
const monitorsPath = () => path.join(dataDir(), "monitors.json");

function hydrateMonitor(raw: Partial<Monitor> & Pick<Monitor, "id" | "type" | "query" | "createdAt">): Monitor {
  const importanceThreshold = raw.importanceThreshold ?? 0.75;
  return {
    id: raw.id,
    type: raw.type,
    query: raw.query,
    followLevel: raw.followLevel ?? "ordinary",
    email: raw.email,
    intervalMinutes: raw.intervalMinutes,
    importanceThreshold,
    inAppThreshold: raw.inAppThreshold ?? 0.35,
    emailThreshold: raw.emailThreshold ?? importanceThreshold,
    createdAt: raw.createdAt,
    lastRunAt: raw.lastRunAt,
  };
}

async function loadState(): Promise<MonitorState> {
  await fs.mkdir(dataDir(), { recursive: true });
  try {
    const parsed = JSON.parse(await fs.readFile(monitorsPath(), "utf8")) as MonitorState;
    return { monitors: parsed.monitors.map(hydrateMonitor) };
  } catch {
    return { monitors: [] };
  }
}

async function saveState(state: MonitorState): Promise<void> {
  await fs.writeFile(monitorsPath(), JSON.stringify(state, null, 2), "utf8");
}

export async function createMonitor(input: {
  type: MonitorType;
  query: string;
  followLevel?: FollowLevel;
  email?: string;
  intervalMinutes?: number;
  importanceThreshold?: number;
  inAppThreshold?: number;
  emailThreshold?: number;
}): Promise<Monitor> {
  const state = await loadState();
  const id = `${input.type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const importanceThreshold = input.importanceThreshold ?? 0.75;
  const monitor: Monitor = {
    id,
    type: input.type,
    query: input.query,
    followLevel: input.followLevel ?? "ordinary",
    email: input.email,
    intervalMinutes: input.intervalMinutes,
    importanceThreshold,
    inAppThreshold: input.inAppThreshold ?? 0.35,
    emailThreshold: input.emailThreshold ?? importanceThreshold,
    createdAt: new Date().toISOString(),
  };
  state.monitors.push(monitor);
  await saveState(state);
  await fs.mkdir(path.join(knowledgeDir(), "monitors", monitor.id), { recursive: true });
  await fs.writeFile(
    path.join(knowledgeDir(), "monitors", monitor.id, "monitor.md"),
    `# ${monitor.query}\n\nType: ${monitor.type}\nFollow level: ${monitor.followLevel}\nCreated: ${monitor.createdAt}\n\n`,
    "utf8",
  );
  return monitor;
}

export async function listMonitors(): Promise<Monitor[]> {
  return (await loadState()).monitors;
}

export async function getMonitor(id: string): Promise<Monitor | undefined> {
  return (await listMonitors()).find((monitor) => monitor.id === id);
}

export async function updateMonitor(monitor: Monitor): Promise<void> {
  const state = await loadState();
  state.monitors = state.monitors.map((item) => (item.id === monitor.id ? monitor : item));
  await saveState(state);
}
