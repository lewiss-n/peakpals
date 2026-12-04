"use client";

import { useActionState } from "react";
import { subscribe, type FormState } from "@/lib/actions/public";

export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribe, { ok: false });
  return (
    <form action={action} className="w-full">
      <label htmlFor="nl-email" className="sr-only">Email address</label>
      <div className={`flex flex-col gap-2 rounded-[1.75rem] p-2 sm:flex-row sm:rounded-full ${dark ? "bg-white/10 ring-1 ring-white/15" : "bg-sky"}`}>
        <input id="nl-email" name="email" type="email" required autoComplete="email" placeholder="Your email address"
          className={`min-h-12 flex-1 rounded-full bg-transparent px-5 outline-none ${dark ? "text-white placeholder:text-white/50" : "text-navy placeholder:text-slate/60"}`} />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        <button className="btn btn-orange" disabled={pending}>{pending ? "Joining…" : "Join the crew"}</button>
      </div>
      <p aria-live="polite" className={`mt-3 min-h-6 px-2 text-sm font-semibold ${dark ? (state.ok ? "text-white" : "text-orange") : state.ok ? "text-blue" : "text-ember"}`}>{state.message ?? (dark ? "No spam. Unsubscribe any time." : "")}</p>
    </form>
  );
}
