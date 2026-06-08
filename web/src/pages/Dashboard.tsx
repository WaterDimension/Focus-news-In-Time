import { useEffect, useState } from "react";
import { api, type Monitor, type NotificationItem } from "../api.js";

export function Dashboard() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [health, setHealth] = useState<unknown>();

  useEffect(() => {
    void Promise.all([api.listMonitors(), api.listNotifications(true), api.health()]).then(([m, n, h]) => {
      setMonitors(m.monitors);
      setNotifications(n.notifications);
      setHealth(h);
    });
  }, []);

  return (
    <div className="page">
      <h2>Dashboard</h2>
      <div className="grid">
        <div className="card"><h3>Active monitors</h3><strong>{monitors.length}</strong></div>
        <div className="card"><h3>Unread notifications</h3><strong>{notifications.length}</strong></div>
        <div className="card"><h3>Runtime</h3><pre>{JSON.stringify(health, null, 2)}</pre></div>
      </div>
      <h3>Recent unread</h3>
      <div className="list">
        {notifications.slice(0, 5).map((item) => <div className="card" key={item.id}><b>{item.title}</b><p>{item.summary}</p></div>)}
      </div>
    </div>
  );
}
