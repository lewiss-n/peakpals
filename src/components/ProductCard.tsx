import Link from "next/link";
import type { ProductWithImages } from "@/lib/merch";
import { kes } from "@/lib/format";
import { Photo } from "./Photo";
import { ProductArt } from "./ProductArt";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function ProductCard({ p, tilt }: { p: ProductWithImages; tilt?: number }) {
  const img = p.photos[0];
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-sky">
        {img ? (
          <Photo file={img.file} thumb={img.thumb} blur={img.blur} alt={p.name} className="img-zoom size-full object-cover" sizes="(min-width: 1024px) 25vw, 50vw" />
        ) : (
          <ProductArt art={p.art} className="img-zoom size-full" />
        )}
        {!p.inStock && <span className="pill absolute left-3 top-3 bg-navy text-white">Sold out</span>}
        {p.inStock && p.featured && <span className="pill absolute left-3 top-3 bg-orange text-navy">Crew favourite</span>}
        <span className="btn btn-light btn-sm absolute inset-x-3 bottom-3 translate-y-3 opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 max-sm:hidden" aria-hidden>
          {p.inStock ? "View & order" : "View item"}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3.5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-ember">{p.category}</p>
        <h3 className="mt-1 text-base leading-snug sm:text-lg">
          <Link href={`/shop/${p.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">{p.name}</Link>
        </h3>
        <p className="mt-1 font-display text-base font-bold text-blue sm:text-lg">{kes(p.priceKes)}</p>
      </div>
    </article>
  );
}
