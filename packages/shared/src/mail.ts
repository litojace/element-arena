import { z } from "zod";

/**
 * System mail: notices and gifts from the team, in the chat's System tab
 * (migration 20261217120000_system_mail.sql, docs/system-mail.md).
 *
 * A mail goes to everyone (one row, read by every account until it
 * expires, accounts made later included) or to one account. Its gift is
 * claimed once per account, on the server. The team writes the title and
 * body in one language; the game shows them as written, never as HTML.
 */

/** Limits the database checks too (arena_mail's columns). */
export const MAIL_LIMITS = {
  titleMin: 3,
  titleMax: 60,
  bodyMin: 1,
  bodyMax: 1000,
  /** Expiry: 1 hour to 60 days. */
  hoursMin: 1,
  hoursMax: 24 * 60,
  /** One mail's ceilings, a guard against a typo (an extra zero); send
   *  two mails to give more (LEAD, 16 Dec). */
  coinsMax: 50_000,
  shardsMax: 500,
  itemsMax: 10,
  titlesMax: 3,
  /** Claimed or expired mail stays listed this long. */
  historyDays: 30,
  /** The most a player's list returns. */
  listMax: 50,
} as const;

/**
 * The languages a mail may carry besides English (the game's other five,
 * apps/client/src/i18n). English is the mail's own title and body, shown
 * to anyone whose language has none.
 */
export const MAIL_LANGS = ["es", "vi", "zh-Hans", "ja", "ko"] as const;
export type MailLang = (typeof MAIL_LANGS)[number];
/** One language's title and body, written by the team. */
export const mailTextSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(MAIL_LIMITS.titleMin)
      .max(MAIL_LIMITS.titleMax),
    body: z.string().trim().min(MAIL_LIMITS.bodyMin).max(MAIL_LIMITS.bodyMax),
  })
  .strict();
export const mailTranslationsSchema = z
  .object(
    Object.fromEntries(
      MAIL_LANGS.map((l) => [l, mailTextSchema.optional()]),
    ) as {
      [L in MailLang]: z.ZodOptional<typeof mailTextSchema>;
    },
  )
  .strict();
export type MailTranslations = z.infer<typeof mailTranslationsSchema>;

/** A mail's title and body in this language, or its English. */
export function mailText(
  mail: { title: string; body: string; translations?: MailTranslations },
  locale: string,
): { title: string; body: string } {
  const own = (
    mail.translations as
      Record<string, { title: string; body: string } | undefined> | undefined
  )?.[locale];
  return own ?? { title: mail.title, body: mail.body };
}

export const MAIL_AUDIENCES = ["all", "player"] as const;
export type MailAudience = (typeof MAIL_AUDIENCES)[number];

/** What a mail gives; every part optional, the team's choice per mail. */
export const mailGiftSchema = z
  .object({
    coins: z.number().int().min(1).max(MAIL_LIMITS.coinsMax).optional(),
    /** Void Shards belong to one champion (arena_mythic_shards). */
    shards: z
      .object({
        champion: z.string().min(1).max(40),
        amount: z.number().int().min(1).max(MAIL_LIMITS.shardsMax),
      })
      .strict()
      .optional(),
    /** Shop item ids (arena_shop_items). */
    items: z
      .array(z.string().min(1).max(80))
      .max(MAIL_LIMITS.itemsMax)
      .optional(),
    /** Title ids (arena_titles). */
    titles: z.array(z.string().uuid()).max(MAIL_LIMITS.titlesMax).optional(),
  })
  .strict();
export type MailGift = z.infer<typeof mailGiftSchema>;

/** True when the gift gives anything at all. */
export function giftIsEmpty(gift: MailGift | null | undefined): boolean {
  return (
    !gift ||
    (!gift.coins &&
      !gift.shards &&
      !(gift.items?.length ?? 0) &&
      !(gift.titles?.length ?? 0))
  );
}

/** An admin sends a mail (POST /api/admin/mail). */
export const sendMailSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(MAIL_LIMITS.titleMin)
      .max(MAIL_LIMITS.titleMax),
    body: z.string().trim().min(MAIL_LIMITS.bodyMin).max(MAIL_LIMITS.bodyMax),
    gift: mailGiftSchema.nullable(),
    audience: z.enum(MAIL_AUDIENCES),
    /** The one account, for audience "player". */
    playerId: z.string().uuid().nullable(),
    /**
     * Everyone: also accounts made after it is sent, until it expires.
     * Off by default: a maintenance gift is for the players who were here.
     */
    includeNew: z.boolean().default(false),
    /** The team's translations (optional; English is the fallback). */
    translations: mailTranslationsSchema.default({}),
    hours: z.number().int().min(MAIL_LIMITS.hoursMin).max(MAIL_LIMITS.hoursMax),
  })
  .strict()
  .refine((m) => (m.audience === "player") === (m.playerId !== null), {
    message: "Choose one player for a personal mail, none for everyone",
    path: ["playerId"],
  })
  .refine((m) => m.audience === "all" || !m.includeNew, {
    message: "Only mail to everyone can include new accounts",
    path: ["includeNew"],
  });
