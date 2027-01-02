import { BATTLE_CARDS } from "./cards/battle.js";
import { CHAMPIONS_CARDS } from "./cards/champions.js";
import { COURTS_CARDS } from "./cards/courts.js";
import { FIRST_STEPS_CARDS } from "./cards/first-steps.js";
import { FRIENDS_CARDS } from "./cards/friends.js";
import { PLAZA_CARDS } from "./cards/plaza.js";
import { RAIDS_CARDS } from "./cards/raids.js";
import { SPIRE_CARDS } from "./cards/spire.js";
import { STORY_CARDS } from "./cards/story.js";
import type {
  AchievementCard,
  AchievementMilestone,
  AchievementSectionGift,
} from "./types.js";

/**
 * Every achievement of version 2.0, one file a section (cards/). Nothing here
 * grants a second copy of a reward: `today` names what another part of the
 * game already gives for that deed, `gift` is new. Secret ones are the game
 * server's alone (docs/achievements-server.md, "Secrets").
 */
export const ACHIEVEMENTS: readonly AchievementCard[] = [
  ...FIRST_STEPS_CARDS,
  ...BATTLE_CARDS,
  ...COURTS_CARDS,
  ...CHAMPIONS_CARDS,
  ...RAIDS_CARDS,
  ...SPIRE_CARDS,
  ...STORY_CARDS,
  ...PLAZA_CARDS,
  ...FRIENDS_CARDS,
];

/**
 * Gifts for a number of medals. The five approved on 2 January keep their
 * coins and things to wear; the three between them give no coins. The last is
 * Mythical because its count can't be reached by time alone: it also asks
 * for the Spire's summit and every boss beaten solo without going down. It
 * leaves 20 medals over, so nobody needs the ones that want many players
 * (a cup, the top ranks); secrets count toward it, never against it.
 */
export const ACHIEVEMENT_MILESTONES: readonly AchievementMilestone[] = [
  { medals: 10, tier: "common", title: "Shelf Starter", coins: 200 },
  {
    medals: 30,
    tier: "rare",
    title: "Medal Magnet",
    coins: 300,
    item: { slot: "frame", id: "trophy-shelf-frame" },
  },
  {
    medals: 55,
    tier: "rare",
    title: "Running Out of Shelf",
    coins: 0,
    item: { slot: "stickers", id: "stickers-medal-moods" },
  },
  {
    medals: 85,
    tier: "epic",
    title: "Overachiever",
    coins: 500,
    item: { slot: "entrance", id: "winners-podium-entrance" },
  },
  {
    medals: 115,
    tier: "epic",
    title: "Certified Show-Off",
    coins: 0,
    item: { slot: "pet-look", id: "pet-quillpup-parade-day" },
  },
  {
    medals: 150,
    tier: "legendary",
    title: "Main Character",
    coins: 1000,
    item: { slot: "aura", id: "champions-belt-aura" },
  },
  {
    medals: 180,
    tier: "legendary",
    title: "Museum Piece",
    coins: 0,
    item: { slot: "frame", id: "museum-piece-frame" },
  },
  {
    medals: 205,
    tier: "mythic",
    title: "Nothing Left to Prove",
    coins: 2000,
    item: { slot: "victory", id: "hall-of-fame-victory" },
    needs: ["spire-climb", "boss-solo"],
  },
];

/**
 * A whole section finished: a title with a design of its own and a frame in
 * the section's theme. None is Mythical, whatever its hardest medal is: of the
 * new titles only the last milestone's is (owner, 2 Jan 2027).
 */
export const ACHIEVEMENT_SECTION_GIFTS: readonly AchievementSectionGift[] = [
  {
    section: "first-steps",
    tier: "epic",
    coins: 0,
    titles: ["Ready for Anything"],
    items: ["packed-bag-frame"],
  },
  {
    section: "battle",
    tier: "legendary",
    coins: 0,
    titles: ["Undisputed"],
    items: ["undisputed-frame"],
  },
  {
    section: "courts",
    tier: "epic",
    coins: 0,
    titles: ["Home Everywhere"],
    items: ["eight-courts-frame"],
  },
  {
    section: "champions",
    tier: "legendary",
    coins: 0,
    titles: ["The Whole Crew"],
    items: ["whole-crew-frame"],
  },
  {
    section: "raids",
    tier: "legendary",
    coins: 0,
    titles: ["The Bosses' Boss"],
    items: ["seven-bosses-frame"],
  },
  {
    section: "spire",
    tier: "legendary",
    coins: 0,
    titles: ["Above the Clouds"],
    items: ["above-the-clouds-frame"],
  },
  {
    section: "story",
    tier: "legendary",
    coins: 0,
    titles: ["Knows It by Heart"],
    items: ["storybook-frame"],
  },
  {
    section: "plaza",
    tier: "legendary",
    coins: 0,
    titles: ["Mayor of the Plaza"],
    items: ["plaza-mayor-frame"],
  },
  {
    section: "friends",
    tier: "legendary",
    coins: 0,
    titles: ["Heart of the Party"],
    items: ["heart-of-the-party-frame"],
  },
];

/** Titles that are no achievement, and why: kept by whoever has them. */
export const TITLES_NOT_COUNTED: Readonly<Record<string, string>> = {
  Founder: "bought",
  "Gilded Cragbreaker": "luck: one raid in twenty",
  Sprout: "the rank everybody starts at",
  "Ray of Sunshine": "a kindness rank: honors have their own cards",
  "Everybody's Favorite": "a kindness rank: honors have their own cards",
};
