import Link from "next/link";
import type { EventRow } from "@/lib/queries";
import { ACTIVITY, ZONE, dayMonth, fmtDate, fmtDuration, fmtTime, kes } from "@/lib/format";
import { DifficultyBadge } from "./Difficulty";
import { EventArt } from "./EventArt";
import { Icon } from "./Icon";
import { Photo } from "./Photo";

export function EventCard({ row, index = 0, className = "" }: { row: EventRow; index?: number; className?: string }) {
  const e = row.event;
  const left = Math.max(0, e.capacity - row.booked);
  const hot = left > 0 && left <= Math.max(3, e.capacity * 0.2);
  const dm = dayMonth(e.startsAt);
  const stats = [
    fmtDuration(e.durationHours) && { icon: "clock", v: fmtDuration(e.durationHours)! },
    e.distanceKm && { icon: "route", v: `${e.distanceKm} km` },
    e.elevationGainM && { icon: "climb", v: `${e.elevationGainM.toLocaleString()} m` },
  ].filter(Boolean) as { icon: string; v: string }[];

  return (
    <article className={`group relative flex flex-col ${className}`}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-sky">
        {row.coverFile ? (
          <Photo file={row.coverFile} thumb={row.coverThumb} blur={row.coverBlur} alt="" className="img-zoom size-full object-cover" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 90vw" />
        ) : (
          <EventArt difficulty={e.difficulty} activity={e.activity} seed={index} className="img-zoom size-full" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-navy/55 via-transparent to-navy/10" aria-hidden />
        <div className="absolute left-3.5 top-3.5 rounded-2xl bg-white px-3 py-2 text-center leading-none shadow-sm">
          <div className="font-display text-[11px] font-bold uppercase tracking-wider text-ember">{dm.mon}</div>
          <div className="mt-0.5 font-display text-2xl font-bold text-navy">{dm.day}</div>
        </div>
        <span className="pill pill-glass absolute right-3.5 top-3.5">{ACTIVITY[e.activity].label}</span>
        <div className="absolute inset-x-3.5 bottom-3.5 flex items-end justify-between gap-2">
          <DifficultyBadge level={e.difficulty} size="sm" />
          {left === 0 ? <span className="pill bg-navy text-white">Fully booked</span> : hot ? <span className="pill bg-orange text-navy">Only {left} left</span> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-4">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-slate">
          <Icon name="pin" className="size-4 text-orange" />{e.region}<span className="text-navy/25">·</span>{ZONE[e.zone]}
        </p>
        <h3 className="mt-1.5 text-[1.35rem] leading-tight transition-colors group-hover:text-blue">
          <Link href={`/events/${e.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">{e.title}</Link>
        </h3>
        <p className="mt-1 text-sm text-slate">{fmtDate(e.startsAt, { weekday: "long", day: "numeric", month: "long" })} · {fmtTime(e.startsAt)}</p>
        {stats.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-navy/80">
            {stats.map((s) => <li key={s.icon} className="flex items-center gap-1.5"><Icon name={s.icon} className="size-4 text-blue" />{s.v}</li>)}
          </ul>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="leading-tight"><span className="block text-xs font-semibold text-slate">Per person</span><span className="font-display text-xl font-bold text-navy">{kes(e.priceKes)}</span></p>
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-sky text-blue transition-colors group-hover:bg-orange group-hover:text-navy" aria-hidden>
            <Icon name="arrow" className="size-5" />
          </span>
        </div>
      </div>
    </article>
  );
}
