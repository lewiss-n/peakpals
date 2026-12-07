function env(name: string, fallback: string) {
  const v = process.env[name]?.trim();
  return v ? v : fallback;
}

/** Business details shown across the site. Edit these before launch. */
export const site = {
  name: "Peak Pals Adventures",
  legalName: "Peak Pals Adventures Ltd", // registered company name, used in legal text and the footer
  tagline: "Conquer your peak",
  url: process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
  city: "Nairobi, Kenya",
  // Contact and payment details. Set these in .env for production (see .env.production.example).
  email: env("SITE_EMAIL", "hello@peakpals.co.ke"),
  phone: env("SITE_PHONE", "+254 700 000 000"),
  whatsapp: env("SITE_WHATSAPP", "254700000000").replace(/\D/g, ""), // international format, digits only
  payment: {
    method: "M-Pesa Paybill",
    paybill: env("MPESA_PAYBILL", "[PAYBILL]"),
    account: "your booking reference",
  },
  // Only links that are set are shown in the footer.
  socials: [
    { label: "Instagram", href: env("INSTAGRAM_URL", "") },
    { label: "TikTok", href: env("TIKTOK_URL", "") },
    { label: "Facebook", href: env("FACEBOOK_URL", "") },
  ].filter((x) => x.href),
};

/** Details still on their placeholder values (logged as a warning when the server starts in production). */
export function placeholderDetails() {
  const out: string[] = [];
  if (!process.env.MPESA_PAYBILL) out.push("MPESA_PAYBILL");
  if (!process.env.SITE_PHONE) out.push("SITE_PHONE");
  if (!process.env.SITE_WHATSAPP) out.push("SITE_WHATSAPP");
  if (!process.env.SITE_EMAIL) out.push("SITE_EMAIL");
  if (!process.env.SITE_URL?.startsWith("https://") && !process.env.VERCEL) out.push("SITE_URL (should be https://your-domain)");
  return out;
}
