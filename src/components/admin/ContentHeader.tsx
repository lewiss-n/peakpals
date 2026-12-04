import type { Content } from "@/lib/content";
import { fmtDate } from "@/lib/format";

export function ContentHeader({ title, content, reset, children }: { title: string; content: Content; reset: boolean; children: React.ReactNode }) {
  return (
    <div>
      <p className="kicker">Website text</p>
      <h1 className="mt-3 text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-slate">{children}</p>
      <p className="mt-2 text-sm text-slate">
        {content.updatedAt
          ? `Last saved ${fmtDate(content.updatedAt, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}${content.updatedBy ? ` by ${content.updatedBy}` : ""}.`
          : "Showing the original text. It hasn't been edited yet."}
        {reset && " The original text has been restored."}
      </p>
    </div>
  );
}
