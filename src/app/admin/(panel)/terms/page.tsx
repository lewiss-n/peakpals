import Link from "next/link";
import { getTerms, TERMS_KEY, POLICY_TOKEN } from "@/lib/content";
import { ContentHeader } from "@/components/admin/ContentHeader";
import { ContentForm } from "@/components/admin/ContentForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Terms & conditions" };

export default async function TermsAdminPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  const { reset } = await searchParams;
  const terms = await getTerms();
  return (
    <div className="flex flex-col gap-6">
      <ContentHeader title="Terms & conditions" content={terms} reset={!!reset}>
        The text shown on the website&apos;s <Link href="/terms" target="_blank" className="font-semibold text-blue underline">terms &amp; conditions</Link> page. Bookers accept these terms when they book.
      </ContentHeader>
      <ContentForm key={reset ? "reset" : "form"} contentKey={TERMS_KEY} title={terms.title} body={terms.body} isDefault={!terms.updatedAt} format="rich" saveLabel="Save terms"
        help={<ul className="list-disc space-y-1 pl-5">
          <li>Start a line with <code className="rounded bg-sky px-1">## </code> for a section heading.</li>
          <li>Start a line with <code className="rounded bg-sky px-1">- </code> for a bullet point.</li>
          <li>Wrap words in <code className="rounded bg-sky px-1">**double stars**</code> to make them bold. Leave a blank line between paragraphs.</li>
          <li>The line <code className="rounded bg-sky px-1">{POLICY_TOKEN}</code> shows the cancellation &amp; refund policy at that spot. If you remove it, the policy is added at the end of the page. Edit the policy itself under <Link href="/admin/policy" className="font-semibold text-blue underline">Refund policy</Link>.</li>
        </ul>} />
    </div>
  );
}
