import { useState } from "react";
import { AgentChat } from "./pages/AgentChat.js";
import { Dashboard } from "./pages/Dashboard.js";
import { ManagedAgents } from "./pages/ManagedAgents.js";
import { McpAndSkills } from "./pages/McpAndSkills.js";
import { Memory } from "./pages/Memory.js";
import { Monitors } from "./pages/Monitors.js";
import { Notifications } from "./pages/Notifications.js";

type Page = "dashboard" | "monitors" | "notifications" | "memory" | "chat" | "managed" | "mcp";

const pages: Array<{ id: Page; label: string }> = [
  { id: "dashboard", label: "Dashboard" },
  { id: "monitors", label: "Monitors" },
  { id: "notifications", label: "Notifications" },
  { id: "memory", label: "Memory" },
  { id: "chat", label: "Agent" },
  { id: "managed", label: "Managed Agents" },
  { id: "mcp", label: "MCP & Skills" },
];

export function App() {
  const [page, setPage] = useState<Page>("dashboard");
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <h1>Agnet</h1>
        <p>Claude-powered monitoring agent</p>
        <nav>
          {pages.map((item) => (
            <button key={item.id} className={page === item.id ? "active" : ""} onClick={() => setPage(item.id)}>
              {item.label}
            </button>
          ))}
        </nav>
      </aside>
      <section className="content">
        {page === "dashboard" && <Dashboard />}
        {page === "monitors" && <Monitors />}
        {page === "notifications" && <Notifications />}
        {page === "memory" && <Memory />}
        {page === "chat" && <AgentChat />}
        {page === "managed" && <ManagedAgents />}
        {page === "mcp" && <McpAndSkills />}
      </section>
    </main>
  );
}
