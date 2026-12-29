import { useEffect, useRef, useState } from "react";
import { sendAction } from "./api.js";
import { useCity } from "./useCity.js";
import { visibleDistricts } from "./utils.js";
import Alerts from "./components/Alerts.jsx";
import CityMap from "./components/CityMap.jsx";
import DetailPanel from "./components/DetailPanel.jsx";
import DistrictCard from "./components/DistrictCard.jsx";
import EventLog from "./components/EventLog.jsx";
import HistoryChart from "./components/HistoryChart.jsx";
import Summary from "./components/Summary.jsx";

export default function App() {
  const { city, events, history, trends, status, refresh } = useCity();
  const [busy, setBusy] = useState(null); // { id, action } while a request runs
  const [toast, setToast] = useState(null);
  const [flash, setFlash] = useState(null); // district to highlight
  const [selectedId, setSelectedId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("default");
  const [clock, setClock] = useState(Date.now);
  const lock = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(null), 1500);
    return () => clearTimeout(timer);
  }, [flash]);

  async function act(id, action) {
    if (lock.current) return; // blocks double clicks before React re-renders
    lock.current = true;
    setBusy({ id, action });
    try {
      const result = await sendAction(id, action);
      setToast({ ok: true, text: result.message });
      setFlash({ id });
    } catch (error) {
      setToast({ ok: false, text: error.message });
    }
    await refresh();
    lock.current = false;
    setBusy(null);
  }

  const lost = status === "lost";
  // Event timers follow the server's clock, and freeze while disconnected.
  const now = city ? (lost ? city.timestamp : clock + city.offset) : clock;
  const shown = city ? visibleDistricts(city.districts, filter, sort) : [];
  const selected = city?.districts.find((d) => d.id === selectedId);
  const actionProps = { busy, disabled: busy !== null || lost, onAction: act };

  return (
    <div className="app">
      <header>
        <h1>🏙️ The Living City</h1>
        <span className={`status ${status}`}>
          {status === "ok" ? (city ? "Live" : "Connecting") : "Retrying"}
        </span>
      </header>

      {lost && (
        <div className="banner lost" role="alert">
          <strong>Connection lost.</strong> {city ? "Showing the last known data. " : ""}
          Retrying automatically…
        </div>
      )}
      {status === "error" && (
        <div className="banner warn" role="status">
          The server returned an error. Retrying automatically…
        </div>
      )}

      {!city ? (
        <div className="loading" role="status">
          <div className="spinner" />
          <p>Loading the city…</p>
        </div>
      ) : (
        <>
          <Summary summary={city.summary} />
          <Alerts districts={city.districts} now={now} onSelect={setSelectedId} />

          <main>
            <div className="column">
              <CityMap districts={city.districts} flash={flash} onSelect={setSelectedId} />

              <div className="controls">
                <label>
                  Show
                  <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option value="all">All districts</option>
                    <option value="events">Active events</option>
                    <option value="off">Power off</option>
                  </select>
                </label>
                <label>
                  Sort by
                  <select value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="default">Default</option>
                    <option value="traffic">Traffic</option>
                    <option value="power">Power</option>
                    <option value="pollution">Pollution</option>
                  </select>
                </label>
              </div>

              <div className="cards">
                {shown.map((d) => (
                  <DistrictCard
                    key={d.id}
                    district={d}
                    now={now}
                    flash={flash?.id === d.id}
                    onSelect={setSelectedId}
                    {...actionProps}
                  />
                ))}
                {!shown.length && <p className="empty">No districts match this filter.</p>}
              </div>
            </div>

            <div className="column">
              <HistoryChart history={history} />
              <EventLog events={events} />
            </div>
          </main>
        </>
      )}

      {selected && (
        <DetailPanel
          district={selected}
          trend={trends[selected.id] || []}
          events={events.filter((e) => e.message.includes(selected.name))}
          now={now}
          onClose={() => setSelectedId(null)}
          {...actionProps}
        />
      )}

      <div className="toast-area" aria-live="polite">
        {toast && <div className={`toast ${toast.ok ? "ok" : "fail"}`}>{toast.text}</div>}
      </div>
    </div>
  );
}
