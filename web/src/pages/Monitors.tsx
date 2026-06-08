import { FormEvent, useEffect, useState } from "react";
import { api, type Monitor } from "../api.js";

export function Monitors() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [message, setMessage] = useState("");

  async function refresh() {
    setMonitors((await api.listMonitors()).monitors);
  }

  useEffect(() => { void refresh(); }, []);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const monitor = await api.createMonitor({
      type: form.get("type") as Monitor["type"],
      query: String(form.get("query")),
      followLevel: form.get("followLevel") as Monitor["followLevel"],
      email: String(form.get("email") || "") || undefined,
      intervalMinutes: Number(form.get("interval") || 0) || undefined,
      importanceThreshold: Number(form.get("threshold") || 0.75),
    });
    setMessage(`Created ${monitor.monitor.id}`);
    event.currentTarget.reset();
    await refresh();
  }

  async function run(id: string) {
    setMessage(`Running ${id}...`);
    const result = await api.runMonitor(id);
    setMessage(`Run complete: ${result.events.length} events, ${result.notifications.length} page notifications.`);
    await refresh();
  }

  return (
    <div className="page">
      <h2>Monitors</h2>
      {message && <p className="success">{message}</p>}
      <form className="form card" onSubmit={create}>
        <h3>Create follow</h3>
        <label>Type<select name="type" defaultValue="person"><option value="person">Person</option><option value="event">Event</option><option value="topic">Topic</option><option value="keyword">Keyword</option></select></label>
        <label>Query<input name="query" placeholder="孙宇晨 / 世界杯 / AI regulation" required /></label>
        <label>Follow level<select name="followLevel" defaultValue="ordinary"><option value="ordinary">Ordinary — page notification only</option><option value="special">Special — page + email for important events</option></select></label>
        <label>Email for special follows<input name="email" type="email" placeholder="you@example.com" /></label>
        <label>Interval minutes<input name="interval" type="number" placeholder="1440" /></label>
        <label>Importance threshold<input name="threshold" type="number" min="0" max="1" step="0.05" defaultValue="0.75" /></label>
        <button className="primary">Create monitor</button>
      </form>
      <h3>Configured follows</h3>
      <div className="list">
        {monitors.map((monitor) => (
          <div className="card" key={monitor.id}>
            <h3>{monitor.query} <span className={`badge ${monitor.followLevel}`}>{monitor.followLevel}</span></h3>
            <p>{monitor.type} · in-app ≥ {monitor.inAppThreshold} · email ≥ {monitor.emailThreshold}</p>
            <p>Last run: {monitor.lastRunAt || "never"}</p>
            <button className="secondary" onClick={() => void run(monitor.id)}>Run now</button>
          </div>
        ))}
      </div>
    </div>
  );
}
