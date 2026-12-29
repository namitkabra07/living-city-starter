import { formatTime } from "../utils.js";

const ICONS = { ACTION: "🔧", EVENT: "⚠️", RESOLVED: "✅" };

export default function LogList({ events }) {
  if (!events.length) return <p className="empty">Nothing has happened yet.</p>;
  return (
    <ul className="log">
      {events.map((e) => (
        <li key={e.timestamp} className={e.type}>
          <time dateTime={new Date(e.timestamp).toISOString()}>{formatTime(e.timestamp)}</time>
          <span>
            {ICONS[e.type]} {e.message}
          </span>
          <b>{e.type}</b>
        </li>
      ))}
    </ul>
  );
}
