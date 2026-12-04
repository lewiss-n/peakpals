import Link from "next/link";
import { getPolicy, POLICY_KEY } from "@/lib/content";
import { ContentHeader } from "@/components/admin/ContentHeader";
import { ContentForm } from "@/components/admin/ContentForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cancellation policy" };

export default async function PolicyPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  const { reset } = await searchParams;
  const policy = await getPolicy();
  return (
    <div className="flex flex-col gap-6">
      <ContentHeader title="Cancellation & refund policy" content={policy} reset={!!reset}>
        Everyone who books an event must tick that they agree to this policy, and can read it in a pop-up. It also appears on the <Link href="/terms#cancellation-policy" target="_blank" className="font-semibold text-blue underline">terms &amp; conditions</Link> page.
      </ContentHeader>
      <ContentForm key={reset ? "reset" : "form"} contentKey={POLICY_KEY} title={policy.title} body={policy.body} isDefault={!policy.updatedAt} format="policy" saveLabel="Save policy"
        help={<>Leave a blank line between paragraphs. Start a paragraph with a short label and a colon (e.g. <b>Late arrivals and no-shows:</b>) to show the label in bold.</>} />
    </div>
  );
}
