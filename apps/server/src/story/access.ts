/**
 * Who the story is open to, and which chapters: the one place that decides.
 *
 * - Everyone, once the switch is on (STORY_ENABLED, config.ts): the
 *   chapters the release list says are out (releases.ts).
 * - Before that, an admin account (the database's own word, `isAdmin`), to
 *   try the story before players do: every chapter the server has. The
 *   constant STORY_OPEN_TO_ADMINS (config.ts) turns that off.
 *
 * Anyone else is answered as if the story weren't there. What an admin wins
 * early is saved and paid as anyone's: on opening day those stages are
 * won, and pay nothing again.
 */
import type { Account } from "../../../../packages/shared/src/accounts.js";
import type { StoryRelease } from "../../../../packages/shared/src/story/releases.js";
import type { StoryConfig } from "./config.js";

/** A story someone may play: its chapters, and whether it is before the opening. */
export interface StoryAccess {
  releases: readonly StoryRelease[];
  early: boolean;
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
  /** The story a stage was started in: the early one, or every player's. */
  forStage(early: boolean): StoryAccess | undefined;
}

export function storyDoor(config: StoryConfig): StoryDoor {
  const everyone: StoryAccess | undefined = config.enabled
    ? { releases: config.releases, early: false }
    : undefined;
  const admins: StoryAccess | undefined = config.openToAdmins
    ? {
        releases: config.catalog.map((chapter) => ({
          ...config.releases.find((r) => r.chapter === chapter.id),
          chapter: chapter.id,
          released: true,
        })),
        early: true,
      }
    : undefined;
  return {
    open: !!(everyone ?? admins),
    openToAll: !!everyone,
    forPlayer: (player) =>
      admins && player?.isAdmin && !player.guest && !player.suspended
        ? admins
        : everyone,
    forStage: (early) => (early ? admins : everyone),
  };
}
