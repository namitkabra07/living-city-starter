export const level = (value) => (value < 40 ? "low" : value < 70 ? "medium" : "high");

// Happiness is the one number where higher is better, so its colour is reversed.
export const mood = (value) => (value < 40 ? "high" : value < 70 ? "medium" : "low");

export const EVENT_NAMES = { TRAFFIC_JAM: "Traffic jam", POWER_OUTAGE: "Power outage" };

export function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  if (h) return `${h}h ${pad(m)}m`;
  return m ? `${m}m ${pad(s)}s` : `${s}s`;
}

export const formatTime = (timestamp) => new Date(timestamp).toLocaleTimeString();

// Newest first, without duplicates (the server's timestamps are unique).
export function mergeEvents(current, incoming, max = 100) {
  const byTime = new Map([...current, ...incoming].map((e) => [e.timestamp, e]));
  return [...byTime.values()].sort((a, b) => b.timestamp - a.timestamp).slice(0, max);
}

export function visibleDistricts(districts, filter, sort) {
  const list = districts.filter(
    (d) =>
      filter === "all" ||
      (filter === "events" && d.activeEvent) ||
      (filter === "off" && !d.powerOn)
  );
  return sort === "default" ? list : list.sort((a, b) => b[sort] - a[sort]);
}
