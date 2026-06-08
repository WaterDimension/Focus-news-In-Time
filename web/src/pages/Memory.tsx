import { FormEvent, useEffect, useState } from "react";
import { api } from "../api.js";

interface MemoryFile { file: string; content: string }

export function Memory() {
  const [files, setFiles] = useState<MemoryFile[]>([]);
  const [message, setMessage] = useState("");

  async function refresh() {
    setFiles((await api.memoryFiles()).files);
  }

  useEffect(() => { void refresh(); }, []);

  async function forget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("query") || "");
    if (!confirm(`Forget memories matching: ${query}?`)) return;
    const result = await api.forgetMemory(query);
    setMessage(`Removed ${result.removed} memory block(s).`);
    await refresh();
  }

  return (
    <div className="page">
      <h2>Memory</h2>
      {message && <p className="success">{message}</p>}
      <form className="form card" onSubmit={forget}>
        <h3>Forget memory</h3>
        <label>Query<input name="query" required placeholder="软件工程学生" /></label>
        <button className="secondary">Forget matching blocks</button>
      </form>
      <div className="list">
        {files.map((file) => (
          <div className="card" key={file.file}>
            <h3>{file.file}</h3>
            <pre>{file.content}</pre>
          </div>
        ))}
      </div>
    </div>
  );
}
