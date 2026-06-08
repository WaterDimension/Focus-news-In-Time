import { useEffect, useState } from "react";
import { api } from "../api.js";

export function McpAndSkills() {
  const [tools, setTools] = useState<unknown[]>([]);
  const [skills, setSkills] = useState<unknown[]>([]);

  useEffect(() => {
    void Promise.all([api.mcpTools(), api.skills()]).then(([mcp, skillResult]) => {
      setTools(mcp.tools);
      setSkills(skillResult.skills);
    });
  }, []);

  return (
    <div className="page">
      <h2>MCP & Skills</h2>
      <div className="grid">
        <div className="card"><h3>MCP Tools</h3><pre>{JSON.stringify(tools, null, 2)}</pre></div>
        <div className="card"><h3>Local Skills</h3><pre>{JSON.stringify(skills, null, 2)}</pre></div>
      </div>
    </div>
  );
}
