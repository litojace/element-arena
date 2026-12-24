/**
 * Friendship with the champions you meet in the story (docs/story/
 * 04-systems.md, section 2): each has three hearts, one a deed, and its
 * level is how many are won, in any order. Only stages the server saved as
 * won count, so no client step can raise one:
 *
 * 1 and 2. a stage cleared: the chapters' `friends` rows name it (types.ts);
 * 3. a Keeper stage cleared as that champion (with it beside you isn't
 *    enough: that win is often the first deed already).
 *
 * A level is worked out from saved progress and never stored by itself:
 * the stages won and the champions each was won with (`wonAs`). What is
 * stored is that a level was reached and paid, once, under its ref
 * (rewards.ts, "Nothing is paid twice").
 */
import type { CharacterId } from "../index.js";
import type { StoryProgress } from "./progress.js";
import { payoutOf, type StoryPayout } from "./rewards.js";
import { isWinStars } from "./star-goals.js";
import type { StoryCatalog, StoryFriendRow, StoryReward } from "./types.js";

export type FriendLevel = 1 | 2 | 3;
export const FRIEND_LEVELS: readonly FriendLevel[] = [1, 2, 3];
/** The third deed's heart (a Keeper beaten as it), as a bit. */
export const KEEPER_HEART = 0b100;
/** All three hearts. */
export const ALL_HEARTS = 0b111;

/**
 * What each level pays, once (docs/story/05-rewards.md, "Across the whole
 * story"): the shards go to that champion, not the one you played. Level
 * 1's Lobby lines and level 2's portrait are the client's to show.
 */
export const FRIENDSHIP_REWARDS: Readonly<Record<FriendLevel, StoryReward>> = {
  1: {},
  2: {},
  3: { shards: 30 },
};

/** The ref a friendship level is paid under. */
export const friendRef = (champion: CharacterId, level: FriendLevel) =>
  `friend:${champion}:${level}`;
/** The champion and level a payout's ref names, if it is a friendship's. */
export function friendOfRef(ref: string) {
  const found = /^friend:([a-z]+):([1-3])$/.exec(ref);
  return found
    ? { champion: found[1], level: Number(found[2]) as FriendLevel }
    : undefined;
}

/** A row's heart, as a bit: the first deed's 0b001, the second's 0b010. */
export const heartOf = (row: Pick<StoryFriendRow, "deed">) =>
  1 << (row.deed - 1);
/** How many hearts a set of heart bits holds: the friendship's level. */
export const heartCount = (hearts: number) =>
  FRIEND_LEVELS.filter((level) => (hearts >> (level - 1)) & 1).length;

/** Every champion with a friendship in these chapters, in story order. */
export const storyFriends = (catalog: StoryCatalog): CharacterId[] => [
  ...new Set(catalog.flatMap((c) => c.friends.map((f) => f.champion))),
];

/** The hearts (bits) `champion` has given, from saved progress. */
export function friendHearts(
  progress: StoryProgress,
  champion: CharacterId,
  catalog: StoryCatalog,
): number {
  const won = new Map(
    progress.stages.filter((s) => isWinStars(s.stars)).map((s) => [s.id, s]),
  );
  let hearts = 0;
  for (const chapter of catalog) {
    for (const row of chapter.friends)
      if (row.champion === champion && won.has(row.stage))
        hearts |= heartOf(row);
    for (const stage of chapter.stages) {
      const save = won.get(stage.id);
      if (stage.kind === "keeper" && save && save.wonAs?.includes(champion))
        hearts |= KEEPER_HEART;
    }
  }
  return hearts;
}

/** A friendship level as the database pays it, with whose shards they are. */
export interface FriendPayout extends StoryPayout {
  champion: CharacterId;
}

/**
 * The friendship levels `progress` has reached and not yet been paid: sent
 * with every stage won, so one missed (a chapter's rows changed) is paid at
 * the next win. The database pays each once.
 */
export function friendPayoutsDue(
  progress: StoryProgress,
  catalog: StoryCatalog,
): FriendPayout[] {
  const claimed = new Set(progress.claims);
  return storyFriends(catalog).flatMap((champion) => {
    const level = heartCount(friendHearts(progress, champion, catalog));
    return FRIEND_LEVELS.filter((n) => n <= level)
      .map((n) => ({
        ...payoutOf(friendRef(champion, n), FRIENDSHIP_REWARDS[n]),
        champion,
      }))
      .filter((p) => !claimed.has(p.ref));
  });
}
