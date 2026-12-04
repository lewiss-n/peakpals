import Link from "next/link";
import type { Metadata } from "next";
import { getUpcomingEvents } from "@/lib/queries";
import { EventCard } from "@/components/EventCard";
import { Icon } from "@/components/Icon";
import { Peaks } from "@/components/Difficulty";
import { PageHero } from "@/components/PageHero";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Upcoming adventures", description: "Day hikes, bootcamps and virtual run challenges with Peak Pals Adventures." };

type SP = Promise<Record<string, string | string[] | undefined>>;

const FILTERS = {
  activity: { label: "Activity", opts: [["", "All"], ["HIKE", "Hikes"], ["BOOTCAMP", "Bootcamps"], ["RUN_CHALLENGE", "Virtual runs"]] },
  difficulty: { label: "Level", opts: [["", "Any level"], ["EASY", "Easy"], ["MODERATE", "Moderate"], ["DIFFICULT", "Difficult"]] },
  zone: { label: "Where", opts: [["", "Anywhere"], ["NEAR_NAIROBI", "Near Nairobi"], ["OUT_OF_NAIROBI", "Out of Nairobi"], ["VIRTUAL", "Virtual"]] },
} as const;

export default async function EventsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const f = { activity: get("activity"), difficulty: get("difficulty"), zone: get("zone"), q: get("q") };
  const rows = await getUpcomingEvents(f);
  const href = (k: keyof typeof f, v: string) => {
    const p = new URLSearchParams(Object.entries({ ...f, [k]: v }).filter(([, x]) => x) as [string, string][]);
    const s = p.toString();
    return s ? `/events?${s}#results` : "/events#results";
  };
  const any = f.activity || f.difficulty || f.zone || f.q;

  return (
    <>
      <PageHero image="/images/snowy-ridges.webp" kicker="Book your next adventure" title="Upcoming adventures"
        intro="Every trip lists its level, distance, meeting point and exactly what's included, so you know what you're signing up for." />

      <section className="wrap relative z-10 -mt-10">
        <div className="card p-4 sm:p-6">
          <form action="/events#results" className="flex flex-col gap-2 sm:flex-row" role="search">
            {f.activity && <input type="hidden" name="activity" value={f.activity} />}
            {f.difficulty && <input type="hidden" name="difficulty" value={f.difficulty} />}
            {f.zone && <input type="hidden" name="zone" value={f.zone} />}
            <label htmlFor="q" className="sr-only">Search adventures</label>
            <div className="relative flex-1">
              <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-orange" />
              <input id="q" name="q" defaultValue={f.q} placeholder="Search trails, places, activities…" className="field !min-h-13 !rounded-full !pl-12" />
            </div>
            <button className="btn btn-primary !min-h-13">Search</button>
          </form>
          <div className="mt-5 grid gap-4 border-t border-navy/8 pt-5 lg:grid-cols-3 lg:gap-6">
            {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((k) => (
              <div key={k} role="group" aria-label={FILTERS[k].label}>
                <p className="mb-2 font-display text-xs font-bold uppercase tracking-wider text-slate">{FILTERS[k].label}</p>
                <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap">
                  {FILTERS[k].opts.map(([v, label]) => (
                    <Link key={v} href={href(k, v)} className="chip shrink-0" aria-current={f[k] === v ? "true" : undefined} scroll={false}>
                      {k === "difficulty" && v && <Peaks n={v === "EASY" ? 1 : v === "MODERATE" ? 2 : 3} />}
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="results" className="wrap scroll-mt-28 py-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-lg font-bold" aria-live="polite">{rows.length === 1 ? "1 adventure" : `${rows.length} adventures`}{any ? " match your search" : " on the calendar"}</p>
          {any && <Link href="/events#results" className="inline-flex items-center gap-1.5 text-sm font-bold text-ember hover:text-navy" scroll={false}><Icon name="x" className="size-4" />Clear filters</Link>}
        </div>
        {rows.length ? (
          <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((r, i) => <EventCard key={r.event.id} row={r} index={i} />)}
          </div>
        ) : (
          <div className="rounded-[2rem] bg-sky p-12 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-white text-orange"><Icon name="search" className="size-7" /></span>
            <p className="mt-5 font-display text-2xl font-bold">No adventures match those filters yet.</p>
            <p className="mx-auto mt-2 max-w-md text-slate">Try a different level or location, or check back soon. New dates are added every week.</p>
            {any && <Link href="/events" className="btn btn-primary mt-6">Show all adventures</Link>}
          </div>
        )}
      </section>
    </>
  );
}
