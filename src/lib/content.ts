import { eq } from "drizzle-orm";
import { db, schema } from "./db";
import { site } from "./site";

export const POLICY_KEY = "cancellation-policy";
export const TERMS_KEY = "terms";
export const CONTENT_KEYS = [POLICY_KEY, TERMS_KEY] as const;
export type ContentKey = (typeof CONTENT_KEYS)[number];

export type Content = { title: string; body: string; updatedAt: Date | null; updatedBy?: string | null };
export type Policy = Content;

/** Marker in the terms text where the cancellation & refund policy is inserted. */
export const POLICY_TOKEN = "{{cancellation-policy}}";

/** Original texts, used until an admin saves their own version. */
export const DEFAULTS: Record<ContentKey, Content> = {
  [POLICY_KEY]: {
    title: "Peak Pals – Cancellation and Refund Policy",
    updatedAt: null,
    body: `Cancellations made at least 14 days before the event: The amount paid may be transferred to a subsequent Peak Pals event taking place within 30 days of the original event date.

Cancellations made between 7 and 13 days before the event: Participants shall be entitled to a 50% refund of the amount paid.

Cancellations made 48 hours or less before the event: No refund or transfer shall be permitted.

Transaction costs: All transaction costs associated with processing a refund shall be borne by the participant requesting the cancellation.

Late arrivals and no-shows: Participants who arrive late or fail to attend an event shall forfeit the entire amount paid.

Non-compliance: No refund shall be issued where a participant is denied participation for failure to comply with Peak Pals' rules and regulations, safety guidelines and/or minimum gear requirements.

By booking an event, participants acknowledge and agree to the terms of this policy.`,
  },
  [TERMS_KEY]: {
    title: "Terms & conditions",
    updatedAt: null,
    body: `These terms apply to every event booked with ${site.legalName} ("Peak Pals"). By booking, you accept them for yourself and everyone in your booking.

## Age requirement
All events are for participants aged **13 and over**. Participants aged 13 to 17 must have written consent from a parent or legal guardian, given during booking, and may be asked to attend with an adult.

## Bookings and payment
- Your spots are reserved when you submit a booking and confirmed once payment is received via ${site.payment.method}.
- Unpaid bookings may be released [X hours/days] before the event.
- Prices list exactly what is included (for example, park entry fees, transport or guides).

## Cancellations and changes
- If you cancel, the cancellation and refund policy below applies. You agree to it when you book.
- We may change or cancel an event for safety reasons, such as severe weather. If we cancel, you can move to another date or receive a full refund.

${POLICY_TOKEN}

## Fitness, health and safety
- Choose events that match your fitness. Each event is graded Easy, Moderate or Difficult.
- Tell us about any medical condition that may affect you on the day.
- Follow the instructions of guides and instructors at all times, and stay with the group.
- Outdoor activities carry risks. [Liability wording to be confirmed with your advocate and insurer.]

## Photos and videos
We photograph and film our events. We only publish images of participants who gave photo consent when booking. You can withdraw consent at any time by emailing ${site.email}.

## Respect for nature
We follow Leave No Trace principles: stay on trails, carry out all litter and respect wildlife, local communities and park rules.`,
  },
};

export const DEFAULT_POLICY = DEFAULTS[POLICY_KEY];

export async function getContent(key: ContentKey): Promise<Content> {
  try {
    const [row] = await db.select().from(schema.siteContent).where(eq(schema.siteContent.key, key)).limit(1);
    return row ? { title: row.title, body: row.body, updatedAt: row.updatedAt, updatedBy: row.updatedBy } : DEFAULTS[key];
  } catch {
    return DEFAULTS[key];
  }
}

export const getPolicy = () => getContent(POLICY_KEY);
export const getTerms = () => getContent(TERMS_KEY);
