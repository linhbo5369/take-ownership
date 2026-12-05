/** Battery health: a bar plus the number, so the value alone is readable. */
export default function BatteryBar({ value }: { value: number | null }) {
  if (value === null) return <span className="battery-none">Không cần pin</span>;
  return (
    <span className="battery" title={`Pin ${value}%`}>
      <span className="battery-track">
        <span
          className="battery-fill"
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </span>
      <span className="battery-num">{value}%</span>
    </span>
  );
}
