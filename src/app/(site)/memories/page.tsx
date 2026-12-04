import Link from "next/link";
import type { Metadata } from "next";
import { getAlbums } from "@/lib/queries";
import { Photo } from "@/components/Photo";
import { fmtDate } from "@/lib/format";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Memories", description: "Real photos and videos from Peak Pals hikes, bootcamps and challenges." };

export default async function MemoriesPage() {
  const albums = await getAlbums();
  return (
    <>
      <PageHero image="/images/winding-meadow-path.webp" kicker="The field journal" title="Memories"
        intro="Every photo here is real, taken by our crew on the trail with the people who were there. Open an album to relive the day." />
      <section className="wrap section">
        {albums.length ? (
          <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map(({ album, coverFile, coverThumb, coverBlur, count }, i) => (
              <Link key={album.id} href={`/memories/${album.slug}`} className={`group relative block ${i === 0 ? "sm:col-span-2 lg:col-span-2" : ""}`}>
                <div className={`relative overflow-hidden rounded-[2rem] bg-sky ${i === 0 ? "aspect-[16/10]" : "aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-[260px]"}`}>
                  {coverFile && <Photo file={coverFile} thumb={coverThumb} blur={coverBlur} alt="" className="img-zoom absolute inset-0 size-full object-cover" sizes={i === 0 ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"} />}
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/10 to-transparent" />
                  <span className="pill pill-glass absolute right-4 top-4"><Icon name="image" className="size-3.5" />{count} {count === 1 ? "item" : "items"}</span>
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-7">
                    <p className="text-sm font-semibold text-white/75">{fmtDate(album.date, { day: "numeric", month: "long", year: "numeric" })}{album.location ? ` · ${album.location}` : ""}</p>
                    <h2 className={`mt-1 !text-white ${i === 0 ? "text-3xl sm:text-4xl" : "text-2xl"}`}>{album.title}</h2>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-[2rem] bg-sky p-12 text-center"><p className="font-display text-2xl font-bold">The first album is coming soon.</p></div>
        )}
      </section>
    </>
  );
}
