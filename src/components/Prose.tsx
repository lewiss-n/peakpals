export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <section className="border-b border-navy/8 bg-gradient-to-b from-sky/70 to-white">
        <div className="wrap max-w-3xl pb-10 pt-12 sm:pt-16">
          <p className="kicker">Last updated {updated}</p>
          <h1 className="mt-4 text-5xl sm:text-6xl">{title}</h1>
        </div>
      </section>
      <div className="wrap max-w-3xl py-12">
        <div className="text-[17px] leading-relaxed text-navy/85 [&_a]:font-bold [&_a]:text-blue [&_a]:underline [&_b]:text-navy [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:text-2xl [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:space-y-2">
          {children}
        </div>
        <p className="mt-10 rounded-2xl bg-sky p-5 text-sm text-slate">This page is a plain-language starting point. Please have it reviewed by a qualified advocate before launch.</p>
      </div>
    </>
  );
}
