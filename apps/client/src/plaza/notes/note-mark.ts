/**
 * The Keepers' note, drawn once for everywhere it is seen
 * (docs/keeper-notes.md, "What you see"): a crystal ball with its Keeper's
 * element in it (note-orb.ts), a bronze stem, a flag of the same crystal and
 * a star on top, in the Plaza's thin warm pen, lit from above and a little
 * from the left. Here are its shapes, round the ball's middle at 0, 0: the
 * Plaza (note-glyphs.ts) and a fight's floor (story/octave/note-pictures.ts)
 * paint them on a canvas, and `noteMarkSvg` is the same note as markup.
 */
import type { KeeperNoteId } from "../../../../../packages/shared/src/keeper-notes";
import { BRONZE, crystalTones, MIST, NOTE_PEN, PAPER } from "./note-tones";
import { ball, litOrb, mistyOrb } from "./note-orb";
import { partsMarkup, type Part } from "./picture-parts";

/** The stem, from the ball's side up, and the star over it. */
const STEM = { x: 10, foot: -3, top: -26 },
  STAR = { y: -27, r: 4.2 };
/** The room its ink takes, in boxes round the ball's middle (px): the ball,
 * the stem with its star, and the flag, which leans out as it comes down. */
export const NOTE_BOXES = [
  { x0: -12.2, x1: 12.2, y0: -12.2, y1: 12.2 },
  { x0: 5.6, x1: 14.6, y0: -31.6, y1: 0 },
  { x0: 10, x1: 15.4, y0: -22, y1: -5 },
  { x0: 14.4, x1: 18.4, y0: -18.8, y1: -5 },
] as const;

const stem = `M${STEM.x} ${STEM.foot}V${STEM.top}`,
  /** It swells from the stem's top, curls in and ends in a point. */
  flag = `M10 -26C11.4 -20 19.6 -18 17.2 -6C16.8 -12.6 13.4 -14.6 10 -15.4Z`,
  star = `M0 -1L.26 -.26L1 0L.26 .26L0 1L-.26 .26L-1 0L-.26 -.26Z`,
  starAt = { x: STEM.x, y: STAR.y, size: STAR.r };

/** Ringing: clear crystal in its Keeper's color. */
export function litNote(id: KeeperNoteId): Part[] {
  const c = crystalTones(id);
  return [
    {
      d: flag,
      fill: {
        line: [0, -26, 0, -6],
        stops: [
          [0, c.shine],
          [0.5, c.own],
          [1, c.deep],
        ],
      },
      ink: NOTE_PEN,
      width: 1.1,
    },
    {
      d: "M11 -21.6C12.8 -18 16.8 -17 16.5 -12",
      ink: "#fff",
      width: 0.9,
      alpha: 0.8,
    },
    { d: stem, ink: NOTE_PEN, width: 3.6 },
    { d: stem, ink: BRONZE.mid, width: 2 },
    {
      d: `M${STEM.x - 0.5} ${STEM.foot}V${STEM.top}`,
      ink: BRONZE.lit,
      width: 0.8,
    },
    { d: star, at: starAt, fill: "#fff", ink: NOTE_PEN, width: 0.2 },
    ...litOrb(id),
  ];
}

/** Waiting to be played: the same crystal, clouded, its element just to be
 * made out through the mist, and its star not out yet. */
export const mistyNote = (id: KeeperNoteId): Part[] => [
  { d: flag, fill: "#fff", alpha: 0.34 },
  { d: flag, ink: MIST.edge, alpha: 0.75 },
  { d: stem, ink: MIST.edge, width: 3.2 },
  { d: stem, ink: MIST.lit, width: 1.5 },
  ...mistyOrb(id),
];

/** A cream edge round all of it, laid first: it reads on any floor or panel. */
export const noteEdge = (width = 2.8): Part[] => [
  ...[ball, flag].map((d) => ({ d, fill: PAPER, ink: PAPER, width })),
  { d: stem, ink: PAPER, width: width + 2 },
  { d: star, at: starAt, fill: PAPER, ink: PAPER, width: width / STAR.r },
];

/** The ringing note as markup, in its cream edge. */
export const noteMarkSvg = (id: KeeperNoteId) =>
  `<svg viewBox="-15 -34.5 35.5 49.5" aria-hidden="true">${partsMarkup([...noteEdge(), ...litNote(id)])}</svg>`;
