import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getEventBySlug } from "@/lib/queries";
import { ACTIVITY, ZONE, fmtDate, fmtTime, kes } from "@/lib/format";
import { DifficultyBadge } from "@/components/Difficulty";
import { EventArt } from "@/components/EventArt";
import { Icon } from "@/components/Icon";
import { Photo } from "@/components/Photo";
import { SpotsBar } from "@/components/SpotsBar";
import { PageHero } from "@/components/PageHero";
import { BookingForm } from "@/components/BookingForm";
import { site } from "@/lib/site";
import { mediaUrl } from "@/lib/media-url";
import { getPolicy } from "@/lib/content";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const row = await getEventBySlug((await params).slug);
  if (!row) return { title: "Event not found" };
  return { title: row.event.title, description: row.event.summary, openGraph: row.coverFile ? { images: [mediaUrl(row.coverFile)!] } : undefined };
}

export default async function EventPage({ params }: { params: Params }) {
  const [row, policy] = await Promise.all([getEventBySlug((await params).slug), getPolicy()]);
  if (!row) notFound();
  const e = row.event;
  const left = Math.max(0, e.capacity - row.booked);
  const past = new Date(e.startsAt).getTime() < Date.now() - 6 * 3600e3;
  const facts = [
    { icon: "calendar", label: "Date", value: fmtDate(e.startsAt, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) },
    { icon: "clock", label: "Start time", value: e.activity === "RUN_CHALLENGE" ? "Starts this day" : fmtTime(e.startsAt) },
    e.durationHours && { icon: "clock", label: "Duration", value: e.durationHours >= 48 ? `${Math.round(e.durationHours / 24)} days` : `About ${e.durationHours} hours` },
    e.distanceKm && { icon: "route", label: "Distance", value: `${e.distanceKm} km` },
    e.elevationGainM && { icon: "climb", label: "Total climb", value: `${e.elevationGainM.toLocaleString()} m` },
    e.highestPointM && { icon: "flag", label: "Highest point", value: `${e.highestPointM.toLocaleString()} m` },
    e.guideRatio && { icon: "users", label: "Guides", value: e.guideRatio },
    e.instructor && { icon: "yoga", label: "Instructor", value: e.instructor },
  ].filter(Boolean) as { icon: string; label: string; value: string }[];

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Event", name: e.title, startDate: new Date(e.startsAt).toISOString(),
    eventAttendanceMode: e.zone === "VIRTUAL" ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
    location: e.zone === "VIRTUAL" ? { "@type": "VirtualLocation", url: `${site.url}/events/${e.slug}` } : { "@type": "Place", name: e.region, address: e.region },
    description: e.summary, organizer: { "@type": "Organization", name: site.name, url: site.url },
    offers: { "@type": "Offer", price: e.priceKes, priceCurrency: "KES", availability: left > 0 ? "https://schema.org/InStock" : "https://schema.org/SoldOut" },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero size="lg" kicker={`${ACTIVITY[e.activity].label} · ${ZONE[e.zone]}`} title={e.title}
        crumbs={[{ href: "/", label: "Home" }, { href: "/events", label: "Adventures" }]}
        imageNode={row.coverFile
          ? <Photo file={row.coverFile} thumb={row.coverThumb} blur={row.coverBlur} alt="" priority sizes="100vw" className="absolute inset-0 -z-20 size-full animate-kenburns object-cover" />
          : <EventArt difficulty={e.difficulty} activity={e.activity} className="absolute inset-0 -z-20 size-full" />}>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <DifficultyBadge level={e.difficulty} />
          <span className="inline-flex items-center gap-1.5 font-semibold text-white/90"><Icon name="pin" className="size-5 text-orange" />{e.region}</span>
        </div>
      </PageHero>

      {/* key facts */}
      <div className="wrap relative z-10 -mt-10">
        <dl className="card grid grid-cols-2 overflow-hidden sm:grid-cols-3 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
          {facts.slice(0, 6).map((f) => (
            <div key={f.label} className="px-5 py-5 shadow-[inset_-1px_-1px_0_rgb(14_35_72/0.08)]">
              <dt className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate"><Icon name={f.icon} className="size-4 text-orange" />{f.label}</dt>
              <dd className="mt-1.5 font-display text-[17px] font-bold leading-snug">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="wrap grid gap-12 py-14 lg:grid-cols-[1fr_420px] lg:gap-16">
        <div className="min-w-0">
          <section>
            <p className="kicker">Overview</p>
            <p className="mt-5 font-display text-2xl font-bold leading-snug sm:text-[1.75rem]">{e.summary}</p>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-navy/85">
              {e.description.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </section>

          {facts.length > 6 && (
            <dl className="mt-10 grid gap-4 sm:grid-cols-2">
              {facts.slice(6).map((f) => (
                <div key={f.label} className="flex items-center gap-4 rounded-2xl bg-sky/70 p-4">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-white text-blue"><Icon name={f.icon} className="size-5" /></span>
                  <div><dt className="text-sm text-slate">{f.label}</dt><dd className="font-display font-bold">{f.value}</dd></div>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {e.inclusions.length > 0 && (
              <section className="rounded-3xl bg-sky/70 p-7">
                <h2 className="text-2xl">What&apos;s included</h2>
                <ul className="mt-5 space-y-3">{e.inclusions.map((x) => <li key={x} className="flex gap-3"><span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-blue text-white"><Icon name="check" className="size-3.5" strokeWidth={3} /></span>{x}</li>)}</ul>
              </section>
            )}
            {e.bring.length > 0 && (
              <section className="rounded-3xl bg-glow p-7">
                <h2 className="text-2xl">What to bring</h2>
                <ul className="mt-5 space-y-3">{e.bring.map((x) => <li key={x} className="flex gap-3"><span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-orange text-navy"><Icon name="boot" className="size-3.5" strokeWidth={2.4} /></span>{x}</li>)}</ul>
              </section>
            )}
          </div>

          <section className="mt-5 flex gap-5 rounded-3xl border border-navy/10 p-7">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-white"><Icon name="pin" className="size-6" /></span>
            <div>
              <h2 className="text-xl">Meeting point</h2>
              <p className="mt-1 text-lg text-navy/85">{e.meetingPoint}</p>
            </div>
          </section>

          <section className="mt-12 border-t border-navy/10 pt-10">
            <h2 className="text-2xl">Good to know</h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-3">
              {[
                { i: "users", t: "Ages 13+", d: "Under-18s join with a parent or guardian's consent, given when you book." },
                { i: "phone", t: "Pay via M-Pesa", d: "Book now, then pay with your booking reference to confirm your spot." },
                { i: "camera", t: "Photos are optional", d: "Tell us when you book whether we can share photos of you." },
              ].map((x) => (
                <li key={x.t}>
                  <Icon name={x.i} className="size-6 text-orange" />
                  <h3 className="mt-3 text-lg">{x.t}</h3>
                  <p className="mt-1 text-sm text-slate">{x.d}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start" id="book">
          <div className="card overflow-hidden">
            <div className="border-b border-navy/8 p-6">
              <div className="flex items-end justify-between gap-4">
                <p><span className="font-display text-4xl font-bold">{kes(e.priceKes)}</span><span className="ml-1.5 text-slate">/ person</span></p>
                <DifficultyBadge level={e.difficulty} size="sm" />
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-slate"><Icon name="calendar" className="size-4 text-orange" />{fmtDate(e.startsAt, { weekday: "short", day: "numeric", month: "short" })} · {fmtTime(e.startsAt)}</p>
              <div className="mt-5"><SpotsBar left={left} capacity={e.capacity} /></div>
            </div>
            <div className="p-6">
              {past ? (
                <p className="rounded-2xl bg-sky p-4 font-semibold">This trip has already happened. Check the <Link className="underline" href="/memories">memories</Link> or browse <Link className="underline" href="/events">upcoming adventures</Link>.</p>
              ) : left === 0 ? (
                <div className="text-center">
                  <p className="font-display text-xl font-bold">Fully booked</p>
                  <p className="mt-1 text-slate">Spots sometimes open up. Join the waitlist and we&apos;ll message you.</p>
                  <a className="btn btn-orange mt-5 w-full" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi Peak Pals! Please add me to the waitlist for ${e.title}.`)}`} target="_blank" rel="noopener"><Icon name="whatsapp" className="size-5" />Join the waitlist</a>
                </div>
              ) : (
                <BookingForm eventId={e.id} price={e.priceKes} maxSpots={Math.min(10, left)} title={e.title} policy={{ title: policy.title, body: policy.body }} />
              )}
            </div>
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-slate"><Icon name="whatsapp" className="size-4" />Questions? <a className="font-bold text-blue underline-offset-2 hover:underline" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi Peak Pals! I have a question about ${e.title}.`)}`} target="_blank" rel="noopener">Ask us on WhatsApp</a></p>
        </aside>
      </div>
      {!past && left > 0 && (
        <div className="mobile-book-bar fixed inset-x-0 bottom-0 z-40 border-t border-navy/10 bg-white/95 px-5 py-3 backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
            <div><p className="font-display text-xl font-bold">{kes(e.priceKes)} <span className="text-sm font-semibold text-slate">/ person</span></p><p className="text-xs font-semibold text-slate">{left} spots left · {fmtDate(e.startsAt, { day: "numeric", month: "short" })}</p></div>
            <a href="#book" className="btn btn-orange">Book now</a>
          </div>
        </div>
      )}
    </article>
  );
}
