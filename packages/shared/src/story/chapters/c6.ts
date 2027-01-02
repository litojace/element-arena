/**
 * Chapter 6, "Come Down" (Fire; the Keeper Lumiwick): its eight stages and
 * four star chests, from docs/story/chapter-6.md ("Build list") and
 * docs/story/05-rewards.md, as on claude/story-design at 22 Dec 2026. There
 * is no T3 or T6: a stage's number on screen is its place on its trail.
 *
 * Measured with the balance bots (scripts/balance/story-stages.ts, 22 Dec),
 * and changed from the document where a stage was a wall or a star was free
 * or out of reach:
 *
 * - T5's third star was every round won on the circle. The foes walk into it
 *   all round, so nobody was alone on it for more than 2 s of the 18 (0 of
 *   20 games). It asks for a round of your own knockouts and a healthy one.
 * - T7 with Pyranda's Echo at Normal: a Normal bot won 21% of 56. At Easy, 29%
 *   of 126 (the human-like bot 97%).
 * - T8's four braziers came with every win (the bot lights 6 to 13): eight.
 * - S1's waves of 2, 2, 3: a Normal bot won 0 of 20. As 1, 2, 2, 37% of 126
 *   (the human-like bot 97%).
 * - S2's nine Mortars in a round were never reached (3 at most): one in the
 *   whole stage, 42% of the human-like bot's games.
 *
 * The Encores' own numbers (`encore`, `encoreHealth`) hold the human-like
 * bot between 55% and 70% (22 Dec: before with 72 games, now with 72 to 216):
 *
 * | T1       | T2       | T4       | T5       | T7       | T8  | S1       | S2       |
 * | 53 → 69% | 24 → 64% | 31 → 58% | 83 → 60% | 19 → 62% | 57% | 74 → 59% | 33 → 65% |
 *
 * A draft until chapter 6 ships (types.ts says what may change after).
 */
import { STORY_FRAMES } from "../../journey.js";
import { stickerPackOf } from "../../stickers.js";
import { KEEPER_TITLES } from "../keeper-titles.js";
import type { StoryChapter, StoryReward } from "../types.js";

/** The content version that first carries this chapter (releases.ts). */
const SINCE = 6;
/** A trail stage's first clear (05-rewards.md). */
const STAGE: StoryReward = { coins: 50, xp: 100, shards: 2 };
/** The Keeper (T8). */
const KEEPER: StoryReward = {
  coins: 150,
  xp: 200,
  shards: 8,
  titles: [{ id: KEEPER_TITLES.c6.title, since: SINCE }],
};

