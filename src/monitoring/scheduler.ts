import { logger } from "../logger.js";
import { collectSources } from "./sourceCollectors.js";
import { normalizeCandidates } from "./eventDetector.js";
import { scoreEvent, type ScoredEvent } from "./hotEventScorer.js";
import { getMonitor, listMonitors, updateMonitor, type Monitor } from "./monitorRegistry.js";
import { writeMonitorDigest } from "./digestGenerator.js";
import { routeMonitorEventNotification, type InAppNotification } from "../notifications/notificationRouter.js";

export interface MonitorRunResult {
  monitor: Monitor;
  events: ScoredEvent[];
  digestPath: string;
  notifications: InAppNotification[];
}

export async function runMonitor(id: string): Promise<MonitorRunResult> {
  const monitor = await getMonitor(id);
  if (!monitor) throw new Error(`Monitor not found: ${id}`);
  const sources = await collectSources(monitor);
  const candidates = normalizeCandidates(sources);
  const events: ScoredEvent[] = [];
  for (const candidate of candidates) {
    events.push(await scoreEvent(monitor, candidate));
  }
  const digestPath = await writeMonitorDigest(monitor, events);
  const notifications: InAppNotification[] = [];
  for (const event of events) {
    const notification = await routeMonitorEventNotification(monitor, event);
    if (notification) notifications.push(notification);
  }
  monitor.lastRunAt = new Date().toISOString();
  await updateMonitor(monitor);
  return { monitor, events, digestPath, notifications };
}

export async function runDueMonitorsOnce(): Promise<MonitorRunResult[]> {
  const monitors = await listMonitors();
  const now = Date.now();
  const due = monitors.filter((monitor) => {
    if (!monitor.intervalMinutes) return false;
    if (!monitor.lastRunAt) return true;
    return now - Date.parse(monitor.lastRunAt) >= monitor.intervalMinutes * 60_000;
  });
  const results: MonitorRunResult[] = [];
  for (const monitor of due) {
    logger.info(`Running monitor ${monitor.id} (${monitor.query})`);
    results.push(await runMonitor(monitor.id));
  }
  return results;
}

export function startMonitorDaemon(intervalMs = 60_000): NodeJS.Timeout {
  logger.info(`Starting monitor daemon with ${intervalMs}ms tick`);
  void runDueMonitorsOnce().catch((error) => logger.error("Monitor tick failed", error));
  return setInterval(() => {
    void runDueMonitorsOnce().catch((error) => logger.error("Monitor tick failed", error));
  }, intervalMs);
}
