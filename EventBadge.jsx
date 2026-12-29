import { EVENT_NAMES, formatDuration } from "../utils.js";

export default function EventBadge({ event, now }) {
  return (
    <p className="badge">
      ⚠️ {EVENT_NAMES[event.type]} · {formatDuration(now - event.startedAt)}
    </p>
  );
}
