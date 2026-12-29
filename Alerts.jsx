import { EVENT_NAMES, formatDuration } from "../utils.js";

export default function Alerts({ districts, now, onSelect }) {
  const active = districts.filter((d) => d.activeEvent);
  if (!active.length) return null;
  return (
    <section className="alerts" aria-label="Active events">
      {active.map(({ id, name, activeEvent }) => (
        <button key={activeEvent.id} className="alert" onClick={() => onSelect(id)}>
          ⚠️ <strong>{EVENT_NAMES[activeEvent.type]}</strong> in {name}
          <span>active for {formatDuration(now - activeEvent.startedAt)}</span>
        </button>
      ))}
    </section>
  );
}
