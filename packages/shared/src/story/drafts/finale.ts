/**
 * The finale, "The Eighth Note" (docs/story/finale.md on
 * claude/story-design), stage by stage as each is built. It isn't in the
 * catalog yet (catalog.ts): it comes after chapter 7, and the catalog holds
 * the chapters in order with none missing. It moves to `chapters/` with
 * that row: the files there are what the painted trails are made from
 * (scripts/trail-paint/inputs.mjs).
 */
import { FINALE_AURA, FINALE_ENTRANCE, FINALE_TITLE } from "../../journey.js";
import { FIRST_NOTE } from "../../pets.js";
import { stickerPackOf } from "../../stickers.js";
import { STORY_YOU } from "../types.js";
import type { StoryChapter, StoryReward, StoryStage } from "../types.js";

/** The story content that will carry the finale: raised with its chapter. */
const SINCE = 1;

/** A trail stage's first clear (docs/story/finale.md, section 13). */
const STAGE: StoryReward = { coins: 60, xp: 100, shards: 2 };

/**
 * T1, The Hunt: Pangrove and you down the road at night, seven Echoes.
 * Three of them play Hard: all seven on Normal lost to every level of bot
 * (docs/story-finale.md, "Balance").
 */
export const FINALE_T1: StoryStage = {
  id: "finale-t1",
  trail: "main",
  follows: null,
  kind: "waves",
  place: { spireZone: 1 },
  foes: [
    { champion: "wombolder", level: "normal", echo: true, wave: 0 },
    { champion: "tidefin", level: "normal", echo: true, wave: 0 },
    { champion: "duskveil", level: "normal", echo: true, wave: 1 },
    { champion: "astrabun", level: "hard", echo: true, wave: 1 },
    { champion: "lumoth", level: "normal", echo: true, wave: 2 },
    { champion: "pyranda", level: "hard", echo: true, wave: 2 },
    { champion: "coilemur", level: "hard", echo: true, wave: 2 },
  ],
  allies: ["pangrove"],
  goals: [
    { kind: "clear" },
    { kind: "no-down" },
    { kind: "ultimate", times: 2 },
  ],
  after: [],
  encore: null,
  firstClear: STAGE,
  since: SINCE,
};

/** T2, Down: the Echo of the day Mossloth met Terradon, with Cindrake. */
export const FINALE_T2: StoryStage = {
  id: "finale-t2",
  trail: "main",
  follows: null,
  kind: "teams",
  place: { court: "crystal-hollow" },
  foes: [
    { champion: "mossloth", level: "normal", echo: true },
    { champion: "terradon", level: "normal", echo: true },
  ],
  allies: ["cindrake"],
  rounds: 2,
  rules: [{ kind: "mutator", id: "glass" }],
  goals: [
    { kind: "clear" },
    { kind: "round-above", health: 0.5 },
    { kind: "ally-no-down", allies: ["cindrake"] },
  ],
  after: ["finale-t1"],
  encore: null,
  firstClear: STAGE,
  since: SINCE,
};

/**
 * T3, Shh: Fawnfare comes to you once you stand still (shy-start.ts); then
 * you, Cindrake and Auralynx keep it safe from six Echoes, the last your own.
 * Its health is what makes the stage (escort.ts): the allies do most of the
 * hitting.
 */
export const FINALE_T3: StoryStage = {
  id: "finale-t3",
  trail: "main",
  follows: null,
  kind: "waves",
  place: { spireZone: 1 },
  foes: [
    { champion: "glacelle", level: "normal", echo: true, wave: 0 },
    { champion: "shadopus", level: "normal", echo: true, wave: 0 },
    { champion: "mystowl", level: "hard", echo: true, wave: 1 },
    { champion: "sunbara", level: "normal", echo: true, wave: 1 },
    { champion: "voltkit", level: "hard", echo: true, wave: 2 },
    { champion: STORY_YOU, level: "hard", echo: true, wave: 2 },
  ],
  allies: ["cindrake", "auralynx"],
  rules: [{ kind: "escort", body: "fawnfare" }],
  goals: [
    { kind: "clear" },
    { kind: "escort-above", health: 0.5 },
    { kind: "no-ultimate" },
  ],
  after: ["finale-t2"],
  encore: null,
  firstClear: STAGE,
  since: SINCE,
};

/** T4, The Octave: the seven Keepers' notes, one after another. */
export const FINALE_T4: StoryStage = {
  id: "finale-t4",
  trail: "main",
  follows: null,
  kind: "medley",
  place: { spireZone: 1 },
  foes: [],
  goals: [
    { kind: "clear" },
    { kind: "under", seconds: 70 },
    { kind: "no-note-missed" },
  ],
  after: ["finale-t3"],
  encore: null,
  firstClear: { coins: 150, xp: 200, shards: 8 },
  since: SINCE,
};

/**
 * T5, First Tussle: you and Fawnfare on the open floor. Its prizes are the
 * whole story's (docs/story-rewards.md, "The finale"); the migration that
 * makes them must be in before the finale is released.
 */
export const FINALE_T5: StoryStage = {
  id: "finale-t5",
  trail: "main",
  follows: null,
  kind: "first-tussle",
  place: { spireZone: 1 },
  foes: [],
  goals: [
    { kind: "clear" },
    { kind: "lands-under", seconds: 10 },
    { kind: "bump-back", seconds: 0.5 },
  ],
  after: ["finale-t4"],
  encore: null,
  firstClear: {
    coins: 100,
    xp: 100,
    shards: 2,
    titles: [{ id: FINALE_TITLE, since: SINCE }],
    items: [FINALE_AURA, FINALE_ENTRANCE, FIRST_NOTE].map(({ id }) => ({
      id,
      since: SINCE,
    })),
  },
  since: SINCE,
};

/**
 * The chapter these make. Its 5-star chest also gets the finale's stickers
 * with the migration that makes them, and its friends their second deeds
 * (docs/story/finale.md, "Build list").
 */
export const FINALE_CHAPTER: StoryChapter = {
  id: "finale",
  order: 8,
  element: "Nature",
  keeper: null,
  leads: ["mossloth", "auralynx"],
  after: "c7",
  finale: "finale-t5",
  stages: [FINALE_T1, FINALE_T2, FINALE_T3, FINALE_T4, FINALE_T5],
  chests: [
    // The last comic stickers (stickers.ts): only shown once it is won.
    {
      stars: 5,
      reward: {
        coins: 80,
        items: [{ id: stickerPackOf("finale").item, since: SINCE }],
      },
    },
    { stars: 10, reward: { coins: 120 } },
    { stars: 15, reward: { coins: 200 } },
  ],
  since: SINCE,
};
