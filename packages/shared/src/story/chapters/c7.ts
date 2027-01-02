/**
 * Chapter 7, Coilworks (Electric; the Keepers Fizz and Crackle, the Storm
 * Twins): its eight stages and four star chests, from docs/story/chapter-7.md
 * ("Build list") and docs/story/05-rewards.md, as on claude/story-design at
 * d743892 (22 Dec). There is no T3: the design's trim cut it, and the ids
 * kept stay as they were (a stage's number on screen is its place on its
 * trail).
 *
 * A draft until chapter 7 ships (types.ts: a row an app already draws
 * changes only under a new id).
 *
 * The Encores (22 Dec): each foe plays at Hard unless its row says otherwise.
 * `encore` and `encoreHealth` are measured to 55 to 70% wins for a human-like
 * bot (72 games a stage, scripts/balance/story-stages.ts; before
 * these it won 15 to 50%). The Keeper's are in
 * apps/server/src/story/keepers/storm-twins.ts.
 *
 * The Twins' knockout finish (24 stars) joins its row once it is in the
 * game: a row never names a reward an app can't give.
 */
import { STORY_FRAMES } from "../../journey.js";
import { stickerPackOf } from "../../stickers.js";
import { KEEPER_TITLES } from "../keeper-titles.js";
import type { StoryChapter, StoryReward } from "../types.js";

/** The story content that first carries chapter 7 (releases.ts). */
const SINCE = 7;
/** A trail stage's first clear (05-rewards.md). */
const STAGE: StoryReward = { coins: 50, xp: 100, shards: 2 };
/** The Keepers (T8). */
const KEEPER: StoryReward = {
  coins: 150,
  xp: 200,
  shards: 8,
  titles: [{ id: KEEPER_TITLES.c7.title, since: SINCE }],
};

