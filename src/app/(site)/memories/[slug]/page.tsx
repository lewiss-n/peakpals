import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAlbumBySlug } from "@/lib/queries";
import { fmtDate } from "@/lib/format";
import { Gallery } from "@/components/Gallery";
import { Icon } from "@/components/Icon";
import { Photo } from "@/components/Photo";
import { PageHero } from "@/components/PageHero";

export const dynamic = "force-dynamic";
type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const r = await getAlbumBySlug((await params).slug);
  return r ? { title: `${r.album.title} · Memories`, description: r.album.story ?? undefined } : { title: "Album not found" };
}

export default async function AlbumPage({ params }: { params: Params }) {
  const r = await getAlbumBySlug((await params).slug);
  if (!r) notFound();
  const { album, items } = r;
  const cover = items.find((m) => m.kind === "IMAGE");
  return (
    <>
      <PageHero kicker={`${fmtDate(album.date, { day: "numeric", month: "long", year: "numeric" })}${album.location ? ` · ${album.location}` : ""}`} title={album.title}
        crumbs={[{ href: "/", label: "Home" }, { href: "/memories", label: "Memories" }]}
        image={cover ? undefined : "/images/winding-meadow-path.webp"}
        imageNode={cover ? <Photo file={cover.file} thumb={cover.thumb} blur={cover.blur} alt="" priority sizes="100vw" className="absolute inset-0 -z-20 size-full animate-kenburns object-cover" /> : undefined}
        intro={album.story ?? undefined} />
      <section className="wrap py-14">
        {album.guideNote && (
          <figure className="mb-12 flex max-w-3xl gap-5 rounded-3xl bg-glow p-7">
            <Icon name="star" className="size-7 shrink-0 text-ember" />
            <div>
              <blockquote className="font-display text-xl font-bold leading-snug sm:text-2xl">{album.guideNote}</blockquote>
              <figcaption className="mt-2 text-sm font-semibold text-slate">Guide&apos;s note</figcaption>
            </div>
          </figure>
        )}
        <Gallery items={items.map((m) => ({ id: m.id, kind: m.kind, file: m.file, thumb: m.thumb, blur: m.blur, caption: m.caption, alt: m.alt, width: m.width, height: m.height, mime: m.mime }))} />
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-navy/10 pt-8">
          <Link href="/memories" className="link-arrow"><Icon name="arrow" className="size-4 rotate-180" />All albums</Link>
          <Link href="/events" className="btn btn-orange">Join the next one <Icon name="arrow" /></Link>
        </div>
      </section>
    </>
  );
}
