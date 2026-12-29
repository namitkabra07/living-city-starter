import { useEffect, useRef } from "react";
import Actions from "./Actions.jsx";
import EventBadge from "./EventBadge.jsx";
import LineChart from "./LineChart.jsx";
import LogList from "./LogList.jsx";
import Metrics from "./Metrics.jsx";

const SERIES = [
  { key: "traffic", color: "#60a5fa" },
  { key: "power", color: "#c084fc" },
  { key: "pollution", color: "#fb923c" },
];

export default function DetailPanel({ district, trend, events, now, onClose, ...actionProps }) {
  const closeButton = useRef(null);

  useEffect(() => {
    closeButton.current.focus();
  }, [district.id]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={district.name}>
        <div className="card-head">
          <h2>{district.name}</h2>
          <button ref={closeButton} onClick={onClose} aria-label="Close details">
            ✕
          </button>
        </div>
        <p>{district.powerOn ? "💡 Power is on" : "🌑 Power is off"}</p>
        {district.activeEvent && <EventBadge event={district.activeEvent} now={now} />}
        <Metrics district={district} />
        <Actions district={district} {...actionProps} />

        <h3>Trend since you opened the dashboard</h3>
        <LineChart data={trend} series={SERIES} />

        <h3>District log</h3>
        <LogList events={events.slice(0, 10)} />
      </aside>
    </div>
  );
}
