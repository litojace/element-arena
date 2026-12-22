/**
 * Chapter 6, "Come Down" (Fire; the Keeper Lumiwick): its eight stages and
 * four star chests, from docs/story/chapter-6.md ("Build list") and
 * docs/story/05-rewards.md, as on claude/story-design at 22 Dec 2026. There
 * is no T3 or T6: a stage's number on screen is its place on its trail.
 *
 * A draft until chapter 6 ships (types.ts says what may change after). Its
 * items (the Bestie title, the stickers, the frame, the knockout finish)
 * join its rows once they are in the game: a row never names a reward an
 * app can't give.
 */
import type { StoryChapter, StoryReward } from "../types.js";

/** The content version that first carries this chapter (releases.ts). */
const SINCE = 6;
/** A trail stage's first clear (05-rewards.md). */
const STAGE: StoryReward = { coins: 50, xp: 100, shards: 2 };
/** The Keeper (T8). */
const KEEPER: StoryReward = { coins: 150, xp: 200, shards: 8 };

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
      foes: [{ champion: "pyranda", level: "normal" }],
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
        { champion: "pyranda", level: "normal", echo: true },
        { champion: "lumoth", level: "normal", echo: true },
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
        { champion: "cindrake", level: "normal", echo: true },
        { champion: "lumoth", level: "normal", echo: true },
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
        { champion: "lumoth", level: "normal", echo: true },
        { champion: "cindrake", level: "normal", echo: true },
      ],
      rounds: 2,
      rules: [{ kind: "arcade", event: "crown-chase" }],
      goals: [
        { kind: "clear" },
        { kind: "under", seconds: 100 },
        { kind: "rounds-on-circle" },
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
        { champion: "pyranda", level: "normal", echo: true },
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
        { kind: "pillars", times: 4 },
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
        { role: "skirmisher", level: "normal", echo: true, wave: 0 },
        { role: "front", level: "normal", echo: true, wave: 0 },
        { role: "caster", level: "normal", echo: true, wave: 1 },
        { role: "skirmisher", level: "normal", echo: true, wave: 1 },
        { role: "front", level: "hard", echo: true, wave: 2 },
        { role: "caster", level: "hard", echo: true, wave: 2 },
        { role: "skirmisher", level: "hard", echo: true, wave: 2 },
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
        { champion: "pyranda", level: "normal", echo: true },
        { champion: "pyranda", level: "normal", echo: true },
        { champion: "pyranda", level: "normal", echo: true },
      ],
      rounds: 2,
      goals: [
        { kind: "clear" },
        { kind: "every-round" },
        {
          kind: "skill-hits",
          skill: "chestnut-mortar",
          most: 9,
          inRound: true,
        },
      ],
      after: ["c6-t4"],
      encore: "hard",
      firstClear: STAGE,
      since: SINCE,
    },
  ],
  chests: [
    { stars: 6, reward: { coins: 60 } },
    { stars: 12, reward: { coins: 100 } },
    { stars: 18, reward: { coins: 140, shards: 10 } },
    { stars: 24, reward: { coins: 200 } },
  ],
};
