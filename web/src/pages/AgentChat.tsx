import { FormEvent, useState } from "react";
import { api } from "../api.js";

export function AgentChat() {
  const [mode, setMode] = useState<"chat" | "react" | "plan">("chat");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message = String(form.get("message") || "");
    setLoading(true);
    setError("");
    setResult("");
    try {
      const response = await api.chat(message, mode);
      setResult(response.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <h2>Agent</h2>
      <form className="form card" onSubmit={submit}>
        <label>Mode
          <select value={mode} onChange={(event) => setMode(event.target.value as typeof mode)}>
            <option value="chat">Chat + memory</option>
            <option value="react">ReAct tools</option>
            <option value="plan">Plan and Execute</option>
          </select>
        </label>
        <label>Message<textarea name="message" placeholder="例如：关注孙宇晨最近有什么重要动态，给出来源" required /></label>
        <button className="primary" disabled={loading}>{loading ? "Running..." : "Run"}</button>
      </form>
      {error && <p className="error">{error}</p>}
      {result && <pre>{result}</pre>}
    </div>
  );
}
