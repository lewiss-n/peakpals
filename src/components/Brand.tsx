/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

/** Peak Pals badge logo (ring + PEAK PALS ADVENTURES). `light` = all-white version for photos and dark backgrounds. */
export function BrandLockup({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group block shrink-0" aria-label="Peak Pals Adventures, home">
      <img
        src={light ? "/brand/peak-pals-badge-reversed.svg" : "/brand/peak-pals-badge-primary.svg"}
        alt="Peak Pals Adventures"
        width={64}
        height={64}
        className="size-[58px] transition-transform duration-500 group-hover:-rotate-6 lg:size-16"
      />
    </Link>
  );
}
