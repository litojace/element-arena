/**
 * The accounts that get the story before it opens to players, besides the
 * admins (access.ts): STORY_EARLY_ACCOUNTS on the Render web service, the
 * owner's to set and to empty again after the opening
 * (docs/story-opening.md, "The order of the day"). Account ids with commas
 * or spaces between them; missing or empty: nobody. It gives the early story
 * and nothing else.
 *
 * Ids only, never an email or a name: anything else lets nobody in, and is
 * counted in the log at the start. The log never shows what was written.
 */
const ACCOUNT_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function readEarlyAccounts(setting: string | undefined): {
  ids: ReadonlySet<string>;
  /** How many entries aren't an account id. */
  notIds: number;
} {
  const entries = (setting ?? "")
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);
  const ids = entries.filter((entry) => ACCOUNT_ID.test(entry));
  return { ids: new Set(ids), notIds: entries.length - ids.length };
}

/** The setting now. */
export const earlyAccounts = (env = process.env) =>
  readEarlyAccounts(env.STORY_EARLY_ACCOUNTS).ids;

/** One line at the server's start, if the setting says anything: counts only. */
export function logEarlyAccounts(
  log: (event: string, details: Record<string, unknown>) => void,
  env = process.env,
) {
  const { ids, notIds } = readEarlyAccounts(env.STORY_EARLY_ACCOUNTS);
  if (!ids.size && !notIds) return;
  log("story-early-accounts", {
    accounts: ids.size,
    ...(notIds
      ? {
          problem: `${notIds} of STORY_EARLY_ACCOUNTS' entries are not account ids`,
        }
      : {}),
  });
}
