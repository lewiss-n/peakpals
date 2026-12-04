"use client";

import { useActionState, useState } from "react";
import { saveContent, resetContent } from "@/lib/actions/admin";
import type { FormState } from "@/lib/actions/public";
import { PolicyText } from "../PolicyText";
import { RichText } from "../RichText";

type Props = { contentKey: string; title: string; body: string; isDefault: boolean; format: "policy" | "rich"; help: React.ReactNode; saveLabel: string };

export function ContentForm({ contentKey, title, body, isDefault, format, help, saveLabel }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveContent, { ok: false });
  const [t, setT] = useState(title);
  const [b, setB] = useState(body);
  const dirty = t !== title || b !== body;
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <form action={action} className="sticker flex flex-col gap-4 p-6">
        <input type="hidden" name="key" value={contentKey} />
        <h2 className="text-2xl">Edit</h2>
        <div>
          <label className="label" htmlFor="ctitle">Title</label>
          <input id="ctitle" name="title" className="field" value={t} onChange={(e) => setT(e.target.value)} maxLength={200} required />
        </div>
        <div>
          <label className="label" htmlFor="cbody">Text</label>
          <textarea id="cbody" name="body" className="field min-h-[480px] font-mono text-sm leading-relaxed" value={b} onChange={(e) => setB(e.target.value)} required />
          <div className="mt-2 text-sm text-slate">{help}</div>
        </div>
        {state.message && <p role="status" className={`rounded-2xl p-3 font-semibold ${state.ok ? "bg-sky text-blue" : "bg-ember/10 text-ember"}`}>{state.message}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" disabled={pending || !dirty}>{pending ? "Saving…" : saveLabel}</button>
          {dirty && <button type="button" className="btn btn-ghost" onClick={() => { setT(title); setB(body); }}>Discard changes</button>}
        </div>
      </form>
      <div className="flex flex-col gap-4">
        <div className="sticker p-6">
          <p className="kicker">Preview</p>
          <h3 className="mt-4 text-2xl">{t || "Untitled"}</h3>
          {format === "policy" ? (
            <PolicyText body={b} className="mt-4 text-[15px] text-navy/85" />
          ) : (
            <div className="mt-2 text-[15px] leading-relaxed text-navy/85 [&_b]:text-navy [&_h2]:mb-2 [&_h2]:mt-6 [&_h2]:text-xl [&_li]:ml-5 [&_li]:list-disc [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:space-y-1">
              <RichText body={b} slots={{ "cancellation-policy": <p className="rounded-xl border border-dashed border-ember/50 bg-glow px-4 py-3 text-sm font-semibold text-ember">The cancellation &amp; refund policy appears here.</p> }} />
            </div>
          )}
        </div>
        {!isDefault && (
          <form action={resetContent} onSubmit={(e) => { if (!confirm("Replace the saved version with the original text?")) e.preventDefault(); }}>
            <input type="hidden" name="key" value={contentKey} />
            <button className="text-sm font-semibold text-ember underline underline-offset-2">Restore the original text</button>
          </form>
        )}
      </div>
    </div>
  );
}
