/**
 * Chapter 3, Inkwell Gardens (Shadow; the Keeper Inkpurr): its eight stages
 * and four star chests, from docs/story/chapter-3.md ("Build list") and
 * docs/story/05-rewards.md, as on claude/story-design at d743892a (22 Dec).
 * T3 and T6 were cut from the design; the others keep their ids (a stage's
 * number on screen is its place on its trail).
 *
 * A draft until chapter 3 ships (types.ts: a row an app already draws
 * changes only under a new id).
 *
 * Still to come, with the change that makes it: the knockout finish (24
 * stars).
 */
import { STORY_FRAMES } from "../../journey.js";
import { stickerPackOf } from "../../stickers.js";
import { KEEPER_TITLES } from "../keeper-titles.js";
import type { StoryChapter, StoryReward } from "../types.js";

/** The story content that first carries chapter 3 (releases.ts). */
const SINCE = 3;
/** A trail stage's first clear (05-rewards.md). */
const STAGE: StoryReward = { coins: 50, xp: 100, shards: 2 };
/** The Keeper (T8). */
const KEEPER: StoryReward = {
  coins: 150,
  xp: 200,
  shards: 8,
  titles: [{ id: KEEPER_TITLES.c3.title, since: SINCE }],
};

export const CHAPTER_3: StoryChapter = {
  id: "c3",
  order: 3,
  element: "Shadow",
  keeper: "gloomshade",
  leads: ["duskveil", "shadopus"],
  after: "c2",
  finale: "c3-t8",
  since: SINCE,
  stages: [
    {
      id: "c3-t1",
      trail: "main",
      follows: null,
      kind: "duel",
      place: { court: "neon-rooftop" },
      foes: [
        { champion: "duskveil", level: "easy", health: 0.8, encoreHealth: 0.8 },
      ],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "under", seconds: 120 },
        { kind: "skill-hits", skill: "ghostfire", most: 1 },
      ],
      after: [],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c3-t2",
      trail: "main",
      follows: null,
      kind: "ffa",
      place: { court: "crystal-hollow" },
      foes: [
        {
          champion: "duskveil",
          level: "easy",
          health: 0.7,
          encoreHealth: 0.75,
          echo: true,
        },
        {
          champion: "shadopus",
          level: "easy",
          health: 0.7,
          encoreHealth: 0.75,
          echo: true,
        },
        {
          champion: "mystowl",
          level: "easy",
          health: 0.7,
          encoreHealth: 0.75,
          echo: true,
        },
      ],
      rounds: 3,
      rules: [{ kind: "mutator", id: "random" }],
      goals: [
        { kind: "clear" },
        { kind: "round-elements", times: 3 },
        { kind: "round-above", health: 0.8 },
      ],
      after: ["c3-t1"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c3-t4",
      trail: "main",
      follows: null,
      kind: "teams",
      place: { court: "neon-rooftop" },
      foes: [
        { champion: "mystowl", level: "normal", encoreHealth: 0.8, echo: true },
        { champion: "lumoth", level: "normal", encoreHealth: 0.8, echo: true },
      ],
      allies: ["shadopus"],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "ally-no-down", allies: ["shadopus"] },
        { kind: "under", seconds: 35 },
      ],
      after: ["c3-t2"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c3-t5",
      trail: "main",
      follows: null,
      kind: "teams",
      place: { court: "crystal-hollow" },
      foes: [
        {
          champion: "shadopus",
          level: "normal",
          encoreHealth: 0.65,
          echo: true,
        },
        { champion: "duskveil", level: "easy", encoreHealth: 0.65, echo: true },
      ],
      allies: ["mystowl"],
      rounds: 2,
      rules: [{ kind: "no-ultimate" }],
      goals: [
        { kind: "clear" },
        { kind: "every-round" },
        { kind: "round-above", health: 0.7 },
      ],
      after: ["c3-t4"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c3-t7",
      trail: "main",
      follows: null,
      kind: "elite",
      place: { spireZone: 3 },
      foes: [
        // Two against one: easy, so its lesson is the hands.
        {
          champion: "duskveil",
          level: "easy",
          health: 0.8,
          encoreHealth: 0.6,
          echo: true,
          borrows: "hands",
        },
        {
          champion: "shadopus",
          level: "easy",
          health: 0.8,
          encoreHealth: 0.6,
          echo: true,
        },
      ],
      goals: [
        { kind: "clear" },
        { kind: "dodge-borrowed" },
        { kind: "under", seconds: 50 },
      ],
      after: ["c3-t5"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c3-t8",
      trail: "main",
      follows: null,
      kind: "keeper",
      place: { raid: "gloomshade" },
      foes: [],
      allies: ["duskveil", "shadopus"],
      goals: [
        { kind: "clear" },
        { kind: "pillars", times: 3 },
        { kind: "keeper-feat" },
      ],
      after: ["c3-t7"],
      encore: "hard",
      firstClear: KEEPER,
      since: SINCE,
    },
    {
      id: "c3-s1",
      trail: "side",
      follows: "c3-t2",
      kind: "waves",
      place: { spireZone: 3 },
      foes: [
        { role: "front", level: "normal", health: 0.9, echo: true, wave: 0 },
        {
          role: "skirmisher",
          level: "normal",
          health: 0.9,
          echo: true,
          wave: 1,
        },
        { role: "front", level: "normal", health: 0.9, echo: true, wave: 2 },
        { role: "caster", level: "normal", health: 0.9, echo: true, wave: 2 },
        { role: "caster", level: "normal", health: 0.9, echo: true, wave: 3 },
        {
          role: "skirmisher",
          level: "normal",
          health: 0.9,
          echo: true,
          wave: 3,
        },
      ],
      goals: [
        { kind: "clear" },
        { kind: "no-down" },
        { kind: "champion-of", ids: ["duskveil", "lumoth"] },
      ],
      after: ["c3-t2"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c3-s2",
      trail: "side",
      follows: "c3-t4",
      kind: "teams",
      place: { court: "neon-rooftop" },
      foes: [
        { champion: "you", level: "normal", encoreHealth: 0.85, echo: true },
        {
          champion: "mystowl",
          level: "normal",
          encoreHealth: 0.85,
          echo: true,
        },
      ],
      allies: ["shadopus"],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "ally-no-down", allies: ["shadopus"] },
        { kind: "all-kos-in-round" },
      ],
      after: ["c3-t4"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
  ],
  chests: [
    // The chapter's comic stickers (stickers.ts), on a plain first pass.
    {
      stars: 6,
      reward: {
        coins: 60,
        items: [{ id: stickerPackOf("c3").item, since: SINCE }],
      },
    },
    {
      stars: 12,
      reward: {
        coins: 100,
        items: [{ id: STORY_FRAMES.c3.id, since: SINCE }],
      },
    },
    { stars: 18, reward: { coins: 140, shards: 10 } },
    { stars: 24, reward: { coins: 200 } },
  ],
  // The leads' first hearts are the Keeper's stage. Duskveil's second is the
  // one stage where it is itself, not an Echo.
  friends: [
    { champion: "duskveil", deed: 1, stage: "c3-t8" },
    { champion: "duskveil", deed: 2, stage: "c3-t1" },
    { champion: "shadopus", deed: 1, stage: "c3-t8" },
    { champion: "shadopus", deed: 2, stage: "c3-s2" },
  ],
};
