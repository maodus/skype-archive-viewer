import { useEffect, useMemo, useState } from "react";
import type { Conversation, Message, Participant, SqlJsDatabase, SqlValue } from "../types";
import { stripXmlToText, formatTimestamp } from "../lib/text";

type Props = {
  db: SqlJsDatabase;
  convo: Conversation;
  me: string | null;
};

export default function ChatView({ db, convo, me }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);

  useEffect(() => {
    // Participants
    {
      const res =
        db.exec(
          `
          SELECT identity
          FROM Participants
          WHERE convo_id = ?
          `,
          [convo.id]
        )[0]?.values ?? [];

      setParticipants(res.map((v) => String(v[0] ?? "")).filter(Boolean));
    }

    // Messages
    {
      const res =
        db.exec(
          `
          SELECT
            COALESCE(timestamp__ms, timestamp * 1000) AS ts,
            from_dispname,
            author,
            body_xml
          FROM Messages
          WHERE convo_id = ?
            AND type IN (50, 61)
          ORDER BY ts ASC, id ASC
          `,
          [convo.id]
        )[0]?.values ?? [];

      const mapped: Message[] = res.map((row) => {
        const [ts, name, author, body] = row as SqlValue[];

        const tsNum =
          typeof ts === "number" ? ts : Number(ts ?? 0);

        const authorStr = author != null ? String(author) : null;
        const nameStr = name != null ? String(name) : null;

        return {
          ts: tsNum,
          author: authorStr,
          name: nameStr,
          text: stripXmlToText(body != null ? String(body) : ""),
          mine: me != null && authorStr === me,
        };
      });

      setMessages(mapped);
    }
  }, [db, convo.id, me]);

  const subtitle = useMemo(() => participants.join(", "), [participants]);

  return (
    <section className="chat">
      <header className="header">
        <div className="title">{convo.name}</div>
        <div className="participants">{subtitle}</div>
      </header>

      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={`message ${m.mine ? "mine" : "theirs"}`}>
            <div className="metaRow">
              <div className="sender">
                {m.mine ? "You" : (m.name || m.author || "Unknown")}
              </div>
              <div className="timestamp">{formatTimestamp(m.ts)}</div>
            </div>
            <div className="bubble">{m.text}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
