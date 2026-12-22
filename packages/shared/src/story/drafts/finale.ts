/**
 * The finale, "The Eighth Note" (docs/story/finale.md on
 * claude/story-design), stage by stage as each is built. It isn't in the
 * catalog yet (catalog.ts): it comes after chapter 7, and the catalog holds
 * the chapters in order with none missing. It moves to `chapters/` with
 * that row: the files there are what the painted trails are made from
 * (scripts/trail-paint/inputs.mjs).
 */
import type { StoryStage } from "../types.js";

/** The story content that will carry the finale: raised with its chapter. */
const SINCE = 1;

/**
 * T5, First Tussle: you and Fawnfare on the open floor. Its three items
 * join `firstClear` with the migration that makes them.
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
  encore: "hard",
  firstClear: {
    coins: 100,
    xp: 100,
    shards: 2,
    titles: [{ id: "Eighth Note", since: SINCE }],
  },
  since: SINCE,
};
