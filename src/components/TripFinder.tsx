import { Icon } from "./Icon";

const FIELDS = [
  { name: "activity", label: "Activity", icon: "hike", options: [["", "Any activity"], ["HIKE", "Day hikes"], ["BOOTCAMP", "Bootcamps"], ["RUN_CHALLENGE", "Virtual runs"]] },
  { name: "difficulty", label: "Difficulty", icon: "gauge", options: [["", "Any level"], ["EASY", "Easy"], ["MODERATE", "Moderate"], ["DIFFICULT", "Difficult"]] },
  { name: "zone", label: "Where", icon: "pin", options: [["", "Anywhere"], ["NEAR_NAIROBI", "Near Nairobi"], ["OUT_OF_NAIROBI", "Out of Nairobi"], ["VIRTUAL", "Virtual"]] },
] as const;

/** Quick search that sends people to the filtered events list. Works without JavaScript. */
export function TripFinder() {
  return (
    <form action="/events" role="search" aria-label="Find an adventure"
      className="grid gap-1 rounded-[1.75rem] bg-white p-2 text-navy shadow-[0_30px_60px_-25px_rgb(14_35_72/0.55)] sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto] lg:rounded-full">
      {FIELDS.map((f, i) => (
        <label key={f.name} className={`relative flex items-center gap-3 rounded-2xl px-4 py-2.5 transition-colors hover:bg-sky lg:rounded-full lg:px-6 ${i > 0 ? "lg:before:absolute lg:before:left-0 lg:before:top-1/4 lg:before:h-1/2 lg:before:w-px lg:before:bg-navy/10" : ""}`}>
          <Icon name={f.icon} className="size-5 shrink-0 text-orange" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-display text-xs font-bold uppercase tracking-wider text-slate">{f.label}</span>
            <select name={f.name} defaultValue="" className="-ml-1 w-full cursor-pointer appearance-none bg-transparent font-display text-base font-bold text-navy outline-none">
              {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </span>
          <svg viewBox="0 0 12 8" className="pointer-events-none h-2 w-3 shrink-0 text-navy/40" aria-hidden><path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </label>
      ))}
      <button className="btn btn-orange m-1 min-h-14 sm:col-span-3 lg:col-span-1 lg:!px-8">
        <Icon name="search" className="size-5" />Find adventures
      </button>
    </form>
  );
}
