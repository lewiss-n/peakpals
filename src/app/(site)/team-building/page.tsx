import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Team building", description: "Outdoor team-building days for companies, clubs and groups in and around Nairobi." };

const OFFERS = [
  { i: "hike", t: "Guided group hikes", d: "Easy forest walks to proper summit days, graded so everyone can take part." },
  { i: "yoga", t: "Bootcamp sessions", d: "Zumba, kata-box, yoga or Pilates, outdoors or at your venue." },
  { i: "run", t: "Virtual team challenges", d: "Department vs department kilometre challenges over a month." },
  { i: "users", t: "Mix & match", d: "Combine a morning hike with a cool-down yoga session and lunch." },
];

const FLOW = [
  { t: "Tell us about your crew", d: "Group size, fitness mix, dates and what you want the day to achieve." },
  { t: "Get a proposal", d: "We suggest a plan, a trail or session and a clear price per person." },
  { t: "Show up together", d: "We handle the guiding, timing and safety. You focus on your team." },
];

export default function TeamBuildingPage() {
  return (
    <>
      <PageHero image="/images/green-valley.webp" kicker="Out of the office, onto the trail" title="Team building that actually builds teams"
        intro="A shared climb does more for a team than any trust fall. We design days that fit your group's fitness, size and goals.">
        <a href="#enquire" className="btn btn-orange mt-8">Plan your team day <Icon name="arrow" /></a>
      </PageHero>
      <section className="wrap section">
        <div className="max-w-2xl">
          <p className="kicker">What a team day can look like</p>
          <h2 className="h-section mt-4">Built around your people</h2>
        </div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {OFFERS.map((x) => (
            <li key={x.t} className="card card-hover p-7">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-glow text-ember"><Icon name={x.i} className="size-6" /></span>
              <h3 className="mt-5 text-xl">{x.t}</h3>
              <p className="mt-2 text-slate">{x.d}</p>
            </li>
          ))}
        </ul>
      </section>
      <section id="enquire" className="scroll-mt-20 bg-sky/60 py-20 lg:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_540px] lg:gap-20">
          <div>
            <p className="kicker">How it works</p>
            <h2 className="h-section mt-4">Tell us about your crew and we&apos;ll put together a proposal.</h2>
            <ol className="mt-10 space-y-8">
              {FLOW.map((s, i) => (
                <li key={s.t} className="flex gap-5">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-navy font-display text-lg font-bold text-white">{i + 1}</span>
                  <div><h3 className="text-xl">{s.t}</h3><p className="mt-1 text-slate">{s.d}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className="card p-6 sm:p-9">
            <h2 className="text-3xl">Plan your team day</h2>
            <EnquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
