import Link from "next/link";
import type { Metadata } from "next";
import { CATEGORIES, getProducts } from "@/lib/merch";
import { ProductCard } from "@/components/ProductCard";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHero";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop", description: "Peak Pals tees, hoodies, caps, bottles and trail gear." };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const active = category && (CATEGORIES as readonly string[]).includes(category) ? category : "";
  const products = await getProducts(active);
  return (
    <>
      <PageHeader kicker="The trail shop" title="Gear up with the crew"
        intro="Tees, hoodies, caps and trail essentials, made for Peak Pals and the people who walk with us. Collect at any event or get it delivered.">
        <nav className="no-scrollbar -mx-1 mt-8 flex gap-2 overflow-x-auto px-1" aria-label="Categories">
          <Link href="/shop" className="chip shrink-0" aria-current={!active ? "true" : undefined} scroll={false}>Everything</Link>
          {CATEGORIES.map((c) => <Link key={c} href={`/shop?category=${c}`} className="chip shrink-0" aria-current={active === c ? "true" : undefined} scroll={false}>{c}</Link>)}
        </nav>
      </PageHeader>
      <section className="wrap py-12">
        {products.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {products.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        ) : (
          <div className="rounded-[2rem] bg-sky p-12 text-center">
            <p className="font-display text-2xl font-bold">{active ? `No ${active.toLowerCase()} right now.` : "New merch is on the way."}</p>
            {active && <Link href="/shop" className="btn btn-primary mt-6">See everything</Link>}
          </div>
        )}
      </section>
      <section className="wrap">
        <ul className="grid gap-px overflow-hidden rounded-[2rem] bg-navy/8 sm:grid-cols-3">
          {[
            { i: "calendar", t: "Collect at events", d: "Free pick-up at any Peak Pals hike or bootcamp." },
            { i: "pin", t: "Nairobi delivery", d: "Rider delivery anywhere in Nairobi, or courier countrywide." },
            { i: "phone", t: "Pay with M-Pesa", d: "Place your order, get a reference, pay via Paybill." },
          ].map((x) => (
            <li key={x.t} className="flex gap-4 bg-sky/70 p-7">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-blue"><Icon name={x.i} className="size-6" /></span>
              <div><h2 className="text-lg">{x.t}</h2><p className="mt-1 text-sm text-slate">{x.d}</p></div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
