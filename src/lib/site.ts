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
  // Contact and payment details. A value set in .env (SITE_EMAIL etc.) overrides the default here.
  email: env("SITE_EMAIL", "peakpalsadventures@gmail.com"),
  phone: env("SITE_PHONE", "0184 168 996"),
  whatsapp: env("SITE_WHATSAPP", "254184168996").replace(/\D/g, ""), // international format, digits only
  payment: {
    method: "M-Pesa Paybill",
    paybill: env("MPESA_PAYBILL", "[PAYBILL]"),
    account: "your booking reference",
  },
  // Footer social links. A value set in .env (INSTAGRAM_URL etc.) overrides the default here.
  socials: [
    { label: "Instagram", href: env("INSTAGRAM_URL", "https://www.instagram.com/peakpals_adventures/") },
    { label: "TikTok", href: env("TIKTOK_URL", "https://www.tiktok.com/@peakpals_adventures") },
    { label: "Facebook", href: env("FACEBOOK_URL", "https://www.facebook.com/profile.php?id=61593531405168") },
  ].filter((x) => x.href),
};

/** Details still on their placeholder values (logged as a warning when the server starts in production). */
export function placeholderDetails() {
  const out: string[] = [];
  if (site.payment.paybill.startsWith("[")) out.push("MPESA_PAYBILL");
  if (!process.env.SITE_URL?.startsWith("https://") && !process.env.VERCEL) out.push("SITE_URL (should be https://your-domain)");
  return out;
}
