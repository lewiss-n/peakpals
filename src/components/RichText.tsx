import { Fragment } from "react";
import { boldParts, parseBlocks } from "@/lib/policy-format";

function Inline({ text }: { text: string }) {
  return <>{boldParts(text).map((p, i) => (p.bold ? <b key={i}>{p.text}</b> : <Fragment key={i}>{p.text}</Fragment>))}</>;
}

/** Renders the simple "## heading / - bullet / **bold**" text used by editable pages. Tokens like {{cancellation-policy}} are filled from `slots`. */
export function RichText({ body, slots = {} }: { body: string; slots?: Record<string, React.ReactNode> }) {
  return (
    <>
      {parseBlocks(body).map((b, i) => {
        if (b.type === "h") return <h2 key={i}><Inline text={b.text} /></h2>;
        if (b.type === "ul") return <ul key={i}>{b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}</ul>;
        if (b.type === "token") return <Fragment key={i}>{slots[b.name] ?? null}</Fragment>;
        return <p key={i}><Inline text={b.text} /></p>;
      })}
    </>
  );
}
