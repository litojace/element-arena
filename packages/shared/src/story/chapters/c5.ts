/**
 * Chapter 5, "Main Character" (Light; the Keeper Prismell): its eight
 * stages and four star chests, from docs/story/chapter-5.md ("The rows")
 * and docs/story/05-rewards.md, as on claude/story-design at 22 Dec 2026.
 * There is no T7: a stage's number on screen is its place on its trail.
 *
 * A draft until chapter 5 ships (types.ts says what may change after). Its
 * knockout finish joins its row once it is in the game: a row never names a
 * reward an app can't give.
 */
import { STORY_FRAMES } from "../../journey.js";
import { stickerPackOf } from "../../stickers.js";
import { KEEPER_TITLES } from "../keeper-titles.js";
import type { StoryChapter, StoryReward } from "../types.js";

/** The content version that first carries this chapter (releases.ts). */
const SINCE = 5;
/** A trail stage's first clear (05-rewards.md). */
const STAGE: StoryReward = { coins: 50, xp: 100, shards: 2 };
/** The Keeper (T8). */
const KEEPER: StoryReward = {
  coins: 150,
  xp: 200,
  shards: 8,
  titles: [{ id: KEEPER_TITLES.c5.title, since: SINCE }],
};

export const CHAPTER_5: StoryChapter = {
  id: "c5",
  order: 5,
  element: "Light",
  keeper: "prismatail",
  leads: ["lumoth", "sunbara"],
  after: "c4",
  finale: "c5-t8",
  since: SINCE,
  stages: [
    {
      id: "c5-t1",
      trail: "main",
      follows: null,
      kind: "duel",
      place: { court: "classic" },
      foes: [
        {
          champion: "lumoth",
          level: "normal",
          health: 0.6,
          encoreHealth: 0.67,
        },
      ],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "under", seconds: 90 },
        { kind: "skill-hits", skill: "eyespot-flash", most: 0, inRound: true },
      ],
      after: [],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c5-t2",
      trail: "main",
      follows: null,
      kind: "teams",
      place: { court: "tide-pools" },
      foes: [
        {
          champion: "halcyra",
          level: "normal",
          health: 0.8,
          echo: true,
          encore: "normal",
          encoreHealth: 1.22,
        },
        {
          champion: "lumoth",
          level: "normal",
          health: 0.8,
          echo: true,
          encore: "normal",
          encoreHealth: 1.22,
        },
      ],
      allies: ["sunbara"],
      rounds: 2,
      rules: [{ kind: "mutator", id: "glass" }],
      goals: [
        { kind: "clear" },
        { kind: "ally-no-down", allies: ["sunbara"] },
        { kind: "round-above", health: 0.7 },
      ],
      after: ["c5-t1"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c5-t3",
      trail: "main",
      follows: null,
      kind: "waves",
      place: { spireZone: 5 },
      foes: [
        {
          champion: "lumoth",
          level: "normal",
          echo: true,
          wave: 0,
          encoreHealth: 0.62,
        },
        {
          champion: "lumoth",
          level: "normal",
          echo: true,
          wave: 1,
          encoreHealth: 0.62,
        },
        {
          champion: "lumoth",
          level: "normal",
          echo: true,
          wave: 1,
          encoreHealth: 0.62,
        },
        {
          champion: "lumoth",
          level: "normal",
          echo: true,
          wave: 2,
          encoreHealth: 0.62,
        },
        {
          champion: "lumoth",
          level: "normal",
          echo: true,
          wave: 2,
          encoreHealth: 0.62,
        },
        {
          champion: "lumoth",
          level: "normal",
          echo: true,
          wave: 2,
          encoreHealth: 0.62,
        },
      ],
      goals: [
        { kind: "clear" },
        { kind: "no-down" },
        { kind: "last-wave-under", seconds: 25 },
      ],
      after: ["c5-t2"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c5-t4",
      trail: "main",
      follows: null,
      kind: "ffa",
      place: { court: "classic" },
      // One of the three at Easy: with all at Normal, a Normal bot in the
      // player's seat won 14% of its tries (docs/balance-runs/story-slope.md).
      foes: [
        {
          champion: "halcyra",
          level: "normal",
          health: 0.65,
          encoreHealth: 0.6,
        },
        {
          champion: "lumoth",
          level: "normal",
          health: 0.65,
          encoreHealth: 0.6,
        },
        {
          champion: "sunbara",
          level: "easy",
          health: 0.65,
          echo: true,
          encoreHealth: 0.6,
        },
      ],
      rounds: 2,
      rules: [{ kind: "mutator", id: "orbs" }],
      goals: [
        { kind: "clear" },
        { kind: "every-round" },
        { kind: "orbs-taken", times: 4, inRound: true },
      ],
      after: ["c5-t3"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c5-t5",
      trail: "main",
      follows: null,
      kind: "elite",
      place: { spireZone: 5 },
      foes: [
        {
          champion: "halcyra",
          level: "normal",
          echo: true,
          borrows: "lances",
          encoreHealth: 1.7,
        },
        { champion: "sunbara", level: "normal", echo: true, encoreHealth: 1.7 },
      ],
      allies: ["sunbara"],
      goals: [
        { kind: "clear" },
        { kind: "dodge-borrowed" },
        { kind: "no-dash" },
      ],
      after: ["c5-t4"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c5-t6",
      trail: "main",
      follows: null,
      kind: "duel",
      place: { court: "tide-pools" },
      // The design's Hard was a wall for a newcomer at any damage and health
      // (docs/balance-runs/story-easier.md): Normal here, Hard in its Encore.
      foes: [
        {
          champion: "halcyra",
          level: "normal",
          health: 0.6,
          encoreHealth: 0.7,
        },
      ],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "under", seconds: 100 },
        { kind: "skill-hits", skill: "focus-shot", most: 0, inRound: true },
      ],
      after: ["c5-t5"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c5-t8",
      trail: "main",
      follows: null,
      kind: "keeper",
      place: { raid: "prismatail" },
      foes: [],
      allies: ["lumoth", "halcyra"],
      goals: [
        { kind: "clear" },
        { kind: "team-no-down" },
        { kind: "first-try" },
      ],
      after: ["c5-t6"],
      encore: "hard",
      firstClear: KEEPER,
      since: SINCE,
    },
    {
      id: "c5-s2",
      trail: "side",
      follows: "c5-t6",
      kind: "ffa",
      place: { court: "tide-pools" },
      foes: [
        {
          champion: "shadopus",
          level: "normal",
          health: 0.6,
          echo: true,
          encoreHealth: 0.75,
        },
        {
          champion: "glacelle",
          level: "normal",
          health: 0.6,
          echo: true,
          encoreHealth: 0.75,
        },
        {
          champion: "auralynx",
          level: "normal",
          health: 0.6,
          echo: true,
          encoreHealth: 0.75,
        },
      ],
      rounds: 3,
      rules: [{ kind: "mutator", id: "random" }],
      goals: [
        { kind: "clear" },
        { kind: "round-above", health: 0.5 },
        { kind: "ultimate", times: 3 },
      ],
      after: ["c5-t6"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
  ],
  chests: [
    {
      stars: 6,
      reward: {
        coins: 60,
        items: [{ id: stickerPackOf("c5").item, since: SINCE }],
      },
    },
    {
      stars: 12,
      reward: {
        coins: 100,
        items: [{ id: STORY_FRAMES.c5.id, since: SINCE }],
      },
    },
    { stars: 18, reward: { coins: 140, shards: 10 } },
    { stars: 24, reward: { coins: 200 } },
  ],
  // Lumoth's first heart is the Keeper's stage; Sunbara, who isn't there,
  // gives both where it fights beside you as itself. Halcyra has both here
  // too, though it leads no chapter yet.
  friends: [
    { champion: "lumoth", deed: 1, stage: "c5-t8" },
    { champion: "lumoth", deed: 2, stage: "c5-t1" },
    { champion: "sunbara", deed: 1, stage: "c5-t2" },
    { champion: "sunbara", deed: 2, stage: "c5-t5" },
    { champion: "halcyra", deed: 1, stage: "c5-t8" },
    { champion: "halcyra", deed: 2, stage: "c5-t6" },
  ],
};
