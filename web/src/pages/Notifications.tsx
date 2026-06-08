import { useEffect, useState } from "react";
import { api, type NotificationItem } from "../api.js";

export function Notifications() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadOnly, setUnreadOnly] = useState(false);

  async function refresh() {
    setItems((await api.listNotifications(unreadOnly)).notifications);
  }

  useEffect(() => { void refresh(); }, [unreadOnly]);

  async function markRead(id: string) {
    await api.markNotificationRead(id);
    await refresh();
  }

  async function readAll() {
    await api.markAllNotificationsRead();
    await refresh();
  }

  return (
    <div className="page">
      <h2>Notifications</h2>
      <p><label><input type="checkbox" checked={unreadOnly} onChange={(event) => setUnreadOnly(event.target.checked)} /> Unread only</label> <button className="secondary" onClick={() => void readAll()}>Mark all read</button></p>
      <div className="list">
        {items.map((item) => (
          <div className="card" key={item.id}>
            <h3>{item.title} <span className={`badge ${item.severity}`}>{item.severity}</span> <span className={`badge ${item.followLevel}`}>{item.followLevel}</span></h3>
            <p>{item.summary}</p>
            <p><b>Why:</b> {item.whyItMatters}</p>
            <p>Email: {item.emailStatus} · Channels: {item.channels.join(", ")} · Confidence: {item.confidence}</p>
            {!item.readAt && <button className="secondary" onClick={() => void markRead(item.id)}>Mark read</button>}
          </div>
        ))}
      </div>
    </div>
  );
}
