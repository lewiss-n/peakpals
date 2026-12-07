/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { site } from "@/lib/site";
import { Icon } from "./Icon";
import { NewsletterForm } from "./NewsletterForm";

const EXPLORE = [
  { href: "/events", label: "Upcoming adventures" },
  { href: "/activities", label: "Activities" },
  { href: "/team-building", label: "Team building" },
  { href: "/memories", label: "Memories" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About us" },
];

export function Footer() {
  return (
    <footer className="relative mt-24 border-t-[6px] border-orange bg-navy text-white sm:mt-32">

      <div className="wrap relative pb-10 pt-16">
        <div className="grid gap-10 border-b border-white/10 pb-14 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="kicker kicker-light">Stay in the loop</p>
            <h2 className="h-section mt-4 max-w-xl !text-white">New trails, dates and drops, straight to your inbox.</h2>
          </div>
          <NewsletterForm dark />
        </div>

        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div className="flex flex-col gap-5">
            <img src="/brand/peak-pals-logo-reversed.svg" alt="Peak Pals Adventures, conquer your peak" width={140} height={152} className="w-32" />
            <p className="max-w-xs text-white/70">Guided hikes, bootcamps and run challenges for everyone who wants to move, connect with nature and find their people.</p>
          </div>
          <div>
            <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-[0.18em] !text-orange">Explore</h3>
            <ul className="space-y-2.5 text-white/85">
              {EXPLORE.map((l) => <li key={l.href}><Link className="transition-colors hover:text-orange" href={l.href}>{l.label}</Link></li>)}
            </ul>
          </div>
          <div>
            <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-[0.18em] !text-orange">Contact</h3>
            <ul className="space-y-2.5 text-white/85">
              <li><a className="inline-flex items-center gap-2.5 transition-colors hover:text-orange" href={`mailto:${site.email}`}><Icon name="mail" className="size-4" />{site.email}</a></li>
              <li><a className="inline-flex items-center gap-2.5 transition-colors hover:text-orange" href={`tel:${site.phone.replace(/\s/g, "")}`}><Icon name="phone" className="size-4" /><span className="whitespace-nowrap">{site.phone}</span></a></li>
              <li><a className="inline-flex items-center gap-2.5 transition-colors hover:text-orange" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener"><Icon name="whatsapp" className="size-4" />WhatsApp us</a></li>
              <li className="inline-flex items-center gap-2.5 text-white/60"><Icon name="pin" className="size-4" />{site.city}</li>
            </ul>
          </div>
          {site.socials.length > 0 && <div>
            <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-[0.18em] !text-orange">Follow</h3>
            <ul className="space-y-2.5 text-white/85">
              {site.socials.map((s) => <li key={s.label}><a className="inline-flex items-center gap-2 transition-colors hover:text-orange" href={s.href} target="_blank" rel="noopener">{s.label}<Icon name="external" className="size-3.5 opacity-60" /></a></li>)}
            </ul>
          </div>}
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 pt-8 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.legalName} · {site.city}</p>
          <p className="flex gap-6"><Link href="/privacy" className="hover:text-white">Privacy policy</Link><Link href="/terms" className="hover:text-white">Terms &amp; conditions</Link></p>
        </div>
      </div>
    </footer>
  );
}
