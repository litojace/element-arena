/**
 * "Party of one" (day): a ghost takes a group photo alone and gives up; its
 * friends, in sight from the start, come and stand under the arch behind its
 * back. It runs back for the second one.
 */
import type { Actor, Scene } from "../scene";

/** Everybody's place under the arch for the second photo: in two rows, so no
 * name lies over another. */
const ROW = {
  slowpoke: [944, 588],
  boo_radley: [1000, 548],
  bigbun: [1060, 548],
  zappykit: [1112, 586],
} as const;

/** A friend under the cherry tree (over 200 px from the arch: nearer, the
 * game would name them in the first photo), who comes to the arch's back,
 * then in. */
const friend = (
  name: Exclude<keyof typeof ROW, "boo_radley">,
  character: Actor["character"],
  from: Actor["from"],
  leaves: number,
  through: number,
  pace: number,
  busy: Actor["deeds"],
): Actor => ({
  name,
  character,
  from,
  deeds: [
    ...busy,
    { at: leaves, walk: [through, 420], pace },
    { at: leaves + 1.5, walk: ROW[name], pace },
    { at: 15.9, emote: "❤️" },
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
      { at: 4.2, emote: "👋" },
      // Nobody. Off, slowly, down the path.
      { at: 7, walk: [1080, 700], pace: 0.28 },
      // It looks round...
      { at: 13.6, walk: [1077, 690], pace: 0.2 },
      // ...and runs.
      { at: 14.5, walk: ROW.boo_radley, pace: 1 },
      { at: 15.9, emote: "❤️" },
      { at: 21.6, emote: "💃" },
      { at: 24.3, emote: "❤️" },
    ],
  },
  others: [
    friend("slowpoke", "mossloth", [832, 298], 7.4, 965, 0.55, [
      { at: 1, emote: "😂" },
      { at: 12.3, emote: "👋" },
      { at: 21.8, emote: "💃" },
      { at: 24.5, emote: "😂" },
    ]),
    friend("bigbun", "astrabun", [880, 284], 8.2, 1010, 0.6, [
      { at: -1, emote: "💃" },
      { at: 3.4, emote: "💃" },
      { at: 12.6, emote: "👋" },
      { at: 22, emote: "💃" },
      { at: 24.7, emote: "💃" },
    ]),
    friend("zappykit", "voltkit", [928, 302], 9, 1050, 0.65, [
      { at: -0.4, emote: "💃" },
      { at: 4, emote: "💃" },
      { at: 12.9, emote: "👋" },
      { at: 22.2, emote: "💃" },
      { at: 24.9, emote: "💃" },
    ]),
  ],
  camera: [
    { at: -9, over: 0, middle: [1005, 520], scale: 2.25 },
    { at: 14.2, over: 2, middle: [1020, 575], scale: 2.7 },
    // Up the picture, clear of the end card.
    { at: 21.6, over: 1.8, middle: [1020, 678], scale: 2.4 },
  ],
  photos: [
    // (Taken before the film: it opens on the finished picture.)
    { take: -1.4, close: 3.9 },
    { take: 17, close: 21.2 },
  ],
};
