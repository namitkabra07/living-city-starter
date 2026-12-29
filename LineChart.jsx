import { useEffect, useRef, useState } from "react";
import { formatTime } from "../utils.js";

const HEIGHT = 180;
const PAD = { top: 8, right: 8, bottom: 20, left: 28 };

// A small SVG line chart with a fixed 0–100 scale. No chart library needed.
export default function LineChart({ data, series }) {
  const box = useRef(null);
  const [width, setWidth] = useState(300);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const first = data[0]?.timestamp ?? 0;
  const last = data.at(-1)?.timestamp ?? 0;
  const x = (t) => PAD.left + ((t - first) / (last - first || 1)) * (width - PAD.left - PAD.right);
  const y = (v) => PAD.top + (1 - v / 100) * (HEIGHT - PAD.top - PAD.bottom);
  const point = data[hover];

  function onMove(e) {
    const mouse = e.clientX - e.currentTarget.getBoundingClientRect().left;
    let best = 0;
    data.forEach((d, i) => {
      if (Math.abs(x(d.timestamp) - mouse) < Math.abs(x(data[best].timestamp) - mouse)) best = i;
    });
    setHover(best);
  }

  return (
    <div ref={box} className="chart">
      <svg
        width="100%"
        height={HEIGHT}
        role="img"
        aria-label={`Line chart of ${series.map((s) => s.key).join(", ")}`}
        onPointerMove={data.length ? onMove : undefined}
        onPointerLeave={() => setHover(null)}
      >
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line className="grid" x1={PAD.left} x2={width - PAD.right} y1={y(v)} y2={y(v)} />
            <text x={PAD.left - 6} y={y(v) + 4} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        {series.map((s) => (
          <polyline
            key={s.key}
            fill="none"
            stroke={s.color}
            strokeWidth="2"
            points={data.map((d) => `${x(d.timestamp)},${y(d[s.key])}`).join(" ")}
          />
        ))}
        {point && (
          <line
            className="cursor"
            x1={x(point.timestamp)}
            x2={x(point.timestamp)}
            y1={PAD.top}
            y2={y(0)}
          />
        )}
        {data.length > 1 && (
          <>
            <text x={PAD.left} y={HEIGHT - 4}>
              {formatTime(first)}
            </text>
            <text x={width - PAD.right} y={HEIGHT - 4} textAnchor="end">
              {formatTime(last)}
            </text>
          </>
        )}
      </svg>
      <p className="legend">
        {series.map((s) => (
          <span key={s.key}>
            <i style={{ background: s.color }} />
            {s.label ?? s.key}: <b>{(point ?? data.at(-1))?.[s.key] ?? "–"}</b>
          </span>
        ))}
        <span>{point ? formatTime(point.timestamp) : "latest"}</span>
      </p>
    </div>
  );
}