export const CHAPTER_7: StoryChapter = {
  id: "c7",
  order: 7,
  element: "Electric",
  keeper: "storm-twins",
  leads: ["coilemur", "voltkit"],
  after: "c6",
  finale: "c7-t8",
  since: SINCE,
  stages: [
    {
      id: "c7-t1",
      trail: "main",
      follows: null,
      kind: "duel",
      place: { court: "neon-rooftop" },
      foes: [
        {
          champion: "voltkit",
          level: "normal",
          health: 0.6,
          encoreHealth: 0.75,
        },
      ],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "round-above", health: 0.5 },
        { kind: "under", seconds: 70 },
      ],
      after: [],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c7-t2",
      trail: "main",
      follows: null,
      kind: "ffa",
      place: { court: "conductor-ring" },
      foes: [
        { champion: "voltkit", level: "normal", health: 0.6, echo: true },
        {
          champion: "coilemur",
          level: "normal",
          health: 0.6,
          encore: "normal",
          echo: true,
        },
        {
          champion: "auralynx",
          level: "normal",
          health: 0.6,
          encore: "normal",
          echo: true,
        },
      ],
      rounds: 2,
      rules: [
        { kind: "arcade", event: "ultimate-overload" },
        { kind: "mutator", id: "speed" },
      ],
      goals: [
        { kind: "clear" },
        { kind: "every-round" },
        { kind: "ultimate", times: 4 },
      ],
      after: ["c7-t1"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c7-t4",
      trail: "main",
      follows: null,
      kind: "teams",
      place: { court: "neon-rooftop" },
      foes: [
        { champion: "auralynx", level: "normal", encore: "normal", echo: true },
        { champion: "tidefin", level: "normal", echo: true },
      ],
      allies: ["coilemur"],
      rounds: 2,
      rules: [{ kind: "mutator", id: "turbo" }],
      goals: [
        { kind: "clear" },
        { kind: "ally-no-down", allies: ["coilemur"] },
        // The design's three rails never happened: none of 162 games with an
        // Easy, a human-like or a Hard bot in the player's seat, none of
        // which aims for it; one did in 20 to 31% of them (22 Dec).
        { kind: "hazard-on-enemy", times: 1 },
      ],
      after: ["c7-t2"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c7-t5",
      trail: "main",
      follows: null,
      kind: "elite",
      place: { spireZone: 7 },
      foes: [
        {
          champion: "coilemur",
          level: "normal",
          encoreHealth: 0.9,
          echo: true,
          borrows: "polarity",
        },
        { champion: "voltkit", level: "normal", encoreHealth: 0.9, echo: true },
      ],
      allies: ["voltkit"],
      goals: [
        { kind: "clear" },
        { kind: "dodge-borrowed" },
        { kind: "answer-borrowed", times: 3 },
      ],
      after: ["c7-t4"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c7-t6",
      trail: "main",
      follows: null,
      kind: "teams",
      place: { court: "conductor-ring" },
      // The lesson: two captains, one moment. At Normal (captain.ts). In the
      // Encore only Voltkit plays at Hard: with both there a human-like bot
      // won 7% of its games.
      foes: [
        {
          champion: "auralynx",
          level: "normal",
          encore: "normal",
          encoreHealth: 0.85,
          echo: true,
          captain: true,
        },
        {
          champion: "voltkit",
          level: "normal",
          encoreHealth: 0.85,
          echo: true,
          captain: true,
        },
      ],
      allies: ["coilemur"],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "ally-no-down", allies: ["coilemur"] },
        { kind: "kos-within", kos: 2, seconds: 5 },
      ],
      after: ["c7-t5"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c7-t7",
      trail: "main",
      follows: null,
      kind: "waves",
      place: { spireZone: 7 },
      // The last wave at Hard, as designed, was cleared 6% of the time by a
      // Normal bot in the player's seat and 69% by a human-like one (54
      // games each, 22 Dec); at Normal, 26% (768 games) and 92% (384 games)
      // (27 Dec, scripts/balance/story-stages.ts). Now at 0.8 of their health,
      // 34% and 91% (1 Jan, docs/balance-runs/story-slope.md).
      foes: [
        {
          role: "front",
          level: "normal",
          health: 0.8,
          encore: "normal",
          echo: true,
          wave: 0,
        },
        {
          role: "skirmisher",
          level: "normal",
          health: 0.8,
          encore: "normal",
          echo: true,
          wave: 0,
        },
        {
          role: "caster",
          level: "normal",
          health: 0.8,
          encore: "normal",
          echo: true,
          wave: 1,
        },
        {
          role: "front",
          level: "normal",
          health: 0.8,
          encore: "normal",
          echo: true,
          wave: 1,
        },
        { role: "front", level: "normal", health: 0.8, echo: true, wave: 2 },
        { role: "caster", level: "normal", health: 0.8, echo: true, wave: 2 },
        {
          role: "skirmisher",
          level: "normal",
          health: 0.8,
          echo: true,
          wave: 2,
        },
      ],
      goals: [
        { kind: "clear" },
        { kind: "no-down" },
        { kind: "kos-within", kos: 2, seconds: 2 },
      ],
      after: ["c7-t6"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c7-t8",
      trail: "main",
      follows: null,
      kind: "keeper",
      place: { raid: "storm-twins" },
      foes: [],
      allies: ["coilemur", "voltkit"],
      goals: [
        { kind: "clear" },
        { kind: "pillars", times: 3 },
        { kind: "first-try" },
      ],
      after: ["c7-t7"],
      encore: "hard",
      firstClear: KEEPER,
      since: SINCE,
    },
    {
      id: "c7-s2",
      trail: "side",
      follows: "c7-t4",
      kind: "ffa",
      place: { court: "conductor-ring" },
      foes: [
        {
          champion: "coilemur",
          level: "normal",
          health: 0.6,
          encoreHealth: 0.7,
          echo: true,
        },
        {
          champion: "cindrake",
          level: "normal",
          health: 0.6,
          encoreHealth: 0.7,
          echo: true,
        },
        {
          champion: "wombolder",
          level: "normal",
          health: 0.6,
          encoreHealth: 0.7,
          echo: true,
        },
      ],
      rounds: 2,
      rules: [{ kind: "mutator", id: "giants" }],
      goals: [
        { kind: "clear" },
        { kind: "every-round" },
        { kind: "kos-within", kos: 2, seconds: 3 },
      ],
      after: ["c7-t4"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
  ],
  // A chest every 6 of the 24 stars, as every chapter's (c1.ts).
  chests: [
    {
      stars: 6,
      reward: {
        coins: 60,
        items: [{ id: stickerPackOf("c7").item, since: SINCE }],
      },
    },
    {
      stars: 12,
      reward: {
        coins: 100,
        items: [{ id: STORY_FRAMES.c7.id, since: SINCE }],
      },
    },
    { stars: 18, reward: { coins: 140, shards: 10 } },
    { stars: 24, reward: { coins: 200 } },
  ],
  // Both leads' first heart is the Keepers' stage; the second, where each
  // is the one beside you. (Auralynx, here only as an Echo, gives its
  // second in the finale.)
  friends: [
    { champion: "coilemur", deed: 1, stage: "c7-t8" },
    { champion: "coilemur", deed: 2, stage: "c7-t6" },
    { champion: "voltkit", deed: 1, stage: "c7-t8" },
    { champion: "voltkit", deed: 2, stage: "c7-t5" },
  ],
};