export type SendMail = z.infer<typeof sendMailSchema>;

const namedItem = z.object({
  id: z.string(),
  name: z.string(),
  slot: z.string().nullable().optional(),
});
const namedTitle = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string().nullable().optional(),
});
const shardGift = z.object({ champion: z.string(), amount: z.number().int() });

/**
 * A gift's parts with their names, as the database returns them. `owned`:
 * this account already has that item or title (claiming leaves it as it
 * is, nothing in its place: the row says "already yours").
 */
export const mailGiftViewSchema = z.object({
  coins: z.number().int().optional(),
  shards: shardGift.optional(),
  items: z
    .array(namedItem.extend({ owned: z.boolean().optional() }))
    .optional(),
  titles: z
    .array(namedTitle.extend({ owned: z.boolean().optional() }))
    .optional(),
});
export type MailGiftView = z.infer<typeof mailGiftViewSchema>;

/**
 * Exactly what a claim gave (arena_mail_claim): shards stop at what the
 * champion's Mythical still needs, and an item or title the player already
 * had is listed by name in `alreadyOwned`, not given again.
 */
export const mailGivenSchema = z.object({
  coins: z.number().int(),
  shards: shardGift.nullable(),
  items: z.array(namedItem),
  titles: z.array(namedTitle),
  alreadyOwned: z.array(z.string()),
});
export type MailGiven = z.infer<typeof mailGivenSchema>;

/** One mail in a player's System tab. */
export const mailSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  body: z.string(),
  /** By language (MAIL_LANGS): mailText() picks the player's. */
  translations: z
    .record(z.string(), z.object({ title: z.string(), body: z.string() }))
    .default({}),
  gift: mailGiftViewSchema.nullable(),
  createdAt: z.string(),
  expiresAt: z.string(),
  /** The team ended it early: shown as expired. */
  ended: z.boolean(),
  read: z.boolean(),
  claimedAt: z.string().nullable(),
  /** What the claim gave (null before it). */
  given: mailGivenSchema.nullable(),
});
export type Mail = z.infer<typeof mailSchema>;

export const mailboxSchema = z.object({
  mail: z.array(mailSchema),
  /** Server time, so expiry reads right on a phone whose clock is off. */
  now: z.string(),
});
export type Mailbox = z.infer<typeof mailboxSchema>;

export const mailReadSchema = z
  .object({
    ids: z.array(z.number().int().positive()).min(1).max(MAIL_LIMITS.listMax),
  })
  .strict();
export const mailClaimSchema = z
  .object({ id: z.number().int().positive() })
  .strict();

/** A mail's state as the player sees it. */
export type MailState = "claimable" | "claimed" | "expired" | "notice";
export function mailState(mail: Mail, now: number): MailState {
  if (mail.claimedAt) return "claimed";
  if (mail.ended || Date.parse(mail.expiresAt) <= now) return "expired";
  return mail.gift && !giftIsEmpty(viewAsGift(mail.gift))
    ? "claimable"
    : "notice";
}
function viewAsGift(view: MailGiftView): MailGift {
  return {
    coins: view.coins,
    shards: view.shards,
    items: view.items?.map((i) => i.id),
    titles: view.titles?.map((t) => t.id),
  };
}
/**
 * The badge's count: unread mail, plus read mail whose gift still waits.
 * A mail counts once.
 */
export function mailUnseen(mail: readonly Mail[], now: number): number {
  return mail.filter((m) => {
    const state = mailState(m, now);
    if (state === "expired" || state === "claimed") return false;
    return !m.read || state === "claimable";
  }).length;
}

/** What a gift can hold, for the admin form (GET /api/admin/mail/catalog). */
export const mailCatalogSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      kind: z.string(),
      slot: z.string().nullable(),
      champion: z.string().nullable(),
      active: z.boolean(),
    }),
  ),
  titles: z.array(
    z.object({ id: z.string(), name: z.string(), color: z.string() }),
  ),
  champions: z.array(z.string()),
});
export type MailCatalog = z.infer<typeof mailCatalogSchema>;

/** A mail in the admin list (GET /api/admin/mail). */
export const adminMailSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  body: z.string(),
  translations: z
    .record(z.string(), z.object({ title: z.string(), body: z.string() }))
    .default({}),
  gift: mailGiftViewSchema.nullable(),
  audience: z.enum(MAIL_AUDIENCES),
  player: z.string().nullable(),
  includeNew: z.boolean(),
  ref: z.string().nullable(),
  by: z.string().nullable(),
  createdAt: z.string(),
  expiresAt: z.string(),
  endedAt: z.string().nullable(),
  reach: z.number().int(),
  read: z.number().int(),
  claimed: z.number().int(),
});
export type AdminMail = z.infer<typeof adminMailSchema>;
