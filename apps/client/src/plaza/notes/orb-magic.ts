/**
 * What each Keeper's note holds: their element, as a little picture. The keys
 * set it in their orbs (star-orbs.ts), the fountain's notes in theirs
 * (note-mark.ts). Drawn round 0, 0, about 11 px each way. A part's kind says
 * how it is colored: `b` the body, `l` its lit side, `s` its shade, `f` fine
 * lines, `stem` and `swirl` thicker ones.
 */
import type { KeeperNoteId } from "../../../../../packages/shared/src/keeper-notes";

export type MagicKind = "b" | "l" | "s" | "f" | "stem" | "swirl";
export interface MagicPart {
  kind: MagicKind;
  d: string;
}
/** A round spark of `r` at (x, y). */
const spark = (x: number, y: number, r: number): MagicPart => ({
  kind: "l",
  d: `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
});

export const ORB_MAGIC: Readonly<Record<KeeperNoteId, readonly MagicPart[]>> = {
  // Earth: crystals out of a rock.
  do: [
    { kind: "b", d: "M-10 8L-8.6 -1L-5.4 -4.4L-2.6 0L-2 8Z" },
    { kind: "b", d: "M3 8L4 0L7 -3L9.6 1L10 8Z" },
    { kind: "b", d: "M-5 8L-3.6 -6L0 -11L4 -5.4L5 8Z" },
    {
      kind: "l",
      d: "M-5 8L-3.6 -6L0 -11L-.6 8ZM-10 8L-8.6 -1L-5.4 -4.4L-6.2 8ZM3 8L4 0L7 -3L6.4 8Z",
    },
    { kind: "s", d: "M4 -5.4L5 8H2L1.6 -4Z" },
  ],
  // Water: a wave that curls.
  re: [
    {
      kind: "b",
      d: "M-12 7C-9 -4 -3 -10 4 -9C10 -8 11.5 -2 8 0C5.4 1.4 3 -.8 4.4 -3C-1 -3.4 -1 4 12 7Z",
    },
    {
      kind: "l",
      d: "M-12 7C-9 -4 -3 -10 4 -9C7 -8.6 9 -7 9.6 -5C3 -9 -5 -4 -7 7Z",
    },
    { kind: "f", d: "M-9 4.6Q-4 1.8 1 4.6T11 4.6M-6 8Q-1 5.6 4 8" },
    spark(-3.6, -10.5, 1.1),
    spark(10.4, -7.6, 0.9),
  ],
  // Shadow: a crescent over soft mist.
  mi: [
    { kind: "l", d: "M2.6 -11A9.4 9.4 0 1 0 9.6 2.4A7.6 7.6 0 0 1 2.6 -11Z" },
    { kind: "s", d: "M-6 -4A9.4 9.4 0 0 0 9.6 2.4A10.5 10.5 0 0 1 -6 -4Z" },
    { kind: "f", d: "M-11 6.6Q-6 3.6 -1 6.6T9 6.6M-7 9.8Q-3 7.8 2 9.8" },
    {
      kind: "l",
      d: "M6.6 -8.4L7.3 -6.1L9.6 -5.4L7.3 -4.7L6.6 -2.4L5.9 -4.7L3.6 -5.4L5.9 -6.1Z",
    },
  ],
  // Psychic: a dream winding in.
  fa: [
    {
      kind: "swirl",
      d: "M1 0C1 -2.6 -3.2 -2.6 -3.2 .6C-3.2 4.6 3 5.4 5.2 1.2C7.8 -4 3.4 -8.4 -1.6 -7.8C-8 -7 -10 -.6 -7.6 4.2",
    },
    spark(8, -7, 1.6),
    spark(-9.6, -6, 1.1),
    spark(7.4, 7, 1.1),
  ],
  // Light: a star through a prism.
  sol: [
    {
      kind: "b",
      d: "M0 -12L2.6 -2.8L11.6 0L2.6 2.8L0 12L-2.6 2.8L-11.6 0L-2.6 -2.8Z",
    },
    {
      kind: "l",
      d: "M0 -12L2.6 -2.8L0 0ZM11.6 0L2.6 2.8L0 0ZM0 12L-2.6 2.8L0 0ZM-11.6 0L-2.6 -2.8L0 0Z",
    },
    {
      kind: "f",
      d: "M5.4 -5.4L7.6 -7.6M-5.4 -5.4L-7.6 -7.6M5.4 5.4L7.6 7.6M-5.4 5.4L-7.6 7.6",
    },
  ],
  // Fire: a flame.
  la: [
    {
      kind: "b",
      d: "M.6 -12C2 -6.6 8.6 -4 8.2 3C8 7.6 4.4 10 0 10S-8.2 7.4 -8.2 2.8C-8.2 -.8 -6 -2.4 -5.2 -5.4C-3.4 -4.2 -2.8 -3 -2.8 -1.6C-.4 -4.2 .8 -7.6 .6 -12Z",
    },
    {
      kind: "l",
      d: "M.8 -3.4C1.4 -.4 4.6 .8 4.4 4.6C4.2 7.6 2.2 9 0 9S-4.4 7.6 -4.4 4.6C-4.4 2.4 -3 1.6 -2.4 .2C-1.4 .8 -1.2 1.4 -1 2C.4 .6 1 -1 .8 -3.4Z",
    },
  ],
  // Electric: twin bolts.
  ti: [
    { kind: "b", d: "M1 -11L-8 1.4H-2.6L-4.6 11L6.4 -2.6H.4L4.6 -11Z" },
    { kind: "l", d: "M1 -11L-8 1.4H-5L3 -11Z" },
    { kind: "b", d: "M9.4 -5.6L5.4 1H8L6.4 6.8L12 -.8H9.2L11.4 -5.6Z" },
  ],
  // Nature: a sprout of two leaves.
  "high-do": [
    { kind: "stem", d: "M0 10Q.6 3 -.4 -2" },
    {
      kind: "b",
      d: "M-.2 0C-1.6 -7.4 -6.6 -9.4 -11.4 -8.8C-11.2 -3 -7 1 -.2 0Z",
    },
    {
      kind: "b",
      d: "M-.2 -1.6C.4 -8.6 4.8 -11.4 10.6 -11C11 -5 7 -.8 -.2 -1.6Z",
    },
    {
      kind: "l",
      d: "M-.2 0C-3 -4.6 -7 -7.4 -11.4 -8.8C-6.6 -9.4 -1.6 -7.4 -.2 0ZM-.2 -1.6C2.6 -6.4 6.4 -9.4 10.6 -11C4.8 -11.4 .4 -8.6 -.2 -1.6Z",
    },
  ],
};

/** …as markup, a class for each kind (`mg-b`…), which a page colors. */
export const magicMarkup = (id: KeeperNoteId) =>
  ORB_MAGIC[id]
    .map(({ kind, d }) => `<path class="mg-${kind}" d="${d}"/>`)
    .join("");
