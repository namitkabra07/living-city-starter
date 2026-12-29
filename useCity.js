import { useCallback, useEffect, useRef, useState } from "react";
import { request } from "./api.js";
import { mergeEvents } from "./utils.js";

const POLL_MS = 2000;

export function useCity() {
  const [city, setCity] = useState(null);
  const [events, setEvents] = useState([]);
  const [history, setHistory] = useState([]);
  const [trends, setTrends] = useState({}); // recent readings for each district
  const [status, setStatus] = useState("ok"); // "ok" | "lost" | "error"
  const since = useRef(null);
  const sent = useRef(0);
  const applied = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++sent.current;
    const query = since.current === null ? "" : `?since=${since.current}`;
    const [c, e, h] = await Promise.allSettled([
      request("/api/city"),
      request(`/api/events${query}`),
      request("/api/city/history?limit=100"),
    ]);
    if (id < applied.current) return; // a newer refresh already finished
    applied.current = id;

    // A failed request leaves the last known data on screen.
    if (c.status === "fulfilled") {
      const data = c.value;
      setCity({ ...data, offset: data.timestamp - Date.now() }); // server clock minus ours
      setTrends((old) =>
        Object.fromEntries(
          data.districts.map((d) => [
            d.id,
            [...(old[d.id] || []), { ...d, timestamp: data.timestamp }].slice(-60),
          ])
        )
      );
      setStatus("ok");
    } else {
      setStatus(c.reason.network ? "lost" : "error");
    }
    if (e.status === "fulfilled" && e.value.length) {
      since.current = Math.max(since.current ?? 0, ...e.value.map((x) => x.timestamp));
      setEvents((old) => mergeEvents(old, e.value));
    }
    if (h.status === "fulfilled") setHistory(h.value);
  }, []);

  // Poll every 2 seconds. Waiting for each round to finish stops requests piling up.
  useEffect(() => {
    let timer;
    let stopped = false;
    async function loop() {
      const started = Date.now();
      await refresh();
      if (!stopped) timer = setTimeout(loop, Math.max(0, POLL_MS - (Date.now() - started)));
    }
    loop();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [refresh]);

  return { city, events, history, trends, status, refresh };
}
