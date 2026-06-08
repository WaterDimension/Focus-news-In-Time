import { useEffect, useState } from "react";
import { api } from "../api.js";

export function ManagedAgents() {
  const [state, setState] = useState<unknown>();
  const [error, setError] = useState("");

  async function refresh() {
    setState((await api.managedStatus()).state);
  }

  useEffect(() => { void refresh(); }, []);

  return (
    <div className="page">
      <h2>Managed Agents</h2>
      <div className="card">
        <p>Managed Agents use persistent agent/environment IDs. Run setup once, then create sessions for each task.</p>
        <button className="secondary" onClick={() => void refresh()}>Refresh status</button>
      </div>
      {error && <p className="error">{error}</p>}
      <pre>{JSON.stringify(state, null, 2)}</pre>
      <p className="card">For live session streaming, use CLI for now: <code>npm run dev -- managed run --agent global-monitor "..."</code></p>
    </div>
  );
}
