import { Icon } from "./Icon";

/** Branded placeholder used when an event has no cover photo yet. Never a fake photo. */
const TONES = {
  EASY: "from-trail to-blue",
  MODERATE: "from-blue to-blue-deep",
  DIFFICULT: "from-blue-deep to-navy",
} as const;
const ICONS: Record<string, string> = { HIKE: "hike", BOOTCAMP: "yoga", RUN_CHALLENGE: "run" };

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function EventArt({ difficulty, activity, seed = 0, className = "" }: { difficulty: keyof typeof TONES; activity: string; seed?: number; className?: string }) {
  return (
    <div className={`${className.includes("absolute") ? "" : "relative"} flex items-center justify-center overflow-hidden bg-gradient-to-br ${TONES[difficulty]} ${className}`} role="img" aria-label="Peak Pals placeholder image">
      <div className="absolute -right-10 -top-10 size-48 rounded-full bg-orange/90 blur-2xl" aria-hidden />
      <span className="relative flex size-20 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/30 backdrop-blur-sm">
        <Icon name={ICONS[activity] ?? "hike"} className="size-10" strokeWidth={1.6} />
      </span>
    </div>
  );
}
