/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { getRecentPhotos, getUpcomingEvents } from "@/lib/queries";
import { EventCard } from "@/components/EventCard";
import { Icon } from "@/components/Icon";
import { Peaks, DifficultyBadge } from "@/components/Difficulty";
import { EventArt } from "@/components/EventArt";
import { Photo } from "@/components/Photo";
import { ProductCard } from "@/components/ProductCard";
import { SpotsBar } from "@/components/SpotsBar";
import { TripFinder } from "@/components/TripFinder";
import { getFeaturedProducts } from "@/lib/merch";
import { ACTIVITY, fmtDate, fmtTime, kes } from "@/lib/format";

export const dynamic = "force-dynamic";

const TRUST = [
  { icon: "users", t: "Trained guides", d: "Small groups, first aid on every trail" },
  { icon: "gauge", t: "Clearly graded", d: "Easy, Moderate or Difficult" },
  { icon: "ticket", t: "No hidden costs", d: "Every inclusion spelled out upfront" },
  { icon: "heart", t: "All levels welcome", d: "Ages 13 and up, beginners especially" },
];

const ACTIVITIES = [
  { icon: "hike", title: "Day hikes", img: "/images/forest-trail.webp", body: "Forest loops to crater rims, near Nairobi and beyond.", href: "/events?activity=HIKE" },
  { icon: "yoga", title: "Bootcamps", img: "/images/winding-meadow-path.webp", body: "Zumba, kata-box, yoga and Pilates, outdoors whenever we can.", href: "/events?activity=BOOTCAMP" },
  { icon: "run", title: "Virtual runs", img: "/images/ridge-walker.webp", body: "Run or walk challenges you can do from anywhere.", href: "/events?activity=RUN_CHALLENGE" },
];

const LEVELS = [
  { n: 1, key: "EASY" as const, name: "Easy", who: "First-timers and anyone who walks now and then.", what: "Mostly flat trails · 2 to 4 hours · plenty of breaks" },
  { n: 2, key: "MODERATE" as const, name: "Moderate", who: "People who walk or train regularly.", what: "Some steep climbs · 4 to 6 hours on your feet" },
  { n: 3, key: "DIFFICULT" as const, name: "Difficult", who: "Experienced hikers after a real challenge.", what: "Long days · big climbs · loose or muddy ground" },
];

const STEPS = [
  { t: "Pick your adventure", d: "Filter by activity, difficulty and how far from Nairobi you want to go." },
  { t: "Save your spot", d: "Book for yourself or your crew in a minute and get a booking reference instantly." },
  { t: "Get the trail brief", d: "Pay via M-Pesa and we send what to bring, where to meet and the weather." },
  { t: "Show up & conquer", d: "Walk it with our guides, then find yourself in the memories album." },
];

const VALUES = [
  { icon: "route", t: "Consistency", s: "Do it your way, as long as you're doing it." },
  { icon: "clock", t: "Discipline", s: "Show up always." },
  { icon: "check", t: "Integrity & Accountability", s: "We deliver on our promises." },
  { icon: "star", t: "The Extra Mile", s: "The best experience in everything we do." },
];

