import { policyParagraphs } from "@/lib/policy-format";

export function PolicyText({ body, className = "" }: { body: string; className?: string }) {
  return (
    <div className={`space-y-4 leading-relaxed ${className}`}>
      {policyParagraphs(body).map((p, i) => (
        <p key={i} className="whitespace-pre-line">{p.label && <b className="font-bold text-navy">{p.label}: </b>}{p.text}</p>
      ))}
    </div>
  );
}
