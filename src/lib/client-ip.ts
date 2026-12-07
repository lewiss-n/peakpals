import "server-only";
import { headers } from "next/headers";

/**
 * The visitor's IP address, used for rate limits.
 * - Behind Nginx Proxy Manager (or the bundled Caddy), the proxy sets X-Real-IP from the real
 *   connection, overwriting anything the visitor sent, so it can't be faked.
 * - On Vercel, Vercel sets X-Forwarded-For itself.
 * - Otherwise we take the LAST X-Forwarded-For entry (added by the nearest proxy), never the first,
 *   which the visitor controls.
 */
export async function clientIp(): Promise<string> {
  const h = await headers();
  if (process.env.VERCEL) return (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const real = h.get("x-real-ip")?.trim();
  if (real) return real;
  const chain = (h.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return chain.at(-1) ?? "local";
}
