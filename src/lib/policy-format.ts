/** Splits the policy into paragraphs; "Label: text" paragraphs get a bold label. */
export function policyParagraphs(body: string) {
  return body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => {
    const m = p.match(/^([^:\n]{2,80}):\s+([\s\S]+)$/);
    return m ? { label: m[1], text: m[2] } : { label: null, text: p };
  });
}

export type Block =
  | { type: "h"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "token"; name: string };

/**
 * Very small text format used for editable pages:
 * "## Heading", "- bullet", blank line between paragraphs, **bold**, and {{tokens}} on their own line.
 */
export function parseBlocks(body: string): Block[] {
  const out: Block[] = [];
  let para: string[] = [];
  let list: string[] | null = null;
  const flush = () => {
    if (para.length) { out.push({ type: "p", text: para.join(" ") }); para = []; }
    if (list) { out.push({ type: "ul", items: list }); list = null; }
  };
  for (const raw of body.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    const tok = line.match(/^\{\{([a-z0-9-]+)\}\}$/);
    if (tok) { flush(); out.push({ type: "token", name: tok[1] }); continue; }
    if (line.startsWith("## ") || line.startsWith("# ")) { flush(); out.push({ type: "h", text: line.replace(/^#+\s*/, "") }); continue; }
    if (/^[-*•]\s+/.test(line)) {
      if (para.length) { out.push({ type: "p", text: para.join(" ") }); para = []; }
      (list ??= []).push(line.replace(/^[-*•]\s+/, ""));
      continue;
    }
    if (list) { out.push({ type: "ul", items: list }); list = null; }
    para.push(line);
  }
  flush();
  return out;
}

/** Splits text on **bold** markers. */
export function boldParts(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((t) => (t.startsWith("**") && t.endsWith("**") ? { bold: true, text: t.slice(2, -2) } : { bold: false, text: t }));
}
