import Actions from "./Actions.jsx";
import EventBadge from "./EventBadge.jsx";
import Metrics from "./Metrics.jsx";

export default function DistrictCard({ district, now, flash, onSelect, ...actionProps }) {
  const { id, name, powerOn, activeEvent } = district;
  const classes = ["card", !powerOn && "off", activeEvent && "event", flash && "flash"];

  // Clicking anywhere on the card opens details, except on the action buttons.
  const open = (e) => !e.target.closest(".actions") && onSelect(id);

  return (
    <article className={classes.filter(Boolean).join(" ")} data-id={id} onClick={open}>
      <div className="card-head">
        <h2>
          <button className="link">{name}</button>
        </h2>
        <span className="power-tag">{powerOn ? "Power on" : "POWER OFF"}</span>
      </div>
      {activeEvent && <EventBadge event={activeEvent} now={now} />}
      <Metrics district={district} />
      <Actions district={district} {...actionProps} />
    </article>
  );
}
