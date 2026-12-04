/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <img src="/brand/peak-pals-icon-primary.svg" alt="" className="size-20" />
      <p className="kicker mt-8">Error 404 · Wrong turn</p>
      <h1 className="display mt-4">This trail doesn&apos;t exist</h1>
      <p className="lead mt-5 max-w-md">The page may have moved, or the trip has been taken down.</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3"><Link href="/" className="btn btn-primary">Back to base camp</Link><Link href="/events" className="btn btn-ghost">See adventures</Link></div>
    </div>
  );
}
