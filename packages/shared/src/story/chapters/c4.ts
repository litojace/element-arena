/**
 * Chapter 4, the Dozy Heights (Psychic; the Keeper Snoozaku): its eight
 * stages and four star chests, from docs/story/chapter-4.md ("The stages")
 * and docs/story/05-rewards.md, as on claude/story-design at 21 Dec 2026.
 * There is no T3: the design's trim cut it, and the ids kept stay as they
 * were (a stage's number on screen is its place on its trail).
 *
 * Every foe is Easy, where the design says Normal, and three stages have a
 * foe less (T4, T7, S1): at the design's rows an Easy bot in the player's
 * seat cleared 6 to 28% of them. As here it clears 51 to 93%, a Normal one
 * 56 to 97% (scripts/balance/story-stages.ts, 216 games each, 23 Dec). The
 * Encores' health is tuned the same way: a skilled player's hands win 56 to
 * 70% of each. The tables are in docs/story-chapter-4.md.
 *
 * A draft until chapter 4 ships (types.ts says what may change after). The
 * 24-star chest's own prize joins its row once it is in the game: a row
 * never names a reward an app can't give.
 */
import { STORY_FRAMES } from "../../journey.js";
import { stickerPackOf } from "../../stickers.js";
import { KEEPER_TITLES } from "../keeper-titles.js";
import type { StoryChapter, StoryReward } from "../types.js";
import { inEncore } from "./in-encore.js";

/** The content version that first carries this chapter (releases.ts). */
const SINCE = 4;
/** A trail stage's first clear (05-rewards.md). */
const STAGE: StoryReward = { coins: 50, xp: 100, shards: 2 };
/** The Keeper (T8). */
const KEEPER: StoryReward = {
  coins: 150,
  xp: 200,
  shards: 8,
  titles: [{ id: KEEPER_TITLES.c4.title, since: SINCE }],
};

export const CHAPTER_4: StoryChapter = {
  id: "c4",
  order: 4,
  element: "Psychic",
  keeper: "somnara",
  leads: ["astrabun", "mystowl"],
  after: "c3",
  finale: "c4-t8",
  since: SINCE,
  stages: [
    {
      id: "c4-t1",
      trail: "main",
      follows: null,
      kind: "duel",
      place: { court: "shifting-ruins" },
      foes: [{ champion: "astrabun", level: "easy" }],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "under", seconds: 60 },
        { kind: "skill-hits", skill: "full-moon", most: 0 },
      ],
      after: [],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c4-t2",
      trail: "main",
      follows: null,
      kind: "teams",
      place: { court: "shifting-ruins" },
      foes: [
        { champion: "astrabun", level: "easy", encore: "normal", echo: true },
        {
          champion: "auralynx",
          level: "easy",
          encoreHealth: 0.75,
          echo: true,
        },
      ],
      allies: ["mystowl"],
      rounds: 2,
      rules: [{ kind: "arcade", event: "ultimate-overload" }],
      goals: [
        { kind: "clear" },
        { kind: "every-round" },
        { kind: "ultimate", times: 6 },
      ],
      after: ["c4-t1"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c4-t4",
      trail: "main",
      follows: null,
      kind: "ffa",
      place: { court: "ember-forge" },
      foes: inEncore(1.15, [
        { champion: "astrabun", level: "easy", echo: true },
        { champion: "mystowl", level: "easy", echo: true },
      ]),
      rounds: 2,
      rules: [{ kind: "mutator", id: "giants" }],
      goals: [
        { kind: "clear" },
        { kind: "hazard-hits", most: 0 },
        { kind: "champion-of", ids: ["mystowl", "astrabun"] },
      ],
      after: ["c4-t2"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c4-t5",
      trail: "main",
      follows: null,
      kind: "elite",
      place: { spireZone: 4 },
      foes: inEncore(0.75, [
        { champion: "mystowl", level: "easy", echo: true, borrows: "stars" },
        { champion: "astrabun", level: "easy", echo: true },
      ]),
      goals: [
        { kind: "clear" },
        { kind: "dodge-borrowed" },
        { kind: "skill-hits", skill: "third-eye-ray", most: 1 },
      ],
      after: ["c4-t4"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c4-t6",
      trail: "main",
      follows: null,
      kind: "duel",
      place: { court: "shifting-ruins" },
      foes: inEncore(0.85, [{ champion: "mystowl", level: "easy" }]),
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "round-above", health: 0.5 },
        { kind: "no-ultimate" },
      ],
      after: ["c4-t5"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c4-t7",
      trail: "main",
      follows: null,
      kind: "waves",
      place: { spireZone: 4 },
      foes: inEncore(0.8, [
        { role: "front", level: "easy", echo: true, wave: 0 },
        { role: "skirmisher", level: "easy", echo: true, wave: 1 },
        { role: "caster", level: "easy", echo: true, wave: 1 },
        { role: "front", level: "easy", echo: true, wave: 2 },
        { role: "skirmisher", level: "easy", echo: true, wave: 2 },
        { role: "front", level: "easy", echo: true, wave: 3 },
        { role: "caster", level: "easy", echo: true, wave: 3 },
      ]),
      rules: [{ kind: "escort", body: "mortar" }],
      goals: [
        { kind: "clear" },
        { kind: "escort-above", health: 0.5 },
        { kind: "last-wave-under", seconds: 20 },
      ],
      after: ["c4-t6"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c4-t8",
      trail: "main",
      follows: null,
      kind: "keeper",
      place: { raid: "somnara" },
      foes: [],
      allies: ["astrabun", "mystowl"],
      goals: [
        { kind: "clear" },
        { kind: "pillars", times: 6 },
        { kind: "keeper-feat" },
      ],
      after: ["c4-t7"],
      encore: "hard",
      firstClear: KEEPER,
      since: SINCE,
    },
    {
      id: "c4-s1",
      trail: "side",
      follows: "c4-t4",
      kind: "waves",
      place: { spireZone: 4 },
      foes: inEncore(0.7, [
        { role: "skirmisher", level: "easy", echo: true, wave: 0 },
        { role: "caster", level: "easy", echo: true, wave: 1 },
        { role: "front", level: "easy", echo: true, wave: 2 },
        { role: "caster", level: "easy", echo: true, wave: 3 },
        { role: "skirmisher", level: "easy", echo: true, wave: 3 },
        { role: "front", level: "easy", echo: true, wave: 4 },
        { role: "caster", level: "easy", echo: true, wave: 4 },
      ]),
      rules: [{ kind: "mutator", id: "turbo" }],
      goals: [
        { kind: "clear" },
        { kind: "no-down" },
        { kind: "ultimate", times: 6 },
      ],
      after: ["c4-t4"],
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
        items: [{ id: stickerPackOf("c4").item, since: SINCE }],
      },
    },
    {
      stars: 12,
      reward: {
        coins: 100,
        items: [{ id: STORY_FRAMES.c4.id, since: SINCE }],
      },
    },
    { stars: 18, reward: { coins: 140, shards: 10 } },
    { stars: 24, reward: { coins: 200 } },
  ],
  // The leads' first hearts are the Keeper's stage; their second, the duel
  // where each is itself, not an Echo. Auralynx's second comes with the finale.
  friends: [
    { champion: "astrabun", deed: 1, stage: "c4-t8" },
    { champion: "astrabun", deed: 2, stage: "c4-t1" },
    { champion: "mystowl", deed: 1, stage: "c4-t8" },
    { champion: "mystowl", deed: 2, stage: "c4-t6" },
    { champion: "auralynx", deed: 1, stage: "c4-t2" },
  ],
};
