/**
 * "Name in lights" (late dusk): the wall shows the name of whoever came on
 * the stage first, and it is always somebody else's. A sloth dances its best
 * for it, and goes off down the catwalk. The cat claps, gives way and steps
 * down among the friends; by the game's own rule the wall turns to the one
 * who is left, behind its back.
 */
import type { Scene } from "../scene";

/** The wall whole over the stage, little of the fountain below. */
const WALL = { middle: [1350, 435], scale: 2.4 } as const;
/** The end of the sloth's walk down the catwalk: still on the stage's count,
 * so the wall has a name to turn to. */
const DOWN = [1350, 505] as const;

/** Its friends' places at the end, clear of the end card: two beside it on
 * the stage; the cat, who was in the Plaza before it and would take the wall
 * back from there, on the grass in front. */
const BESIDE = {
  bigbun: [1268, 414],
  zappykit: [1165, 482],
  boo_radley: [1434, 414],
} as const;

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
        { at: 8, emote: "😎" },
        { at: 12.6, emote: "👏" },
        // Off the stage's front, to a free place between the lamp and the
        // catwalk.
        { at: 15.35, walk: [1242, 556], pace: 0.55 },
        { at: 19.2, emote: "👏" },
        // (Once the rabbit has passed.)
        { at: 22.6, walk: BESIDE.zappykit, pace: 0.55 },
        { at: 23.4, emote: "👏" },
        { at: 26.1, emote: "💃" },
      ],
    },
    {
      name: "slowpoke",
      character: "mossloth",
      from: [1385, 560],
      deeds: [
        { at: 0, walk: [1400, 415], pace: 0.3 },
        { at: 5, emote: "👋" },
        { at: 7.7, emote: "💃" },
        { at: 10.4, walk: DOWN, pace: 0.2 },
        // It turns round, and there is its name.
        { at: 17.6, walk: [1350, 408], pace: 0.4 },
        { at: 19.6, emote: "❤️" },
        { at: 22.2, emote: "💃" },
        { at: 24.95, emote: "💃" },
      ],
    },
    {
      name: "bigbun",
      character: "astrabun",
      from: [1160, 574],
      deeds: [
        { at: 19.1, emote: "👏" },
        { at: 21.7, walk: [1195, 500], pace: 0.55 },
        { at: 22.33, walk: BESIDE.bigbun, pace: 0.55 },
        { at: 23.5, emote: "💃" },
        { at: 26.2, emote: "👏" },
      ],
    },
    {
      name: "boo_radley",
      character: "duskveil",
      from: [1461, 572],
      deeds: [
        { at: 19.5, emote: "👏" },
        { at: 22.1, walk: BESIDE.boo_radley, pace: 0.55 },
        { at: 23.6, emote: "💃" },
        { at: 26.2, emote: "👏" },
      ],
    },
  ],
  camera: [
    { at: -9, over: 0, ...WALL },
    // The two on the stage.
    { at: 3.6, over: 1.8, middle: [1362, 415], scale: 3.9 },
    // Down with the sloth; the cat behind it, clapping, still in the picture.
    { at: 10.4, over: 2, middle: [1362, 500], scale: 3.9 },
    // Wide again before the cat goes, for the wall to turn.
    { at: 13.4, over: 1.8, ...WALL },
    // The sloth on the star under its name, and its friends.
    { at: 17.5, over: 2.2, middle: [1318, 445], scale: 2.85 },
    // Up the picture, clear of the end card.
    { at: 22.2, over: 1.7, middle: [1350, 535], scale: 2.4 },
  ],
};
