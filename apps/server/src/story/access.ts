/**
 * Who the story is open to, and which chapters: the one place that decides.
 *
 * - Everyone, once the switch is on (STORY_ENABLED, config.ts): the
 *   chapters the release list says are out (releases.ts).
 * - Before that, an admin account (the database's own word, `isAdmin`), to
 *   try the story before players do: every chapter the server has. The
 *   constant STORY_OPEN_TO_ADMINS (config.ts) turns that off.
 * - Before that too, the accounts a server setting names, none unless it is
 *   set (early-accounts.ts): the same early story, which they may begin at
 *   any chapter and any level, so that somebody with an hour can see all of
 *   it. Nothing else an admin has.
 *
 * Anyone else is answered as if the story weren't there. What is won early
 * is saved and paid as anyone's: on opening day those stages are won, and
 * pay nothing again.
 */
import type { Account } from "../../../../packages/shared/src/accounts.js";
import type { StoryRelease } from "../../../../packages/shared/src/story/releases.js";
import type { StoryConfig } from "./config.js";

/** A story someone may play: its chapters, and whether it is before the opening. */
export interface StoryAccess {
  releases: readonly StoryRelease[];
  early: boolean;
  /** Every chapter opens without the one before it, and at any level. */
  atOnce?: boolean;
}

/** Whoever asks for the story, as the account provider knows them. */
export type StoryPlayer = Pick<
  Account,
  "id" | "isAdmin" | "guest" | "suspended"
>;

export interface StoryDoor {
  /** Open to somebody: only then is a login worth reading. */
  readonly open: boolean;
  /** Open to every player. */
  readonly openToAll: boolean;
  /** This player's story; undefined: it isn't there for them. */
  forPlayer(player: StoryPlayer | undefined): StoryAccess | undefined;
  /** Every player's story; undefined: not open yet. */
  readonly everyones: StoryAccess | undefined;
  /** The story this account started a stage in: the early one, or every player's. */
  forStage(accountId: string, early: boolean): StoryAccess | undefined;
}

export function storyDoor(config: StoryConfig): StoryDoor {
  const everyone: StoryAccess | undefined = config.enabled
    ? { releases: config.releases, early: false }
    : undefined;
  const early: StoryAccess = {
    releases: config.catalog.map((chapter) => ({
      ...config.releases.find((r) => r.chapter === chapter.id),
      chapter: chapter.id,
      released: true,
    })),
    early: true,
  };
  const admins = config.openToAdmins ? early : undefined;
  const atOnce: StoryAccess = { ...early, atOnce: true };
  const isNamed = (id: string) => config.earlyAccounts.has(id);
  return {
    open: !!(everyone ?? admins) || config.earlyAccounts.size > 0,
    openToAll: !!everyone,
    everyones: everyone,
    forPlayer(player) {
      if (!player || player.guest || player.suspended) return everyone;
      if (isNamed(player.id)) return atOnce;
      return (player.isAdmin ? admins : undefined) ?? everyone;
    },
    forStage(accountId, wonEarly) {
      if (!wonEarly) return everyone;
      // (Taken off the list mid-fight: every player's, if it is open by then.)
      return isNamed(accountId) ? atOnce : (admins ?? everyone);
    },
  };
}
