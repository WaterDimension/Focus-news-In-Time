import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const sendEmail = vi.fn(async (_message?: unknown) => undefined);
let configured = false;

vi.mock("../../src/notifications/emailNotifier.js", () => ({
  sendEmail: (message: unknown) => sendEmail(message),
  isEmailConfigured: () => configured,
}));

import { listNotifications, markAllNotificationsRead, markNotificationRead, routeMonitorEventNotification } from "../../src/notifications/notificationRouter.js";
import type { Monitor } from "../../src/monitoring/monitorRegistry.js";
import type { ScoredEvent } from "../../src/monitoring/hotEventScorer.js";

function tempDataDir(): string {
  const dir = path.join(os.tmpdir(), `agnet-notifications-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  process.env.AGNET_DATA_DIR = dir;
  return dir;
}

function monitor(overrides: Partial<Monitor> = {}): Monitor {
  return {
    id: "monitor-1",
    type: "person",
    query: "Example Person",
    followLevel: "ordinary",
    importanceThreshold: 0.75,
    inAppThreshold: 0.35,
    emailThreshold: 0.75,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

function event(overrides: Partial<ScoredEvent> = {}): ScoredEvent {
  return {
    id: "event-1",
    fingerprint: "fp-1",
    title: "Important update",
    summary: "Something happened.",
    url: "https://example.com/update",
    isRelevant: true,
    eventType: "direct_statement",
    noveltyScore: 0.8,
    importanceScore: 0.9,
    urgencyScore: 0.7,
    confidence: 0.85,
    sourceQuality: 0.8,
    shouldPush: true,
    whyItMatters: "It crosses the threshold.",
    ...overrides,
  };
}

describe("notification router", () => {
  beforeEach(async () => {
    sendEmail.mockClear();
    configured = false;
    await fs.mkdir(tempDataDir(), { recursive: true });
  });

  it("ordinary follows create in-app notification and never send email", async () => {
    const notification = await routeMonitorEventNotification(monitor({ followLevel: "ordinary", email: "user@example.com" }), event());
    expect(notification?.channels).toEqual(["in_app"]);
    expect(notification?.emailStatus).toBe("not_applicable");
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("special follows create in-app notification and send email when configured", async () => {
    configured = true;
    const notification = await routeMonitorEventNotification(monitor({ followLevel: "special", email: "user@example.com" }), event());
    expect(notification?.channels).toEqual(["in_app", "email"]);
    expect(notification?.emailStatus).toBe("sent");
    expect(sendEmail).toHaveBeenCalledOnce();
  });

  it("special follows without recipient record no_recipient", async () => {
    configured = true;
    const notification = await routeMonitorEventNotification(monitor({ followLevel: "special" }), event());
    expect(notification?.emailStatus).toBe("no_recipient");
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("deduplicates notifications by monitor and event", async () => {
    const first = await routeMonitorEventNotification(monitor(), event());
    const second = await routeMonitorEventNotification(monitor(), event());
    expect(second?.id).toBe(first?.id);
    expect(await listNotifications()).toHaveLength(1);
  });

  it("marks one or all notifications as read", async () => {
    const notification = await routeMonitorEventNotification(monitor(), event());
    expect(notification).toBeDefined();
    await markNotificationRead(notification!.id);
    expect((await listNotifications({ unreadOnly: true }))).toHaveLength(0);
    await routeMonitorEventNotification(monitor(), event({ id: "event-2", fingerprint: "fp-2" }));
    expect((await listNotifications({ unreadOnly: true }))).toHaveLength(1);
    expect(await markAllNotificationsRead()).toBe(1);
    expect((await listNotifications({ unreadOnly: true }))).toHaveLength(0);
  });
});
