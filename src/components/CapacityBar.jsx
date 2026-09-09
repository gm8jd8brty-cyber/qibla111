export default function CapacityBar({ ratio, color }) {
  return (
    <div className="h-2.5 w-full rounded-full bg-gray-200 overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${Math.min(ratio * 100, 100)}%`, backgroundColor: color }}
      />
    </div>
  );
}