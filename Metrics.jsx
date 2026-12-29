import { level } from "../utils.js";

export default function Metrics({ district }) {
  return (
    <dl className="metrics">
      {["traffic", "power", "pollution"].map((key) => (
        <div key={key} className={level(district[key])}>
          <dt>{key}</dt>
          <dd>
            {district[key]} <small>{level(district[key])}</small>
          </dd>
          <div className="bar" aria-hidden="true">
            <i style={{ width: `${district[key]}%` }} />
          </div>
        </div>
      ))}
    </dl>
  );
}
