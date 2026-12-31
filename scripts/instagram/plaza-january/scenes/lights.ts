/**
 * "Name in lights" (late dusk): the wall shows the name of whoever came on
 * the stage first, and it is always somebody else's. A sloth dances its best
 * for it, and goes off down the catwalk. The cat claps, gives way and steps
 * down among the friends; by the game's own rule the wall turns to the one
 * who is left, behind its back.
 */
import type { Scene } from "../scene";

/** The wall whole, both dancers under it and the friends in front. */
const WALL = { middle: [1350, 430], scale: 2.25 } as const;
/** The end of the sloth's walk down the catwalk: still on the stage's count. */
const DOWN = [1350, 505] as const;

export const lights: Scene = {
  seconds: 27,
  warm: 3,
  // Lamps and spotlights lit, and the wall not yet dimmed by the night.
  tod: 0.765,
  seed: 11,
  me: { name: "cam", character: "sunbara", from: [930, 700], deeds: [] },
  others: [
    // (First in: the wall's name.)
    {
      name: "zappykit",
      character: "voltkit",
      from: [1310, 405],
      deeds: [
        { at: -2.5, emote: "💃" },
        { at: 0.2, emote: "💃" },
        { at: 3, emote: "💃" },
        { at: 7.4, emote: "😎" },
        { at: 12.4, emote: "👏" },
        { at: 15.2, walk: [1165, 545], pace: 0.55 },
        { at: 19.6, emote: "👏" },
        { at: 22.4, emote: "👏" },
        { at: 25.1, emote: "💃" },
      ],
    },
    {
      name: "slowpoke",
      character: "mossloth",
      from: [1385, 560],
      deeds: [
        { at: 0, walk: [1400, 415], pace: 0.3 },
        { at: 4, emote: "👋" },
        { at: 7, emote: "💃" },
        { at: 9.9, walk: DOWN, pace: 0.25 },
        // It turns round, and there is its name.
        { at: 18.2, walk: [1350, 408], pace: 0.4 },
        { at: 19.8, emote: "❤️" },
        { at: 22.2, emote: "💃" },
        { at: 24.9, emote: "💃" },
      ],
    },
    {
      name: "bigbun",
      character: "astrabun",
      from: [1230, 565],
      deeds: [
        { at: 20, emote: "👏" },
        { at: 22.7, emote: "💃" },
      ],
    },
    {
      name: "boo_radley",
      character: "duskveil",
      from: [1476, 570],
      deeds: [
        { at: 20.4, emote: "👏" },
        { at: 23.1, emote: "💃" },
      ],
    },
  ],
  camera: [
    { at: -9, over: 0, ...WALL },
    { at: 5.8, over: 1.7, middle: [1350, 405], scale: 2.45 },
    { at: 9.7, over: 2.2, ...WALL },
    // Up the picture, clear of the end card.
    { at: 22.4, over: 1.8, middle: [1350, 520], scale: 2.25 },
  ],
};
