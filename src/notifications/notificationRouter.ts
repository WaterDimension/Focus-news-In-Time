import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";
import { isEmailConfigured, sendEmail } from "./emailNotifier.js";
import type { FollowLevel, Monitor } from "../monitoring/monitorRegistry.js";
import type { ScoredEvent } from "../monitoring/hotEventScorer.js";

export type NotificationChannel = "in_app" | "email";
export type NotificationSeverity = "info" | "important" | "urgent";
export type EmailStatus = "not_applicable" | "sent" | "failed" | "no_recipient" | "smtp_not_configured";

export interface InAppNotification {
  id: string;
  monitorId: string;
  eventId: string;
  title: string;
  summary: string;
  whyItMatters: string;
  confidence: number;
  sources: string[];
  severity: NotificationSeverity;
  followLevel: FollowLevel;
  channels: NotificationChannel[];
  emailStatus: EmailStatus;
  emailError?: string;
  readAt?: string;
  createdAt: string;
}

interface NotificationState {
  notifications: InAppNotification[];
}

const dataDir = () => path.resolve(process.env.AGNET_DATA_DIR || config.paths.dataDir);
const statePath = () => path.join(dataDir(), "notifications.json");

async function loadState(): Promise<NotificationState> {
  await fs.mkdir(dataDir(), { recursive: true });
  try {
    const parsed = JSON.parse(await fs.readFile(statePath(), "utf8")) as Partial<NotificationState> & { sentIds?: string[] };
    return { notifications: parsed.notifications ?? [] };
  } catch {
    return { notifications: [] };
  }
}

async function saveState(state: NotificationState): Promise<void> {
  await fs.writeFile(statePath(), JSON.stringify(state, null, 2), "utf8");
}

function severityFor(event: ScoredEvent): NotificationSeverity {
  if (event.urgencyScore >= 0.75 || event.importanceScore >= 0.85) return "urgent";
  if (event.importanceScore >= 0.6 || event.confidence >= 0.75) return "important";
  return "info";
}

export async function listNotifications(options: { unreadOnly?: boolean } = {}): Promise<InAppNotification[]> {
  const state = await loadState();
  const sorted = [...state.notifications].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return options.unreadOnly ? sorted.filter((notification) => !notification.readAt) : sorted;
}

export async function markNotificationRead(id: string): Promise<InAppNotification | undefined> {
  const state = await loadState();
  const notification = state.notifications.find((item) => item.id === id);
  if (!notification) return undefined;
  notification.readAt = notification.readAt ?? new Date().toISOString();
  await saveState(state);
  return notification;
}

export async function markAllNotificationsRead(): Promise<number> {
  const state = await loadState();
  const now = new Date().toISOString();
  let count = 0;
  for (const notification of state.notifications) {
    if (!notification.readAt) {
      notification.readAt = now;
      count += 1;
    }
  }
  await saveState(state);
  return count;
}

export async function routeMonitorEventNotification(monitor: Monitor, event: ScoredEvent): Promise<InAppNotification | undefined> {
  if (!event.isRelevant || event.importanceScore < monitor.inAppThreshold) return undefined;
  const state = await loadState();
  const id = `${monitor.id}-${event.id}`;
  const existing = state.notifications.find((notification) => notification.id === id);
  if (existing) return existing;

  const notification: InAppNotification = {
    id,
    monitorId: monitor.id,
    eventId: event.id,
    title: event.title,
    summary: event.summary,
    whyItMatters: event.whyItMatters,
    confidence: event.confidence,
    sources: event.url ? [event.url] : [],
    severity: severityFor(event),
    followLevel: monitor.followLevel,
    channels: ["in_app"],
    emailStatus: "not_applicable",
    createdAt: new Date().toISOString(),
  };

  const shouldEmail = monitor.followLevel === "special" && event.shouldPush && event.importanceScore >= monitor.emailThreshold;
  if (shouldEmail) {
    if (!monitor.email) {
      notification.emailStatus = "no_recipient";
    } else if (!isEmailConfigured()) {
      notification.emailStatus = "smtp_not_configured";
    } else {
      try {
        await sendEmail({
          to: monitor.email,
          subject: `[Agnet] ${event.title}`,
          text: [
            event.summary,
            "",
            `Why it matters: ${event.whyItMatters}`,
            `Confidence: ${event.confidence}`,
            `Monitor: ${monitor.id}`,
            "",
            "Sources:",
            ...(event.url ? [`- ${event.url}`] : []),
          ].join("\n"),
        });
        notification.channels.push("email");
        notification.emailStatus = "sent";
      } catch (error) {
        notification.emailStatus = "failed";
        notification.emailError = error instanceof Error ? error.message : String(error);
      }
    }
  }

  state.notifications.push(notification);
  await saveState(state);
  return notification;
}

// Backward-compatible wrapper for older call sites. Prefer routeMonitorEventNotification().
export async function routeNotification(event: {
  id: string;
  monitorId: string;
  title: string;
  summary: string;
  whyItMatters: string;
  confidence: number;
  sources: string[];
  email?: string;
}): Promise<"sent" | "skipped" | "no_channel"> {
  const state = await loadState();
  if (state.notifications.some((notification) => notification.eventId === event.id && notification.monitorId === event.monitorId)) return "skipped";
  if (!event.email) return "no_channel";
  if (!isEmailConfigured()) return "no_channel";
  await sendEmail({ to: event.email, subject: `[Agnet] ${event.title}`, text: event.summary });
  state.notifications.push({
    id: `${event.monitorId}-${event.id}`,
    monitorId: event.monitorId,
    eventId: event.id,
    title: event.title,
    summary: event.summary,
    whyItMatters: event.whyItMatters,
    confidence: event.confidence,
    sources: event.sources,
    severity: "important",
    followLevel: "special",
    channels: ["in_app", "email"],
    emailStatus: "sent",
    createdAt: new Date().toISOString(),
  });
  await saveState(state);
  return "sent";
}
