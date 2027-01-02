/**
 * Chapter 1, Stonewool Vale (Earth; the Keeper Cragmuff): its eight
 * stages and four star chests, from docs/story/03-chapter-1.md ("The
 * stages") and docs/story/05-rewards.md ("Each of chapters 1–7"), as on
 * claude/story-design at 6e31355 (21 Dec): the story review's trim cut T6
 * (the partner's duel) and S1 (the second wave stage), and T4's foes are
 * role Echoes. The ids of the stages kept stay as they were (a stage's
 * number on screen is its place on its trail: T7 reads "Stage 6").
 *
 * A draft until chapter 1 ships: no app reports story content yet, so
 * these rows can still change with the design. Once an app build that
 * reports `since` 1 has shipped, a row an app already draws changes only
 * under a new id (types.ts).
 *
 * The Encores' own numbers (`encore`, `encoreHealth`) hold the human-like
 * bot between 55% and 70% (scripts/balance/story-stages.ts, 22 Dec: before
 * with 72 games, now with 216 or more, three or four seeds pooled):
 *
 * | T1  | T2       | T3  | T4       | T5       | T7       | T8  | S2       |
 * | 64% | 17 → 59% | 62% | 14 → 62% | 24 → 62% | 97 → 67% | 58% | 89 → 66% |
 *
 * Its walking rewards (four side quests, the eight collectibles) and its
 * items (the Bestie title, the Stonewool frame, the stamp) come with the
 * region and the items (04-systems.md, Order: steps 6 and 9).
 */
import { STORY_ENTRANCE, STORY_FRAME } from "../../journey.js";
import { stickerPackOf } from "../../stickers.js";
import type { StoryChapter, StoryReward } from "../types.js";

/** A trail stage's first clear (05-rewards.md). */
const STAGE: StoryReward = { coins: 50, xp: 100, shards: 2 };
/** The Keeper (T8). */
/**
 * The title for beating the Keeper (title-tier.ts: Rare, source "story"):
 * the chapter ends with Cragmuff as a friend.
 */
export const C1_KEEPER_TITLE = "Cragmuff's Bestie";
const KEEPER: StoryReward = {
  coins: 150,
  xp: 200,
  shards: 8,
  titles: [{ id: C1_KEEPER_TITLE, since: 1 }],
};

