/**
 * Chapter 2, Pearlwater Shallows (Water; the Keeper Tidelotl): its eight
 * stages and four star chests, from docs/story/chapter-2.md ("Build list")
 * and docs/story/05-rewards.md, as on claude/story-design at ededcfe7e
 * (22 Dec). T6 and T7 were cut from the design; the others keep their ids
 * (a stage's number on screen is its place on its trail).
 *
 * A draft until chapter 2 ships (types.ts: a row an app already draws
 * changes only under a new id).
 *
 * Still to come, with the change that makes it: the knockout finish (24
 * stars).
 */
import { STORY_FRAMES } from "../../journey.js";
import { stickerPackOf } from "../../stickers.js";
import { KEEPER_TITLES } from "../keeper-titles.js";
import type { StoryChapter, StoryReward } from "../types.js";
import { inEncore } from "./in-encore.js";

/** The story content that first carries chapter 2 (releases.ts). */
const SINCE = 2;
/** A trail stage's first clear (05-rewards.md). */
const STAGE: StoryReward = { coins: 50, xp: 100, shards: 2 };
/** The Keeper (T8). */
const KEEPER: StoryReward = {
  coins: 150,
  xp: 200,
  shards: 8,
  titles: [{ id: KEEPER_TITLES.c2.title, since: SINCE }],
};

export const CHAPTER_2: StoryChapter = {
  id: "c2",
  order: 2,
  element: "Water",
  keeper: "tidewyrm",
  leads: ["tidefin", "glacelle"],
  after: "c1",
  finale: "c2-t8",
  since: SINCE,
  stages: [
    {
      id: "c2-t1",
      trail: "main",
      follows: null,
      kind: "duel",
      place: { court: "tide-pools" },
      foes: inEncore(0.8, [{ champion: "tidefin", level: "easy" }]),
      rounds: 2,
      rules: [{ kind: "mutator", id: "quick" }],
      goals: [
        { kind: "clear" },
        { kind: "under", seconds: 70 },
        { kind: "hazard-on-enemy", times: 1 },
      ],
      after: [],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c2-t2",
      trail: "main",
      follows: null,
      kind: "teams",
      place: { court: "tide-pools" },
      foes: inEncore(0.6, [
        { champion: "tidefin", level: "normal", health: 0.65, echo: true },
        { champion: "mossloth", level: "easy", health: 0.65, echo: true },
      ]),
      allies: ["glacelle"],
      rounds: 2,
      rules: [{ kind: "mutator", id: "rush" }],
      goals: [
        { kind: "clear" },
        { kind: "every-round" },
        { kind: "bank-gems", times: 3 },
      ],
      after: ["c2-t1"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c2-t3",
      trail: "main",
      follows: null,
      kind: "waves",
      place: { spireZone: 2 },
      foes: inEncore(1.15, [
        { role: "front", level: "easy", health: 0.6, echo: true, wave: 0 },
        { role: "front", level: "easy", health: 0.6, echo: true, wave: 1 },
        { role: "caster", level: "easy", health: 0.6, echo: true, wave: 1 },
        { role: "front", level: "normal", health: 0.6, echo: true, wave: 2 },
        { role: "caster", level: "normal", health: 0.6, echo: true, wave: 2 },
        {
          role: "skirmisher",
          level: "normal",
          health: 0.6,
          echo: true,
          wave: 2,
        },
      ]),
      rules: [{ kind: "mutator", id: "speed" }],
      goals: [
        { kind: "clear" },
        { kind: "no-down" },
        { kind: "each-wave-under", seconds: 32 },
      ],
      after: ["c2-t2"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c2-t4",
      trail: "main",
      follows: null,
      kind: "ffa",
      place: { court: "frostbite-lake" },
      foes: inEncore(1.1, [
        { champion: "glacelle", level: "easy" },
        { champion: "pangrove", level: "easy", echo: true },
      ]),
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "every-round" },
        { kind: "round-from-below", health: 0.8 },
      ],
      after: ["c2-t3"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c2-t5",
      trail: "main",
      follows: null,
      kind: "elite",
      place: { spireZone: 2 },
      foes: inEncore(1.7, [
        {
          champion: "glacelle",
          level: "hard",
          echo: true,
          borrows: "bubbles",
        },
        { champion: "tidefin", level: "normal", echo: true },
      ]),
      allies: ["tidefin"],
      goals: [
        { kind: "clear" },
        { kind: "no-down" },
        { kind: "answer-borrowed", times: 9 },
      ],
      after: ["c2-t4"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c2-t8",
      trail: "main",
      follows: null,
      kind: "keeper",
      place: { raid: "tidewyrm" },
      foes: [],
      allies: ["tidefin", "glacelle"],
      goals: [
        { kind: "clear" },
        { kind: "pillars", times: 5 },
        { kind: "skill-hits", skill: "riptide-wave", most: 3 },
      ],
      after: ["c2-t5"],
      encore: "hard",
      firstClear: KEEPER,
      since: SINCE,
    },
    // S2 before S1: a side stage's number on screen is its place here, and
    // the trail passes S2 first (catalog.ts, sidesOutOfOrder).
    {
      id: "c2-s2",
      trail: "side",
      follows: "c2-t2",
      kind: "waves",
      place: { spireZone: 2 },
      foes: inEncore(1.4, [
        { role: "front", level: "easy", health: 0.65, echo: true, wave: 0 },
        { role: "caster", level: "easy", health: 0.65, echo: true, wave: 1 },
        { role: "front", level: "easy", health: 0.65, echo: true, wave: 2 },
        {
          role: "skirmisher",
          level: "easy",
          health: 0.65,
          echo: true,
          wave: 2,
        },
        { role: "front", level: "easy", health: 0.65, echo: true, wave: 3 },
        { role: "caster", level: "easy", health: 0.65, echo: true, wave: 3 },
      ]),
      rules: [{ kind: "mutator", id: "orbs" }],
      goals: [
        { kind: "clear" },
        { kind: "each-wave-under", seconds: 40 },
        { kind: "orbs-taken", times: 7 },
      ],
      after: ["c2-t2"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c2-s1",
      trail: "side",
      follows: "c2-t4",
      kind: "teams",
      place: { court: "tide-pools" },
      foes: inEncore(0.75, [
        { champion: "terradon", level: "normal", echo: true },
        { champion: "wombolder", level: "normal", echo: true },
      ]),
      allies: ["mossloth"],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "ally-no-down", allies: ["mossloth"] },
        { kind: "team-ultimates-in-round" },
      ],
      after: ["c2-t4"],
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
        items: [{ id: stickerPackOf("c2").item, since: SINCE }],
      },
    },
    {
      stars: 12,
      reward: {
        coins: 100,
        items: [{ id: STORY_FRAMES.c2.id, since: SINCE }],
      },
    },
    { stars: 18, reward: { coins: 140, shards: 10 } },
    { stars: 24, reward: { coins: 200 } },
  ],
  // The leads' first hearts are the Keeper's stage. Mossloth's second comes
  // with the finale.
  friends: [
    { champion: "tidefin", deed: 1, stage: "c2-t8" },
    { champion: "tidefin", deed: 2, stage: "c2-t5" },
    { champion: "glacelle", deed: 1, stage: "c2-t8" },
    { champion: "glacelle", deed: 2, stage: "c2-t2" },
    { champion: "mossloth", deed: 1, stage: "c2-s1" },
  ],
};
