export interface Monitor {
  id: string;
  type: "person" | "event" | "topic" | "keyword";
  query: string;
  followLevel: "ordinary" | "special";
  email?: string;
  intervalMinutes?: number;
  importanceThreshold: number;
  inAppThreshold: number;
  emailThreshold: number;
  createdAt: string;
  lastRunAt?: string;
}

export interface NotificationItem {
  id: string;
  monitorId: string;
  eventId: string;
  title: string;
  summary: string;
  whyItMatters: string;
  confidence: number;
  sources: string[];
  severity: "info" | "important" | "urgent";
  followLevel: "ordinary" | "special";
  channels: Array<"in_app" | "email">;
  emailStatus: string;
  readAt?: string;
  createdAt: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(body.error || response.statusText);
  }
  return response.json() as Promise<T>;
}

export const api = {
  health: () => request<{ ok: boolean; anthropicConfigured: boolean; smtpConfigured: boolean; knowledgeDir: string; dataDir: string }>("/health"),
  chat: (message: string, mode: "chat" | "react" | "plan") => request<{ result: string }>(`/${mode}`, { method: "POST", body: JSON.stringify({ message }) }),
  listMonitors: () => request<{ monitors: Monitor[] }>("/monitors"),
  createMonitor: (monitor: Partial<Monitor> & Pick<Monitor, "type" | "query">) => request<{ monitor: Monitor }>("/monitors", { method: "POST", body: JSON.stringify(monitor) }),
  runMonitor: (id: string) => request<{ monitor: Monitor; events: unknown[]; notifications: NotificationItem[]; digestPath: string }>(`/monitors/${id}/run`, { method: "POST" }),
  listNotifications: (unread = false) => request<{ notifications: NotificationItem[] }>(`/notifications${unread ? "?unread=true" : ""}`),
  markNotificationRead: (id: string) => request<{ notification: NotificationItem }>(`/notifications/${id}/read`, { method: "PATCH" }),
  markAllNotificationsRead: () => request<{ updated: number }>("/notifications/read-all", { method: "PATCH" }),
  memoryFiles: () => request<{ files: Array<{ file: string; content: string }> }>("/memory/files"),
  forgetMemory: (query: string) => request<{ removed: number }>("/memory/forget", { method: "POST", body: JSON.stringify({ query }) }),
  mcpTools: () => request<{ tools: Array<{ server: string; name: string; description: string }> }>("/mcp/tools"),
  skills: () => request<{ skills: Array<{ name: string; content?: string; description?: string }> }>("/skills"),
  managedStatus: () => request<{ state: unknown }>("/managed/status"),
};
