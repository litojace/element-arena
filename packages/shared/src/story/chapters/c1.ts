/**
 * Chapter 1, Stonewool Vale (Earth; the Keeper Cragmuff): its ten stages
 * and three star chests, from docs/story/03-chapter-1.md ("The stages")
 * and docs/story/05-rewards.md ("Each of chapters 1–7"), as on
 * claude/story-design at 5be2191 (18 Dec).
 *
 * A draft until chapter 1 ships: no app reports story content yet, so
 * these rows can still change with the design. Once an app build that
 * reports `since` 1 has shipped, a row an app already draws changes only
 * under a new id (types.ts).
 *
 * Its walking rewards (four side quests, the eight collectibles) and its
 * items (the Bestie title, the Stonewool frame, the stamp) come with the
 * region and the items (04-systems.md, Order: steps 6 and 9).
 */
import type { StoryChapter, StoryReward } from "../types.js";

/** A trail stage's first clear (05-rewards.md). */
const STAGE: StoryReward = { coins: 50, xp: 100, shards: 2 };
/** The partner's stage (T6). */
const PARTNER: StoryReward = { coins: 70, xp: 100, shards: 2 };
/** The Keeper (T8). */
const KEEPER: StoryReward = { coins: 150, xp: 200, shards: 8 };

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
        { champion: "pangrove", level: "easy", echo: true },
        { champion: "terradon", level: "easy", echo: true },
        { champion: "wombolder", level: "easy", echo: true },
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
      foes: [
        { champion: "wombolder", level: "easy", echo: true },
        { champion: "pangrove", level: "easy", echo: true },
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
        { champion: "terradon", level: "normal", echo: true },
        { champion: "wombolder", level: "normal", echo: true },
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
      id: "c1-t6",
      trail: "main",
      follows: null,
      kind: "duel",
      place: { court: "crystal-hollow" },
      foes: [{ champion: "wombolder", level: "normal" }],
      rounds: 3,
      goals: [
        { kind: "clear" },
        { kind: "round-from-below", health: 0.7 },
        { kind: "champion-of", ids: ["terradon", "wombolder", "pangrove"] },
      ],
      after: ["c1-t5"],
      encore: "hard",
      firstClear: PARTNER,
      since: 1,
    },
    {
      id: "c1-t7",
      trail: "main",
      follows: null,
      kind: "ffa",
      place: { spireZone: 1 },
      foes: [
        { role: "front", level: "normal", echo: true },
        { role: "skirmisher", level: "normal", echo: true },
      ],
      rules: [{ kind: "mutator", id: "crown" }],
      goals: [
        { kind: "clear" },
        { kind: "rounds-on-circle" },
        { kind: "under", seconds: 80 },
      ],
      after: ["c1-t6"],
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
      id: "c1-s1",
      trail: "side",
      follows: "c1-t2",
      kind: "waves",
      place: { spireZone: 1 },
      // Waves of 1, 1, 2 and 2 (one Echo a wave was won by every bot level
      // 98–100% of the time, all three stars too: too easy for a stage).
      foes: [
        { role: "front", level: "easy", echo: true, wave: 0 },
        { role: "caster", level: "easy", echo: true, wave: 1 },
        { role: "front", level: "normal", echo: true, wave: 2 },
        { role: "caster", level: "normal", echo: true, wave: 2 },
        { role: "skirmisher", level: "normal", echo: true, wave: 3 },
        { role: "front", level: "normal", echo: true, wave: 3 },
      ],
      goals: [
        { kind: "clear" },
        { kind: "no-down" },
        { kind: "each-wave-under", seconds: 30 },
      ],
      after: ["c1-t2"],
      encore: "hard",
      firstClear: STAGE,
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
        },
        { champion: "pangrove", level: "normal", echo: true },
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
    { stars: 10, reward: { coins: 80 } },
    { stars: 20, reward: { coins: 120 } },
    { stars: 30, reward: { coins: 200 } },
  ],
};
