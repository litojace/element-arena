import { z } from "zod";

/**
 * The Terms page in force: the day it took effect ("2027-01-15"), or null
 * while there is none. Null: nothing asks players to agree, and nothing
 * links to the page (docs/coin-packs-store-drafts.md, "To publish it").
 * A new day, for a change that matters, asks everyone again.
 */
export const TERMS_VERSION: string | null = null;

/** GET: a TermsStanding. POST: a yes to the version in force. */
export const TERMS_API = "/api/account/terms";

/** Where a player stands: the version in force on the server (an installed
 * app may carry an older one) and the newest they agreed to. */
export const termsStandingSchema = z.object({
  version: z.string().nullable(),
  agreed: z.string().nullable(),
});
export type TermsStanding = z.infer<typeof termsStandingSchema>;
export const agreeTermsSchema = z.object({ version: z.string() }).strict();

/** Whether to ask this player. Versions are days, so they sort as text. */
export const termsDue = ({ version, agreed }: TermsStanding) =>
  version !== null && (agreed === null || agreed < version);
