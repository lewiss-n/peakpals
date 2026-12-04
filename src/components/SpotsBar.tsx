export function SpotsBar({ left, capacity }: { left: number; capacity: number }) {
  const pct = Math.round(((capacity - left) / capacity) * 100);
  const hot = left > 0 && left <= Math.max(3, capacity * 0.2);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className={`font-display font-bold ${left === 0 ? "text-ember" : hot ? "text-ember" : "text-navy"}`}>
          {left === 0 ? "Fully booked" : hot ? `Only ${left} spots left` : `${left} of ${capacity} spots left`}
        </span>
        <span className="text-slate">{pct}% booked</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-navy/8" aria-hidden>
        <div className={`h-full rounded-full ${left === 0 ? "bg-ember" : hot ? "bg-orange" : "bg-blue"}`} style={{ width: `${Math.max(pct, 3)}%` }} />
      </div>
    </div>
  );
}
