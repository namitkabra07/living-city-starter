import { useState } from "react";
import LineChart from "./LineChart.jsx";

const METRICS = [
  { key: "happiness", label: "Happiness", color: "#4ade80" },
  { key: "avgPollution", label: "Pollution", color: "#fb923c" },
  { key: "avgTraffic", label: "Traffic", color: "#60a5fa" },
  { key: "avgPower", label: "Power", color: "#c084fc" },
];

export default function HistoryChart({ history }) {
  const [key, setKey] = useState("happiness");
  return (
    <section className="panel">
      <div className="card-head">
        <h2>City history</h2>
        <select aria-label="Chart metric" value={key} onChange={(e) => setKey(e.target.value)}>
          {METRICS.map((m) => (
            <option key={m.key} value={m.key}>
              {m.label}
            </option>
          ))}
        </select>
      </div>
      <LineChart data={history} series={METRICS.filter((m) => m.key === key)} />
    </section>
  );
}
