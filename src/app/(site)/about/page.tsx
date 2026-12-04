/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "About us", description: "Our story, vision, mission and values." };

const VALUES = [
  { t: "Consistency", s: "Do it your way, as long as you're doing it.", d: "Progress comes from showing up regularly, at your own pace. We celebrate the habit, not just the summit.", c: "bg-blue text-white" },
  { t: "Discipline", s: "Show up always.", d: "On time, prepared and committed, whether it's a 6 am trailhead or a rainy bootcamp.", c: "bg-navy text-white" },
  { t: "Integrity & Accountability", s: "We deliver on our promises.", d: "Clear prices, honest difficulty ratings and safety first, every single time.", c: "bg-sky text-navy" },
  { t: "The Extra Mile", s: "The best experience in everything we do.", d: "We go beyond what you expect at every step. That means a clear trail brief before you set out, guides who check on everyone (not just the fastest), water and snack stops planned ahead, and photos shared after the trip so the memories last. If a small thing would make your day better, we notice it and we do it.", c: "bg-orange text-navy" },
];

const VALUE_ICONS = ["route", "clock", "check", "star"];

export default function AboutPage() {
  return (
    <>
      <PageHero image="/images/ridge-walker.webp" position="50% 60%" kicker="Our story" title="Moving is a way of life"
        intro="Born from our founders' love of moving outdoors, and a wish to share it with as many people as possible." />

      <section className="wrap section grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <div>
          <p className="kicker">Where it started</p>
          <h2 className="h-section mt-4">Runners first. Then hikers, walkers and earthers.</h2>
          <p className="mt-6 text-xl leading-relaxed">Peak Pals Adventures grew out of our founders&apos; own experience of <b>moving as a way of life</b>. We are all <b>recreational runners</b>, and between runs you&apos;ll find us on long hikes, slow walks and <b>earthing</b>, the simple act of reconnecting with the ground beneath your feet.</p>
          <p className="lead mt-5">We started Peak Pals so more people could feel that too, together. We take people out of the office and the gym and onto trails, into fresh air and into a community that shows up for each other. Every adventure is a chance to discover something about yourself and to appreciate nature a little more.</p>
          <p className="mt-8 border-l-4 border-orange pl-5 font-display text-2xl font-bold">Do it your way, as long as you&apos;re doing it.</p>
        </div>
        <div className="relative">
          <img src="/images/trail-companions.webp" alt="Two hikers with backpacks on a trail towards snowy peaks" loading="lazy" className="aspect-[4/5] w-full rounded-[2rem] object-cover" />
          <div className="absolute -bottom-6 -left-4 rounded-2xl bg-white px-5 py-4 shadow-xl sm:-left-8">
            <p className="text-sm font-semibold text-slate">Based in</p>
            <p className="font-display text-xl font-bold">Nairobi, Kenya</p>
          </div>
        </div>
      </section>

      <section className="wrap">
        <div className="grid gap-px overflow-hidden rounded-[2rem] bg-white/10 lg:grid-cols-2">
          <div className="bg-blue p-8 text-white sm:p-12 lg:p-16">
            <p className="kicker !text-white before:!bg-orange">Vision</p>
            <p className="mt-6 font-display text-3xl font-bold leading-tight sm:text-4xl" style={{ letterSpacing: "-0.02em" }}>To cultivate a community where every adventure is an opportunity for self-discovery, growth and appreciation of nature.</p>
          </div>
          <div className="bg-navy p-8 text-white sm:p-12 lg:p-16">
            <p className="kicker kicker-light">Mission</p>
            <p className="mt-6 font-display text-3xl font-bold leading-tight sm:text-4xl" style={{ letterSpacing: "-0.02em" }}>To enable people to connect with nature and self, and to build community, in a sustainable manner.</p>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="mb-12 max-w-2xl">
          <p className="kicker">Core values</p>
          <h2 className="h-section mt-4">What we stand for</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {VALUES.map((v, i) => (
            <div key={v.t} className="card reveal flex flex-col p-8 sm:p-10">
              <div className="flex items-center justify-between">
                <span className={`flex size-14 items-center justify-center rounded-2xl ${["bg-sky text-blue", "bg-glow text-ember", "bg-sky text-blue", "bg-orange text-navy"][i]}`}><Icon name={VALUE_ICONS[i]} className="size-7" strokeWidth={2.1} /></span>
                <span className="font-display text-5xl font-bold text-navy/8">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-3xl">{v.t}</h3>
              <p className="mt-2 font-display text-lg font-bold text-ember">{v.s}</p>
              <p className="mt-4 text-slate">{v.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap">
        <div className="grid items-center gap-6 rounded-[2rem] bg-sky p-8 sm:grid-cols-[auto_1fr_auto] sm:p-10">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-white text-blue"><Icon name="leaf" className="size-8" /></span>
          <div>
            <h2 className="text-3xl">Leave no trace</h2>
            <p className="mt-2 text-lg text-navy/80">Responsible exploration is part of our mission. We stick to trails, carry out what we carry in, respect wildlife and support the parks and communities we visit.</p>
          </div>
          <Link href="/events" className="btn btn-primary">Join an adventure</Link>
        </div>
      </section>
    </>
  );
}
