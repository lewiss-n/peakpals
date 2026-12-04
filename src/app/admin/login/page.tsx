/* eslint-disable @next/next/no-img-element */
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getSession()) redirect("/admin");
  const { next } = await searchParams;
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative isolate hidden overflow-hidden bg-navy lg:block">
        <img src="/images/snowy-ridges.webp" alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-70" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/30 to-navy/20" />
        <div className="flex h-full flex-col justify-between p-12 text-white">
          <img src="/brand/peak-pals-badge-reversed.svg" alt="" className="size-16" />
          <div><p className="kicker kicker-light">Base camp</p><p className="mt-4 max-w-md font-display text-4xl font-bold leading-tight">Manage adventures, bookings, memories and the shop.</p></div>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <img src="/brand/peak-pals-badge-primary.svg" alt="Peak Pals Adventures" className="size-20 lg:hidden" />
          <h1 className="mt-6 text-4xl">Welcome back</h1>
          <p className="mt-2 text-slate">Admin access for the Peak Pals team.</p>
          <LoginForm next={next ?? ""} />
        </div>
      </div>
    </div>
  );
}
