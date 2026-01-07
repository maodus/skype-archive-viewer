import { useCallback, useState } from "react";
import type { Conversation, SqlJsDatabase } from "./types";
import { openDatabaseFromFile, querySingle } from "./lib/db";
import Sidebar from "./components/Sidebar";
import ChatView from "./components/ChatView";

type LoadState = "idle" | "loading" | "ready" | "error";

export default function App() {
  const [db, setDb] = useState<SqlJsDatabase | null>(null);
  const [me, setMe] = useState<string | null>(null);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);

  const [state, setState] = useState<LoadState>("idle");
  const [error, setError] = useState<string | null>(null);

  const handleUpload = useCallback(async (file: File | null) => {
    if (!file) return;

    // Basic validation
    if (!file.name.toLowerCase().endsWith(".db") && file.type) {
      setError("Please select a .db file (Skype 'main.db').");
      setState("error");
      return;
    }

    setState("loading");
    setError(null);

    try {
      const opened = await openDatabaseFromFile(file);

      const skypename = querySingle<string>(
        opened,
        `SELECT skypename FROM Accounts LIMIT 1`,
        [],
        (row) => (row[0] as string | null) ?? ""
      );

      setDb(opened);
      setMe(skypename || null);
      setActiveConv(null);
      setState("ready");
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : "Failed to open database.";
      setError(
        `Couldn't load this DB. Make sure it's a valid Skype "main.db".\n\nDetails: ${msg}`
      );
      setState("error");
    }
  }, []);

  if (!db || state !== "ready") {
    return (
      <div className="upload">
        <div className="uploadCard">
          <h1>Skype Archive Viewer</h1>
          <p className="muted">
            Load a local Skype <code>main.db</code> and browse conversations in your browser.
            Nothing is uploaded anywhere.
          </p>

          <label className="fileRow">
            <span className="fileLabel">Database</span>
            <input
              type="file"
              accept=".db"
              onChange={(e) => handleUpload(e.target.files?.[0] ?? null)}
              disabled={state === "loading"}
            />
          </label>

          {state === "loading" && <p className="muted">Loading…</p>}
          {error && (
            <pre className="errorBox">{error}</pre>
          )}

          <div className="hint">
            <strong>Tip:</strong> Your DB file is typically called <code>main.db</code>.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <Sidebar db={db} active={activeConv} onSelect={setActiveConv} />
      {activeConv ? (
        <ChatView db={db} convo={activeConv} me={me} />
      ) : (
        <div className="empty">Select a conversation</div>
      )}
    </div>
  );
}
