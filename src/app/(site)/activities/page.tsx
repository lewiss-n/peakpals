/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Activities", description: "Day hikes, fitness bootcamps and virtual run challenges with Peak Pals Adventures." };

const BLOCKS = [
  {
    id: "hiking", icon: "hike", kicker: "Our home turf", title: "Hiking", img: "/images/forest-trail.webp", alt: "A hiker on a rocky path through pine forest toward a mountain",
    body: "Guided day hikes graded Easy, Moderate or Difficult, close to Nairobi or further out. Our guides set a comfortable pace, carry first aid and know every bend of the trail. Multi-day adventures are coming in our second year.",
    points: ["Clear difficulty grading on every hike", "Small groups with trained guides", "Park and entry fees spelled out in the price", "Near Nairobi or out-of-town trips"],
    href: "/events?activity=HIKE", cta: "See upcoming hikes",
  },
  {
    id: "bootcamps", icon: "yoga", kicker: "Train together", title: "Health & fitness bootcamps", img: "/images/winding-meadow-path.webp", alt: "A gravel path curving across a green hillside",
    body: "Instructor-led sessions that make fitness feel like a party. Choose your vibe, and every move comes with an easier and a harder option.",
    points: ["Zumba", "Kata-box", "Yoga", "Pilates"],
    href: "/events?activity=BOOTCAMP", cta: "See upcoming bootcamps",
  },
  {
    id: "runs", icon: "run", kicker: "Anywhere, anytime", title: "Virtual running challenges", img: "/images/ridge-walker.webp", alt: "A hiker walking along a grassy ridge above a lake",
    body: "Monthly challenges you complete on your own schedule, wherever you are. Log your kilometres, check in with the community and celebrate together at the finish.",
    points: ["Run or walk, your choice", "Weekly check-ins to keep you going", "Finisher shout-outs", "Great for building a habit"],
    href: "/events?activity=RUN_CHALLENGE", cta: "See open challenges",
  },
];

export default function ActivitiesPage() {
  return (
    <>
      <PageHero image="/images/forest-trail.webp" kicker="Activities" title="Find the way of moving that moves you"
        intro="Whether you want a big summit, a sweaty Saturday session or a challenge that fits around work, there's a place for you here.">
        <nav className="mt-8 flex flex-wrap gap-2" aria-label="Jump to">
          {BLOCKS.map((b) => <a key={b.id} href={`#${b.id}`} className="pill pill-glass !px-4 !py-2 !text-sm hover:bg-white/25"><Icon name={b.icon} className="size-4" />{b.title}</a>)}
        </nav>
      </PageHero>
      {BLOCKS.map((b, i) => (
        <section key={b.id} id={b.id} className="wrap section scroll-mt-20">
          <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-20 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <div className="relative">
              <img src={b.img} alt={b.alt} loading="lazy" className="aspect-[4/3] w-full rounded-[2rem] object-cover lg:aspect-[5/6]" />
              <span className={`absolute -bottom-6 flex size-20 items-center justify-center rounded-3xl bg-orange text-navy shadow-xl ${i % 2 ? "right-8" : "left-8"}`}><Icon name={b.icon} className="size-10" /></span>
            </div>
            <div>
              <p className="kicker">{b.kicker}</p>
              <h2 className="h-section mt-4">{b.title}</h2>
              <p className="lead mt-5">{b.body}</p>
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {b.points.map((p) => <li key={p} className="flex items-center gap-3 rounded-2xl bg-sky/70 px-4 py-3.5 font-semibold"><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue text-white"><Icon name="check" className="size-3.5" strokeWidth={3} /></span>{p}</li>)}
              </ul>
              <Link href={b.href} className="btn btn-primary mt-9">{b.cta} <Icon name="arrow" /></Link>
            </div>
          </div>
        </section>
      ))}
      <section className="wrap">
        <div className="relative isolate flex flex-col items-start gap-6 overflow-hidden rounded-[2rem] bg-orange p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
          <div>
            <h2 className="h-section !text-navy">Bringing a group?</h2>
            <p className="mt-3 max-w-xl text-lg text-navy/80">We design team-building days for offices, clubs and friend groups: hikes, bootcamps or a mix of both.</p>
          </div>
          <Link href="/team-building" className="btn btn-navy shrink-0">Plan a team day <Icon name="arrow" /></Link>
        </div>
      </section>
    </>
  );
}
