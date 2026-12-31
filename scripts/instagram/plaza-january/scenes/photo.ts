/**
 * "Party of one" (day): a ghost takes a group photo alone and gives up; its
 * friends, in sight from the start, come and stand under the arch behind its
 * back. It runs back for the second one.
 */
import type { Actor, Place, Scene } from "../scene";

/** Everybody's place under the arch for the second photo: in two rows, so no
 * name lies over another, and clear of the camera's tripod. */
const ROW = {
  slowpoke: [954, 594],
  boo_radley: [1008, 546],
  bigbun: [1078, 546],
  zappykit: [1130, 592],
} as const;

/** Hearts, once all four stand there. */
const HEARTS = 16.3;

/** A friend under the cherry tree (over 200 px from the arch: nearer, the
 * game would name them in the first photo), who comes round the arch's left
 * foot, in front of it, to its own place. */
const friend = (
  name: Exclude<keyof typeof ROW, "boo_radley">,
  character: Actor["character"],
  from: Place,
  /** Down between the flowers and the arch, then in along its front. */
  way: { at: number; to: Place }[],
  pace: number,
  busy: Actor["deeds"],
): Actor => ({
  name,
  character,
  from,
  deeds: [
    ...busy,
    ...way.map(({ at, to }) => ({ at, walk: to, pace })),
    { at: HEARTS, emote: "❤️" },
  ],
});

export const photo: Scene = {
  seconds: 27,
  warm: 3,
  tod: 0.42,
  seed: 5,
  me: {
    name: "boo_radley",
    character: "duskveil",
    from: [1010, 548],
    deeds: [
      { at: 4.6, emote: "👋" },
      // Nobody. Off, slowly, a long way down the path, and it stands there.
      { at: 7.3, walk: [1070, 716], pace: 0.2 },
      // It looks round...
      { at: 14.6, walk: [1062, 668], pace: 0.26 },
      // ...and runs.
      { at: 15.2, walk: ROW.boo_radley, pace: 1 },
      { at: HEARTS, emote: "❤️" },
      { at: 20, emote: "💃" },
      { at: 22.7, emote: "💃" },
      { at: 25.4, emote: "❤️" },
    ],
  },
  others: [
    // The one with the furthest to go leaves first: nobody passes anybody.
    friend(
      "zappykit",
      "voltkit",
      [926, 302],
      [
        { at: 7.8, to: [880, 400] },
        { at: 8.5, to: [880, 555] },
        { at: 9.55, to: ROW.zappykit },
      ],
      0.62,
      [
        { at: -0.4, emote: "💃" },
        { at: 4, emote: "💃" },
        { at: 12.6, emote: "👋" },
        { at: 20.2, emote: "💃" },
        { at: 22.9, emote: "💃" },
        { at: 25.6, emote: "💃" },
      ],
    ),
    friend(
      "bigbun",
      "astrabun",
      [882, 284],
      [
        { at: 8.6, to: [896, 420] },
        { at: 9.4, to: [896, 550] },
        { at: 10.2, to: ROW.bigbun },
      ],
      0.62,
      [
        { at: -1, emote: "💃" },
        { at: 4.4, emote: "💃" },
        { at: 12.9, emote: "👋" },
        { at: 20.4, emote: "💃" },
        { at: 23.1, emote: "💃" },
        { at: 25.85, emote: "💃" },
      ],
    ),
    friend(
      "slowpoke",
      "mossloth",
      [841, 298],
      [
        { at: 9.4, to: [892, 440] },
        { at: 10.4, to: [892, 545] },
        { at: 11.1, to: ROW.slowpoke },
      ],
      0.55,
      [
        { at: 1, emote: "😂" },
        { at: 5, emote: "😂" },
        { at: 13.2, emote: "👋" },
        { at: 20.6, emote: "💃" },
        { at: 23.35, emote: "💃" },
        { at: 26.1, emote: "💃" },
      ],
    ),
  ],
  camera: [
    { at: -9, over: 0, middle: [1005, 520], scale: 2.25 },
    // The print closes on the ghost, nearer, its friends still in sight.
    { at: 3, over: 2, middle: [950, 438], scale: 3.1 },
    // With it down the path: its back to the arch, and who comes there.
    { at: 7.6, over: 4, middle: [1010, 545], scale: 2.9 },
    // A little in on them all, the camera on its tripod whole beside them.
    { at: 11.3, over: 2.6, middle: [1042, 571], scale: 3.15 },
    { at: 15, over: 1.6, middle: [1018, 540], scale: 3.6 },
    // Up the picture, clear of the end card.
    { at: 22, over: 1.7, middle: [1040, 655], scale: 3 },
  ],
  photos: [
    // (Taken before the film: it opens on the finished picture.)
    { take: -1.4, close: 3.9 },
    { take: 17.3, close: 19.8 },
  ],
};
