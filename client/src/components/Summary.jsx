import { level, mood } from "../utils.js";

export default function Summary({ summary }) {
  const tiles = [
    ["Happiness", summary.happiness, mood(summary.happiness)],
    ["Avg traffic", summary.avgTraffic, level(summary.avgTraffic)],
    ["Avg power", summary.avgPower, level(summary.avgPower)],
    ["Avg pollution", summary.avgPollution, level(summary.avgPollution)],
  ];
  return (
    <section className="summary" aria-label="City summary">
      {tiles.map(([label, value, tone]) => (
        <div key={label} className={`tile ${tone}`}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </section>
  );
}