export default async function Home() {
  const [events, photos, merch] = await Promise.all([getUpcomingEvents({}, 7), getRecentPhotos(6), getFeaturedProducts(4)]);
  const next = events.find((r) => r.event.capacity - r.booked > 0 && r.event.activity !== "RUN_CHALLENGE") ?? events[0];
  const rest = events.filter((r) => r !== next).slice(0, 6);

  return (
    <>
      {/* HERO */}
      <section className="relative isolate flex min-h-[100svh] overflow-hidden bg-navy text-white">
        <img src="/images/trail-companions.webp" alt="Two hikers with backpacks walking a trail towards snowy peaks" className="absolute inset-0 -z-20 size-full animate-kenburns object-cover object-[60%_40%]" fetchPriority="high" />
        <div className="hero-shade absolute inset-0 -z-10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/60 via-navy/10 to-transparent" />
        <div className="wrap flex flex-col justify-end pb-10 pt-36 sm:pb-14">
          <div className="animate-fade-up max-w-4xl">
            <p className="kicker kicker-light">Guided hikes · Bootcamps · Virtual runs</p>
            <h1 className="mt-5 text-[3.4rem] !leading-[0.92] !text-white sm:text-8xl lg:text-[8.5rem]" style={{ letterSpacing: "-0.045em" }}>Conquer your peak.</h1>
            <p className="mt-6 max-w-xl text-lg text-white/85 sm:text-xl">Move with us through forests, ridges and crater rims around Nairobi. All levels welcome, beginners especially. Bring your friends, or come and make some.</p>
          </div>
          <div className="animate-fade-up mt-10 max-w-5xl [animation-delay:150ms]">
            <TripFinder />
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-b border-navy/8">
        <ul className="wrap grid grid-cols-2 gap-x-4 gap-y-5 py-7 sm:gap-x-6 lg:grid-cols-4">
          {TRUST.map((t) => (
            <li key={t.t} className="flex items-center gap-3 sm:items-start sm:gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sky text-blue"><Icon name={t.icon} className="size-5" /></span>
              <span><span className="block font-display font-bold leading-tight">{t.t}</span><span className="hidden text-sm text-slate sm:block">{t.d}</span></span>
            </li>
          ))}
        </ul>
      </section>

      {/* NEXT DEPARTURE */}
      {next && (
        <section className="wrap section">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
            <Link href={`/events/${next.event.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-[2rem] bg-sky lg:aspect-[5/4]">
              {next.coverFile ? (
                <Photo file={next.coverFile} thumb={next.coverThumb} blur={next.coverBlur} alt="" className="img-zoom size-full object-cover" sizes="(min-width: 1024px) 55vw, 100vw" />
              ) : (
                <EventArt difficulty={next.event.difficulty} activity={next.event.activity} className="img-zoom size-full" />
              )}
              <span className="pill pill-white absolute left-5 top-5 !px-4 !py-2 !text-sm shadow-sm"><span className="size-2 animate-pulse rounded-full bg-orange" />Next departure</span>
            </Link>
            <div>
              <p className="kicker">{ACTIVITY[next.event.activity].label}</p>
              <h2 className="h-section mt-4">{next.event.title}</h2>
              <p className="lead mt-4">{next.event.summary}</p>
              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-navy/10 py-6">
                <div><dt className="flex items-center gap-1.5 text-sm text-slate"><Icon name="calendar" className="size-4 text-orange" />Date</dt><dd className="mt-1 font-display font-bold">{fmtDate(next.event.startsAt, { weekday: "short", day: "numeric", month: "long" })} · {fmtTime(next.event.startsAt)}</dd></div>
                <div><dt className="flex items-center gap-1.5 text-sm text-slate"><Icon name="pin" className="size-4 text-orange" />Where</dt><dd className="mt-1 font-display font-bold">{next.event.region}</dd></div>
                <div><dt className="flex items-center gap-1.5 text-sm text-slate"><Icon name="gauge" className="size-4 text-orange" />Level</dt><dd className="mt-1"><DifficultyBadge level={next.event.difficulty} size="sm" /></dd></div>
                <div><dt className="flex items-center gap-1.5 text-sm text-slate"><Icon name="ticket" className="size-4 text-orange" />Per person</dt><dd className="mt-1 font-display font-bold">{kes(next.event.priceKes)}</dd></div>
              </dl>
              <div className="mt-6"><SpotsBar left={Math.max(0, next.event.capacity - next.booked)} capacity={next.event.capacity} /></div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={`/events/${next.event.slug}#book`} className="btn btn-orange">Save my spot <Icon name="arrow" /></Link>
                <Link href={`/events/${next.event.slug}`} className="btn btn-ghost">Trip details</Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* UPCOMING */}
      <section className="bg-sky/60 py-20 lg:py-28">
        <div className="wrap">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="kicker">On the calendar</p>
              <h2 className="h-section mt-4">Upcoming adventures</h2>
            </div>
            <Link href="/events" className="link-arrow">See all adventures <Icon name="arrow" className="size-4" /></Link>
          </div>
          {rest.length ? (
            <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-x-7 lg:gap-y-12 lg:overflow-visible lg:px-0">
              {rest.map((r, i) => <EventCard key={r.event.id} row={r} index={i} className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-auto" />)}
            </div>
          ) : (
            <div className="card p-10 text-center"><p className="font-display text-2xl font-bold">New dates are on the way.</p><p className="mt-2 text-slate">Join the newsletter below and you&apos;ll hear first.</p></div>
          )}
        </div>
      </section>

      {/* ACTIVITIES */}
      <section className="wrap section">
        <div className="mb-12 grid gap-6 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="kicker">What we do</p>
            <h2 className="h-section mt-4">Three ways to get moving</h2>
          </div>
          <p className="lead lg:justify-self-end lg:text-right">Pick the one that fits your week, or mix them up. Moving is a way of life, and there&apos;s no wrong way to start.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {ACTIVITIES.map((a) => (
            <Link key={a.title} href={a.href} className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-[2rem] p-7 text-white md:aspect-[3/4]">
              <img src={a.img} alt="" loading="lazy" className="img-zoom absolute inset-0 -z-20 size-full object-cover" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/30 to-transparent" />
              <span className="mb-auto flex size-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30 backdrop-blur-md"><Icon name={a.icon} className="size-6" /></span>
              <h3 className="text-3xl !text-white">{a.title}</h3>
              <p className="mt-2 text-white/80">{a.body}</p>
              <span className="mt-5 inline-flex items-center gap-2 font-display font-bold text-orange">See dates <Icon name="arrow" className="size-5 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* DIFFICULTY */}
      <section className="wrap">
        <div className="grid gap-12 rounded-[2rem] bg-navy p-8 text-white sm:p-12 lg:grid-cols-[0.9fr_1.1fr] lg:p-16">
          <div>
            <p className="kicker kicker-light">Pick your peak</p>
            <h2 className="h-section mt-4 !text-white">Every trail is clearly graded.</h2>
            <p className="mt-5 max-w-md text-lg text-white/75">No surprises. Every event shows its level, distance, climb and exactly what&apos;s included in the price.</p>
            <p className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-white/8 px-5 py-4 font-display font-bold ring-1 ring-white/10">
              <Icon name="heart" className="size-5 text-orange" />Not sure? Start with Easy. Nobody gets left behind.
            </p>
          </div>
          <ul className="divide-y divide-white/10">
            {LEVELS.map((l) => (
              <li key={l.name} className="grid grid-cols-[auto_1fr] items-start gap-5 py-6 first:pt-0 last:pb-0">
                <span className={`flex size-14 items-center justify-center rounded-2xl ${l.n === 1 ? "bg-trail text-navy" : l.n === 2 ? "bg-orange text-navy" : "bg-white text-navy"}`}>
                  <Peaks n={l.n} className="scale-[1.5]" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-2xl !text-white">{l.name}</h3>
                    <Link href={`/events?difficulty=${l.key}`} className="text-sm font-bold text-orange hover:text-white">See {l.name.toLowerCase()} trips →</Link>
                  </div>
                  <p className="mt-1 font-semibold text-white/90">{l.who}</p>
                  <p className="mt-1 text-sm text-white/60">{l.what}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* WHY / VALUES */}
      <section className="wrap section">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative">
            <img src="/images/green-valley.webp" alt="A wide green valley between rocky mountains" loading="lazy" className="aspect-[4/5] w-[82%] rounded-[2rem] object-cover" />
            <img src="/images/snowy-ridges.webp" alt="" loading="lazy" className="absolute -bottom-8 right-0 aspect-square w-[46%] rounded-[1.75rem] object-cover ring-8 ring-white" />
            <div className="absolute left-5 top-5 rounded-2xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
              <p className="font-display text-sm font-bold text-slate">Open to</p>
              <p className="font-display text-xl font-bold">Everyone 13+</p>
            </div>
          </div>
          <div>
            <p className="kicker">Why Peak Pals</p>
            <h2 className="h-section mt-4">Whoever you are, if you want to move, you belong here.</h2>
            <p className="lead mt-5">From complete beginners to seasoned athletes, office teams to solo explorers. Here&apos;s what you can count on, every trail.</p>
            <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {VALUES.map((v) => (
                <li key={v.t}>
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-glow text-ember"><Icon name={v.icon} className="size-5" strokeWidth={2.2} /></span>
                  <h3 className="mt-4 text-xl">{v.t}</h3>
                  <p className="mt-1 text-slate">{v.s}</p>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/about" className="btn btn-primary">Our story</Link>
              <Link href="/team-building" className="btn btn-ghost">Bring your team</Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW */}
      <section className="bg-sky/60 py-20 lg:py-28">
        <div className="wrap">
          <div className="max-w-2xl">
            <p className="kicker">How it works</p>
            <h2 className="h-section mt-4">From booking to trailhead in four steps</h2>
          </div>
          <ol className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.t} className="card reveal relative p-7">
                <span className="font-display text-5xl font-bold text-orange" style={{ letterSpacing: "-0.04em" }}>0{i + 1}</span>
                <h3 className="mt-5 text-xl">{s.t}</h3>
                <p className="mt-2 text-slate">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* MEMORIES */}
      {photos.length > 0 && (
        <section className="wrap section">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="kicker">From the trail</p>
              <h2 className="h-section mt-4">Real people. Real trails.</h2>
              <p className="lead mt-4">Every photo here was taken by our crew, on the day, with the people who were there.</p>
            </div>
            <Link href="/memories" className="link-arrow">Open the albums <Icon name="arrow" className="size-4" /></Link>
          </div>
          <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[200px] sm:gap-4 md:grid-cols-4">
            {photos.slice(0, 6).map((p, i) => (
              <Link key={p.id} href={`/memories/${p.albumSlug}`}
                className={`group relative overflow-hidden rounded-3xl bg-sky ${["col-span-2 row-span-2", "", "row-span-2", "", "col-span-2", "col-span-2"][i]}`}>
                <Photo file={p.file} thumb={p.thumb} blur={p.blur} alt={p.alt ?? p.caption ?? "Peak Pals hike photo"} className="img-zoom size-full object-cover" sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"} />
                {p.caption && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/80 to-transparent p-4 pt-10 text-sm font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">{p.caption}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* MERCH */}
      {merch.length > 0 && (
        <section className="wrap pb-20 lg:pb-28">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="kicker">The trail shop</p>
              <h2 className="h-section mt-4">Gear up with the crew</h2>
            </div>
            <Link href="/shop" className="link-arrow">Visit the shop <Icon name="arrow" className="size-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {merch.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="wrap">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-navy px-6 py-20 text-center text-white sm:px-12 lg:py-28">
          <img src="/images/snowy-ridges.webp" alt="" className="absolute inset-0 -z-20 size-full object-cover" loading="lazy" />
          <div className="absolute inset-0 -z-10 bg-navy/60" />
          <p className="kicker kicker-light">Your next summit is waiting</p>
          <h2 className="display mx-auto mt-5 max-w-3xl !text-white">Lace up. We&apos;ll handle the rest.</h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/events" className="btn btn-orange">Browse adventures <Icon name="arrow" /></Link>
            <Link href="/team-building" className="btn btn-glass">Plan a team day</Link>
          </div>
        </div>
      </section>
    </>
  );
}
