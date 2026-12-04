"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLockup } from "./Brand";
import { Icon } from "./Icon";

const NAV = [
  { href: "/events", label: "Adventures" },
  { href: "/activities", label: "Activities" },
  { href: "/memories", label: "Memories" },
  { href: "/team-building", label: "Team building" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
];

/** Pages that open with a full-bleed photo: the header floats over them until you scroll. */
const HERO = [/^\/$/, /^\/events(\/[^/]+)?$/, /^\/activities$/, /^\/memories(\/[^/]+)?$/, /^\/team-building$/, /^\/about$/];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const overHero = HERO.some((r) => r.test(path));
  const solid = !overHero || scrolled || open;

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color] duration-300 ${solid ? "bg-white/95 text-navy shadow-[0_1px_0_rgb(14_35_72/0.08)] backdrop-blur-md" : "bg-transparent text-white"}`}>
        <div className="wrap flex h-[76px] items-center justify-between gap-6 lg:h-[84px]">
          <BrandLockup light={!solid} />
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => {
              const active = path === n.href || path.startsWith(n.href + "/");
              return (
                <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}
                  className={`relative rounded-full px-3.5 py-2 font-display text-[15px] font-bold transition-colors xl:px-4 ${solid ? "hover:bg-sky" : "hover:bg-white/10"} ${active ? (solid ? "text-blue" : "text-white") : ""}`}>
                  {n.label}
                  {active && <span className="absolute inset-x-4 -bottom-0.5 h-[3px] rounded-full bg-orange" aria-hidden />}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/events" className="btn btn-orange btn-sm hidden !min-h-11 !px-5 sm:inline-flex">Book a trip</Link>
            <button type="button" className={`inline-flex size-11 items-center justify-center rounded-full lg:hidden ${solid ? "bg-sky text-navy" : "bg-white/15 text-white ring-1 ring-white/30 backdrop-blur"}`}
              aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
              <Icon name={open ? "x" : "menu"} className="size-6" />
            </button>
          </div>
        </div>
        {open && (
          <nav id="mobile-nav" aria-label="Main" className="h-[calc(100dvh-76px)] overflow-y-auto border-t border-navy/10 bg-white lg:hidden">
            <div className="wrap flex flex-col py-4">
              {NAV.map((n) => {
                const active = path === n.href || path.startsWith(n.href + "/");
                return (
                  <Link key={n.href} href={n.href} className={`flex items-center justify-between border-b border-navy/8 py-4 font-display text-2xl font-bold ${active ? "text-blue" : "text-navy"}`}>
                    {n.label}<Icon name="arrow" className="size-5 text-orange" />
                  </Link>
                );
              })}
              <Link href="/events" className="btn btn-orange mt-6 w-full">Book a trip</Link>
              <Link href="/team-building" className="btn btn-ghost mt-3 w-full">Plan a team day</Link>
            </div>
          </nav>
        )}
      </header>
      {!overHero && <div className="h-[76px] lg:h-[84px]" aria-hidden />}
    </>
  );
}
