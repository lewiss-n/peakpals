/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Icon } from "./Icon";

type Crumb = { href: string; label: string };

/** Full-bleed photo header used at the top of most pages. The site header floats over it. */
export function PageHero({ image, imageNode, alt = "", kicker, title, intro, crumbs, size = "md", children, position = "center" }: {
  image?: string; imageNode?: React.ReactNode; alt?: string; kicker?: string; title: React.ReactNode; intro?: React.ReactNode;
  crumbs?: Crumb[]; size?: "md" | "lg"; children?: React.ReactNode; position?: string;
}) {
  return (
    <section className={`relative isolate flex overflow-hidden bg-navy text-white ${size === "lg" ? "min-h-[78svh]" : "min-h-[440px] sm:min-h-[520px]"}`}>
      {imageNode ?? (image && <img src={image} alt={alt} className="absolute inset-0 -z-20 size-full animate-kenburns object-cover" style={{ objectPosition: position }} fetchPriority="high" />)}
      <div className="hero-shade absolute inset-0 -z-10" />
      <div className="wrap flex flex-col justify-end pb-14 pt-32 sm:pb-16 lg:pb-20">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-white/75">
              {crumbs.map((c) => (
                <li key={c.href} className="flex items-center gap-1.5">
                  <Link href={c.href} className="hover:text-white">{c.label}</Link>
                  <Icon name="arrow" className="size-3.5 opacity-60" />
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="animate-fade-up max-w-4xl">
          {kicker && <p className="kicker kicker-light">{kicker}</p>}
          <h1 className="display mt-4 !text-white">{title}</h1>
          {intro && <div className="mt-5 max-w-2xl text-lg text-white/85 sm:text-xl">{intro}</div>}
          {children}
        </div>
      </div>
    </section>
  );
}

/** Plain page header for pages without a hero photo. */
export function PageHeader({ kicker, title, intro, children }: { kicker?: string; title: React.ReactNode; intro?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="border-b border-navy/8 bg-gradient-to-b from-sky/70 to-white">
      <div className="wrap pb-12 pt-12 sm:pt-16">
        {kicker && <p className="kicker">{kicker}</p>}
        <h1 className="display mt-4 max-w-4xl">{title}</h1>
        {intro && <div className="lead mt-5 max-w-2xl">{intro}</div>}
        {children}
      </div>
    </section>
  );
}