export const CHAPTER_1: StoryChapter = {
  id: "c1",
  order: 1,
  element: "Earth",
  keeper: "grumblecrag",
  leads: ["wombolder", "terradon"],
  after: null,
  finale: "c1-t8",
  since: 1,
  stages: [
    {
      id: "c1-t1",
      trail: "main",
      follows: null,
      kind: "duel",
      place: { court: "sandstorm-canyon" },
      foes: [{ champion: "wombolder", level: "easy" }],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "round-above", health: 0.5 },
        { kind: "ultimate", times: 1 },
      ],
      after: [],
      encore: "hard",
      firstClear: STAGE,
      since: 1,
    },
    {
      id: "c1-t2",
      trail: "main",
      follows: null,
      kind: "ffa",
      place: { court: "crystal-hollow" },
      foes: [
        { champion: "pangrove", level: "easy", echo: true, encoreHealth: 0.8 },
        { champion: "terradon", level: "easy", echo: true, encoreHealth: 0.8 },
        { champion: "wombolder", level: "easy", echo: true, encoreHealth: 0.8 },
      ],
      rounds: 2,
      rules: [{ kind: "no-ultimate" }],
      goals: [
        { kind: "clear" },
        { kind: "every-round" },
        { kind: "all-kos-in-round" },
      ],
      after: ["c1-t1"],
      encore: "hard",
      firstClear: STAGE,
      since: 1,
    },
    {
      id: "c1-t3",
      trail: "main",
      follows: null,
      kind: "waves",
      place: { spireZone: 1 },
      // Waves of 1, 2 and 3: the design's 2, 3, 3 was cleared 35% of the
      // time by a Normal bot in the player's seat, 1, 2, 3 67%
      // (scripts/balance/story-stages.ts, 54 games, 19 Dec).
      foes: [
        { role: "front", level: "easy", echo: true, wave: 0 },
        { role: "caster", level: "easy", echo: true, wave: 1 },
        { role: "front", level: "easy", echo: true, wave: 1 },
        { role: "front", level: "easy", echo: true, wave: 2 },
        { role: "caster", level: "easy", echo: true, wave: 2 },
        { role: "skirmisher", level: "easy", echo: true, wave: 2 },
      ],
      goals: [
        { kind: "clear" },
        { kind: "no-down" },
        { kind: "last-wave-under", seconds: 25 },
      ],
      after: ["c1-t2"],
      encore: "hard",
      firstClear: STAGE,
      since: 1,
    },
    {
      id: "c1-t4",
      trail: "main",
      follows: null,
      kind: "teams",
      place: { court: "sandstorm-canyon" },
      // Role Echoes, not Wombolder again (the trim: Wombolder is a named
      // foe in 4 of the 8 stages).
      foes: [
        { role: "front", level: "easy", echo: true, encoreHealth: 0.9 },
        {
          role: "skirmisher",
          level: "easy",
          echo: true,
          encore: "normal",
          encoreHealth: 0.9,
        },
      ],
      allies: ["terradon"],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "ally-no-down", allies: ["terradon"] },
        { kind: "team-ultimates-in-round" },
      ],
      after: ["c1-t3"],
      encore: "hard",
      firstClear: STAGE,
      since: 1,
    },
    {
      id: "c1-t5",
      trail: "main",
      follows: null,
      kind: "teams",
      place: { court: "sandstorm-canyon" },
      foes: [
        {
          champion: "terradon",
          level: "normal",
          echo: true,
          encoreHealth: 0.75,
        },
        {
          champion: "wombolder",
          level: "normal",
          echo: true,
          encoreHealth: 0.75,
        },
      ],
      allies: ["pangrove"],
      rounds: 2,
      rules: [{ kind: "arcade", event: "meteor-mayhem" }],
      goals: [
        { kind: "clear" },
        { kind: "hazard-hits", most: 1 },
        { kind: "hazard-on-enemy", times: 3 },
      ],
      after: ["c1-t4"],
      encore: "hard",
      firstClear: STAGE,
      since: 1,
    },
    {
      id: "c1-t7",
      trail: "main",
      follows: null,
      kind: "ffa",
      place: { spireZone: 1 },
      foes: [
        // Rounds here are won on the circle, so hitting softer hardly eases
        // it: with both at Normal a newcomer's bot won 76%, with one at Easy
        // 87% (docs/balance-runs/story-easier.md).
        { role: "front", level: "easy", echo: true, encoreHealth: 1.5 },
        { role: "skirmisher", level: "normal", echo: true, encoreHealth: 1.5 },
      ],
      rules: [{ kind: "mutator", id: "crown" }],
      goals: [
        { kind: "clear" },
        { kind: "rounds-on-circle" },
        { kind: "under", seconds: 80 },
      ],
      after: ["c1-t5"],
      encore: "hard",
      firstClear: STAGE,
      since: 1,
    },
    {
      id: "c1-t8",
      trail: "main",
      follows: null,
      kind: "keeper",
      place: { raid: "grumblecrag" },
      foes: [],
      allies: ["wombolder", "terradon"],
      goals: [
        { kind: "clear" },
        { kind: "team-no-down" },
        { kind: "pillars", times: 3 },
      ],
      after: ["c1-t7"],
      encore: "hard",
      firstClear: KEEPER,
      since: 1,
    },
    {
      id: "c1-s2",
      trail: "side",
      follows: "c1-t4",
      kind: "elite",
      place: { spireZone: 1 },
      foes: [
        {
          champion: "wombolder",
          level: "normal",
          echo: true,
          borrows: "eruption",
          encoreHealth: 1.3,
        },
        {
          champion: "pangrove",
          level: "normal",
          echo: true,
          encoreHealth: 1.3,
        },
      ],
      goals: [
        { kind: "clear" },
        { kind: "dodge-borrowed" },
        { kind: "no-ultimate" },
      ],
      after: ["c1-t4"],
      encore: "hard",
      firstClear: STAGE,
      since: 1,
    },
  ],
  chests: [
    // A chest every 6 of the 24 stars, so a prize is never more than about
    // two stages away (docs/story-rewards.md; LEAD's go, 21 Dec): the
    // first comes on a plain first pass, with the chapter's comic stickers
    // (stickers.ts), the last at every star. Half the stars bring the
    // chapter's frame, every star its entrance (journey.ts, STORY_ITEMS):
    // prizes only Story mode gives.
    {
      stars: 6,
      reward: {
        coins: 60,
        items: [{ id: stickerPackOf("c1").item, since: 1 }],
      },
    },
    {
      stars: 12,
      reward: { coins: 100, items: [{ id: STORY_FRAME.id, since: 1 }] },
    },
    { stars: 18, reward: { coins: 140, shards: 10 } },
    {
      stars: 24,
      reward: { coins: 200, items: [{ id: STORY_ENTRANCE.id, since: 1 }] },
    },
  ],
  // The two leads' first hearts are the Keeper's stage. Terradon is in no
  // side stage since the trim, so its second is the team fight beside it.
  // Pangrove's second comes with the finale it helps lead.
  friends: [
    { champion: "wombolder", deed: 1, stage: "c1-t8" },
    { champion: "wombolder", deed: 2, stage: "c1-s2" },
    { champion: "terradon", deed: 1, stage: "c1-t8" },
    { champion: "terradon", deed: 2, stage: "c1-t4" },
    { champion: "pangrove", deed: 1, stage: "c1-t5" },
  ],
};
