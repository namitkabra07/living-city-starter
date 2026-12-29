export default function Actions({ district, busy, disabled, onAction }) {
  const buttons = [
    ["add_bus", "🚌 Add bus"],
    ["plant_trees", "🌳 Plant trees"],
    ["toggle_power", district.powerOn ? "⚡ Power off" : "⚡ Power on"],
  ];
  return (
    <div className="actions">
      {buttons.map(([action, label]) => (
        <button
          key={action}
          data-action={action}
          disabled={disabled}
          onClick={() => onAction(district.id, action)}
        >
          {busy?.id === district.id && busy.action === action ? "Working…" : label}
        </button>
      ))}
    </div>
  );
}
