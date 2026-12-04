import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug } from "@/lib/merch";
import { kes } from "@/lib/format";
import { site } from "@/lib/site";
import { mediaUrl } from "@/lib/media-url";
import { Icon } from "@/components/Icon";
import { MerchOrderForm } from "@/components/MerchOrderForm";
import { ProductGallery } from "@/components/ProductGallery";

export const dynamic = "force-dynamic";
type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return { title: "Item not found" };
  return { title: p.name, description: p.summary, openGraph: p.photos[0] ? { images: [mediaUrl(p.photos[0].file)!] } : undefined };
}

export default async function ProductPage({ params }: { params: Params }) {
  const p = await getProductBySlug((await params).slug);
  if (!p) notFound();
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.summary, brand: { "@type": "Brand", name: site.name },
    image: p.photos.map((x) => new URL(mediaUrl(x.file)!, site.url).toString()),
    offers: { "@type": "Offer", price: p.priceKes, priceCurrency: "KES", availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };
  return (
    <div className="wrap pb-10 pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb"><ol className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-slate">
        <li><Link href="/" className="hover:text-navy">Home</Link></li><li aria-hidden>/</li>
        <li><Link href="/shop" className="hover:text-navy">Shop</Link></li><li aria-hidden>/</li>
        <li className="text-navy" aria-current="page">{p.name}</li>
      </ol></nav>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <ProductGallery name={p.name} art={p.art} photos={p.photos} />
        <div className="lg:pt-4">
          <p className="kicker">{p.category}</p>
          <h1 className="mt-4 text-4xl sm:text-5xl">{p.name}</h1>
          <p className="mt-4 font-display text-3xl font-bold text-blue">{kes(p.priceKes)}</p>
          <p className="mt-5 text-lg">{p.summary}</p>
          {p.description && <div className="mt-3 space-y-3 text-slate">{p.description.split(/\n{2,}/).map((x, i) => <p key={i}>{x}</p>)}</div>}
          <div className="card mt-8 p-6 sm:p-7">
            {p.inStock ? (
              <MerchOrderForm productId={p.id} price={p.priceKes} sizes={p.sizes} colors={p.colors} name={p.name} />
            ) : (
              <div className="text-center">
                <p className="font-display text-2xl font-bold">Sold out for now</p>
                <p className="mt-2 text-slate">More stock is on the way. Ask us to save you one.</p>
                <a className="btn btn-orange mt-5" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi Peak Pals! Please let me know when the ${p.name} is back in stock.`)}`} target="_blank" rel="noopener"><Icon name="whatsapp" className="size-5" />Notify me on WhatsApp</a>
              </div>
            )}
          </div>
          <ul className="mt-6 grid gap-3 text-sm text-slate sm:grid-cols-3">
            <li className="flex items-center gap-2"><Icon name="calendar" className="size-4 text-orange" />Collect at events</li>
            <li className="flex items-center gap-2"><Icon name="pin" className="size-4 text-orange" />Nairobi delivery</li>
            <li className="flex items-center gap-2"><Icon name="phone" className="size-4 text-orange" />Pay with M-Pesa</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
