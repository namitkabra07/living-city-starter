import LogList from "./LogList.jsx";

export default function EventLog({ events }) {
  return (
    <section className="panel">
      <h2>Event log</h2>
      <div className="log-scroll" tabIndex={0}>
        <LogList events={events} />
      </div>
    </section>
  );
}
