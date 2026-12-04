import type { Metadata } from "next";
import { LegalPage } from "@/components/Prose";
import { getPolicy, getTerms, POLICY_TOKEN } from "@/lib/content";
import { fmtDate } from "@/lib/format";
import { PolicyText } from "@/components/PolicyText";
import { RichText } from "@/components/RichText";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTerms()).title };
}

export default async function Terms() {
  const [terms, policy] = await Promise.all([getTerms(), getPolicy()]);
  const policyBlock = (
    <section key="policy" id="cancellation-policy" className="scroll-mt-28">
      <h2>{policy.title}</h2>
      <div className="rounded-2xl bg-glow p-6"><PolicyText body={policy.body} /></div>
    </section>
  );
  const hasToken = terms.body.includes(POLICY_TOKEN);
  const updated = terms.updatedAt ?? policy.updatedAt;
  return (
    <LegalPage title={terms.title} updated={updated ? fmtDate(updated, { month: "long", year: "numeric" }) : "October 2026"}>
      <RichText body={terms.body} slots={{ "cancellation-policy": policyBlock }} />
      {!hasToken && policyBlock}
    </LegalPage>
  );
}
