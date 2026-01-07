import { useMemo, useState } from "react";
import type { Conversation, SqlJsDatabase, SqlValue } from "../types";

type Props = {
  db: SqlJsDatabase;
  active: Conversation | null;
  onSelect: (c: Conversation) => void;
};

type ConversationRow = {
  id: number;
  name: string;
  identity: string;
  participants: string; // comma-joined identities
};

function normalize(s: string): string {
  return s.trim().toLowerCase();
}

export default function Sidebar({ db, active, onSelect }: Props) {
  const [query, setQuery] = useState("");

  // Build a searchable index: convo + participants
  const rows = useMemo<ConversationRow[]>(() => {
    const res =
      db.exec(
        `
        SELECT
          c.id,
          COALESCE(NULLIF(TRIM(c.displayname), ''), c.identity, '') AS name,
          COALESCE(c.identity, '') AS identity,
          COALESCE(GROUP_CONCAT(p.identity, ', '), '') AS participants
        FROM Conversations c
        LEFT JOIN Participants p ON p.convo_id = c.id
        WHERE EXISTS (
          SELECT 1 FROM Messages m
          WHERE m.convo_id = c.id
            AND m.type IN (50, 61)
        )
        GROUP BY c.id
        ORDER BY c.last_activity_timestamp DESC
        `
      )[0]?.values ?? [];

    return res.map((r) => {
      const [id, name, identity, participants] = r as SqlValue[];
      return {
        id: typeof id === "number" ? id : Number(id ?? 0),
        name: String(name ?? ""),
        identity: String(identity ?? ""),
        participants: String(participants ?? ""),
      };
    });
  }, [db]);

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return rows;

    return rows.filter((r) => {
      // Search across: display name, identity, participants
      const haystack = normalize(`${r.name} ${r.identity} ${r.participants}`);
      return haystack.includes(q);
    });
  }, [rows, query]);

  return (
    <aside className="sidebar">
      <div className="sidebarHeader">
        <div className="sidebarTitle">Conversations</div>

        <input
          className="sidebarSearch"
          type="search"
          placeholder="Search by title or participant…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          spellCheck={false}
        />
      </div>

      <div className="sidebarList">
        {filtered.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`conversation ${active?.id === c.id ? "active" : ""}`}
            onClick={() => onSelect({ id: c.id, name: c.name || c.identity })}
            title={c.participants ? `Participants: ${c.participants}` : undefined}
          >
            <div className="title">{c.name || c.identity || "Unknown"}</div>
            {c.participants && (
              <div className="subtitle">{c.participants}</div>
            )}
          </button>
        ))}

        {filtered.length === 0 && (
          <div className="sidebarEmpty">No conversations match “{query}”.</div>
        )}
      </div>
    </aside>
  );
}
