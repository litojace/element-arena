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
  /** One gift's ceilings, a guard against a typo (an extra zero or three). */
  coinsMax: 100_000,
  shardsMax: 750,
  itemsMax: 10,
  titlesMax: 3,
  /** Claimed or expired mail stays listed this long. */
  historyDays: 30,
  /** The most a player's list returns. */
  listMax: 50,
} as const;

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
    hours: z.number().int().min(MAIL_LIMITS.hoursMin).max(MAIL_LIMITS.hoursMax),
  })
  .strict()
  .refine((m) => (m.audience === "player") === (m.playerId !== null), {
    message: "Choose one player for a personal mail, none for everyone",
    path: ["playerId"],
  });
export type SendMail = z.infer<typeof sendMailSchema>;

/** A gift's parts with their names, as the database returns them. */
export const mailGiftViewSchema = z.object({
  coins: z.number().int().optional(),
  shards: z
    .object({ champion: z.string(), amount: z.number().int() })
    .optional(),
  items: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        slot: z.string().nullable().optional(),
      }),
    )
    .optional(),
  titles: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        color: z.string().nullable().optional(),
      }),
    )
    .optional(),
});
export type MailGiftView = z.infer<typeof mailGiftViewSchema>;

/** One mail in a player's System tab. */
export const mailSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  body: z.string(),
  gift: mailGiftViewSchema.nullable(),
  createdAt: z.string(),
  expiresAt: z.string(),
  /** The team ended it early: shown as expired. */
  ended: z.boolean(),
  read: z.boolean(),
  claimedAt: z.string().nullable(),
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

/** What a claim actually gave (shards stop at the Mythical's need). */
export const mailClaimResultSchema = z.object({
  coins: z.number().int(),
  shards: z.number().int(),
  items: z.number().int(),
  titles: z.number().int(),
});
export type MailClaimResult = z.infer<typeof mailClaimResultSchema>;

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