export const CHAPTER_6: StoryChapter = {
  id: "c6",
  order: 6,
  element: "Fire",
  keeper: "emberwing",
  leads: ["pyranda", "cindrake"],
  after: "c5",
  finale: "c6-t8",
  since: SINCE,
  stages: [
    {
      id: "c6-t1",
      trail: "main",
      follows: null,
      kind: "duel",
      place: { court: "sandstorm-canyon" },
      foes: [
        {
          champion: "pyranda",
          level: "normal",
          health: 0.6,
          encoreHealth: 0.92,
        },
      ],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "round-above", health: 0.5 },
        {
          kind: "skill-hits",
          skill: "chestnut-mortar",
          most: 0,
          inRound: true,
        },
      ],
      after: [],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c6-t2",
      trail: "main",
      follows: null,
      kind: "teams",
      place: { court: "sandstorm-canyon" },
      foes: [
        {
          champion: "pyranda",
          level: "normal",
          echo: true,
          encoreHealth: 0.68,
        },
        { champion: "lumoth", level: "normal", echo: true, encoreHealth: 0.68 },
      ],
      allies: ["cindrake"],
      rounds: 2,
      rules: [{ kind: "arcade", event: "meteor-mayhem" }],
      goals: [
        { kind: "clear" },
        { kind: "ally-no-down", allies: ["cindrake"] },
        { kind: "hazard-hits", most: 0 },
      ],
      after: ["c6-t1"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c6-t4",
      trail: "main",
      follows: null,
      kind: "teams",
      place: { court: "crystal-hollow" },
      foes: [
        {
          champion: "cindrake",
          level: "normal",
          health: 0.75,
          echo: true,
          encoreHealth: 0.82,
        },
        {
          champion: "lumoth",
          level: "normal",
          health: 0.75,
          echo: true,
          encoreHealth: 0.82,
        },
      ],
      allies: ["pyranda"],
      rounds: 2,
      rules: [{ kind: "mutator", id: "rush" }],
      goals: [
        { kind: "clear" },
        { kind: "every-round" },
        { kind: "bank-gems", times: 3, kept: true },
      ],
      after: ["c6-t2"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c6-t5",
      trail: "main",
      follows: null,
      kind: "ffa",
      place: { court: "sky-terrace" },
      foes: [
        { champion: "lumoth", level: "normal", echo: true, encoreHealth: 1.3 },
        {
          champion: "cindrake",
          level: "normal",
          echo: true,
          encoreHealth: 1.3,
        },
      ],
      rounds: 2,
      rules: [{ kind: "arcade", event: "crown-chase" }],
      goals: [
        { kind: "clear" },
        { kind: "all-kos-in-round" },
        { kind: "round-above", health: 0.6 },
      ],
      after: ["c6-t4"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c6-t7",
      trail: "main",
      follows: null,
      kind: "elite",
      place: { spireZone: 6 },
      foes: [
        { champion: "cindrake", level: "normal", echo: true, borrows: "dive" },
        { champion: "pyranda", level: "easy", echo: true, encore: "normal" },
      ],
      goals: [
        { kind: "clear" },
        { kind: "dodge-borrowed" },
        { kind: "answer-borrowed", times: 3 },
      ],
      after: ["c6-t5"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c6-t8",
      trail: "main",
      follows: null,
      kind: "keeper",
      place: { raid: "emberwing" },
      foes: [],
      allies: ["pyranda", "cindrake"],
      goals: [
        { kind: "clear" },
        { kind: "pillars", times: 8 },
        { kind: "keeper-feat" },
      ],
      after: ["c6-t7"],
      encore: "hard",
      firstClear: KEEPER,
      since: SINCE,
    },
    {
      id: "c6-s1",
      trail: "side",
      follows: "c6-t2",
      kind: "waves",
      place: { spireZone: 6 },
      foes: [
        {
          role: "skirmisher",
          level: "normal",
          echo: true,
          wave: 0,
          encoreHealth: 1.25,
        },
        {
          role: "front",
          level: "normal",
          echo: true,
          wave: 1,
          encoreHealth: 1.25,
        },
        {
          role: "caster",
          level: "normal",
          echo: true,
          wave: 1,
          encoreHealth: 1.25,
        },
        {
          role: "front",
          level: "hard",
          echo: true,
          wave: 2,
          encoreHealth: 1.25,
        },
        {
          role: "skirmisher",
          level: "hard",
          echo: true,
          wave: 2,
          encoreHealth: 1.25,
        },
      ],
      goals: [{ kind: "clear" }, { kind: "no-down" }, { kind: "no-ultimate" }],
      after: ["c6-t2"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
    {
      id: "c6-s2",
      trail: "side",
      follows: "c6-t4",
      kind: "ffa",
      place: { court: "sandstorm-canyon" },
      foes: [
        {
          champion: "pyranda",
          level: "normal",
          health: 0.6,
          echo: true,
          encoreHealth: 0.7,
        },
        {
          champion: "pyranda",
          level: "normal",
          health: 0.6,
          echo: true,
          encoreHealth: 0.7,
        },
        {
          champion: "pyranda",
          level: "normal",
          health: 0.6,
          echo: true,
          encoreHealth: 0.7,
        },
      ],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "every-round" },
        { kind: "skill-hits", skill: "chestnut-mortar", most: 1 },
      ],
      after: ["c6-t4"],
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
        items: [{ id: stickerPackOf("c6").item, since: SINCE }],
      },
    },
    {
      stars: 12,
      reward: {
        coins: 100,
        items: [{ id: STORY_FRAMES.c6.id, since: SINCE }],
      },
    },
    { stars: 18, reward: { coins: 140, shards: 10 } },
    { stars: 24, reward: { coins: 200 } },
  ],
  // The leads' first hearts are the Keeper's stage, with both beside you.
  // Pyranda's second is "Embers Home": S2 has only its Echoes.
  friends: [
    { champion: "pyranda", deed: 1, stage: "c6-t8" },
    { champion: "pyranda", deed: 2, stage: "c6-t4" },
    { champion: "cindrake", deed: 1, stage: "c6-t8" },
    { champion: "cindrake", deed: 2, stage: "c6-t2" },
  ],
};
