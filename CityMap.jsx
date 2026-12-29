import { EVENT_NAMES, level } from "../utils.js";

// Where each district sits, and its buildings as [x, width, height].
const LAYOUT = {
  residential: { x: 0, y: 0, color: "#38507a", buildings: [[30, 56, 60], [106, 56, 80], [182, 56, 55], [258, 56, 70]] },
  commercial: { x: 410, y: 0, color: "#4b4680", buildings: [[30, 50, 100], [96, 60, 125], [172, 46, 90], [234, 56, 115], [306, 46, 75]] },
  industrial: { x: 0, y: 250, color: "#6b4f45", buildings: [[30, 100, 60], [150, 90, 48], [262, 90, 68]] },
  green: { x: 410, y: 250, color: "#35604a", buildings: [[40, 56, 42]] },
};
const CARS = { low: 2, medium: 4, high: 7 };
const SECONDS = { low: 6, medium: 9, high: 14 };

function Building({ x, width, height, color, lit }) {
  const windows = [];
  for (let wx = x + 8; wx + 10 <= x + width - 6; wx += 18)
    for (let wy = 180 - height + 9; wy < 166; wy += 20) windows.push([wx, wy]);
  return (
    <>
      <rect x={x} y={180 - height} width={width} height={height} rx="3" fill={color} />
      {windows.map(([wx, wy]) => (
        <rect key={`${wx}-${wy}`} className={lit ? "window lit" : "window"} x={wx} y={wy} width="10" height="11" />
      ))}
    </>
  );
}

function District({ district, flash, onSelect }) {
  const { id, name, traffic, pollution, powerOn, activeEvent } = district;
  const { x, y, color, buildings } = LAYOUT[id];
  const jam = activeEvent?.type === "TRAFFIC_JAM";
  const count = jam ? 10 : CARS[level(traffic)];
  const seconds = jam ? 40 : SECONDS[level(traffic)];
  const status = activeEvent ? `⚠ ${EVENT_NAMES[activeEvent.type]}` : powerOn ? "" : "Power off";
  const classes = ["zone", !powerOn && "off", activeEvent && "event", flash && "flash"];

  return (
    <g
      className={classes.filter(Boolean).join(" ")}
      transform={`translate(${x},${y})`}
      role="button"
      tabIndex={0}
      aria-label={`${name} ${status}. Open details`}
      onClick={() => onSelect(id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(id);
        }
      }}
    >
      <svg width="390" height="230" viewBox="0 0 390 230">
        <rect className="ground" width="390" height="230" />
        <g className="scenery">
          {buildings.map(([bx, width, height]) => (
            <Building key={bx} x={bx} width={width} height={height} color={color} lit={powerOn} />
          ))}
          {id === "industrial" &&
            [60, 290].map((cx) => (
              <g key={cx}>
                <rect x={cx} y="72" width="18" height="48" fill="#8a6a5c" />
                {[0, 1, 2].map((i) => (
                  <circle key={i} className="smoke" cx={cx + 9} cy="68" r="11" style={{ animationDelay: `${-i}s`, opacity: pollution / 100 }} />
                ))}
              </g>
            ))}
          {id === "green" &&
            [135, 185, 235, 285, 335].map((tx, i) => (
              <g key={tx}>
                <rect x={tx - 3} y="145" width="6" height="35" fill="#7c5a3a" />
                <circle cx={tx} cy={i % 2 ? 128 : 140} r="24" fill="#4ade80" />
              </g>
            ))}
        </g>
        <rect className="smog" width="390" height="180" style={{ opacity: pollution / 300 }} />
        <rect y="180" width="390" height="50" fill="#1f2430" />
        <line x1="0" x2="390" y1="205" y2="205" stroke="#8b93a7" strokeDasharray="14 12" />
        {Array.from({ length: count }, (_, i) => (
          <g key={i} className="car" style={{ animationDuration: `${seconds}s`, animationDelay: `${(-i * seconds) / count}s` }}>
            <rect x="-30" y={i % 2 ? 210 : 188} width="26" height="12" rx="4" fill={jam ? "#f87171" : "#e2e8f0"} />
          </g>
        ))}
        <text className="zone-name" x="12" y="30">{name}</text>
        <text className="zone-status" x="12" y="58">{status}</text>
      </svg>
      <rect className="outline" width="390" height="230" rx="10" />
    </g>
  );
}

export default function CityMap({ districts, flash, onSelect }) {
  return (
    <svg className="map" viewBox="-4 -4 808 488" aria-label="City map">
      {districts.map((d) => (
        <District key={d.id} district={d} flash={flash?.id === d.id} onSelect={onSelect} />
      ))}
    </svg>
  );
}
