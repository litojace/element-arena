import type { PetColors } from "../../../../packages/shared/src/pets";
import type { BodyView } from "./pet-bodies";
import { dark, light } from "./pet-colour";

/**
 * First Note, the Sproutling's look from the story's finale: a fork of twigs
 * at each side of its sprout and a coat of new leaves, as Fawnfare wears
 * them. Drawn in the skin's own colors.
 */
const n1 = (v: number) => Math.round(v * 10) / 10;

type Painted = { c: PetColors };

/** A row of leaves along a curve: its ends, its middle's pull, how many. */
export interface LeafRow {
  from: readonly [number, number];
  pull: readonly [number, number];
  to: readonly [number, number];
  leaves: number;
}
const row = (
  from: LeafRow["from"],
  pull: LeafRow["pull"],
  to: LeafRow["to"],
  leaves: number,
): LeafRow => ({ from, pull, to, leaves });
/** The coat's rows, the lowest first: each lies over the one below. From in
 *  front it hangs from under the chin; behind it covers the whole back. */
const FRONT = [
  row([28, 71], [50, 87], [72, 71], 8),
  row([28.5, 67], [50, 81], [71.5, 67], 7),
];
const BACK = [
  row([28, 71], [50, 85], [72, 71], 8),
  row([25.8, 63], [50, 77], [74.2, 63], 9),
  row([26, 54.5], [50, 68], [74, 54.5], 8),
  row([30, 46.5], [50, 58], [70, 46.5], 6),
];
const COAT: Record<BodyView, readonly LeafRow[]> = {
  front: FRONT,
  front3q: [
    row([28, 70], [44, 87], [72, 70], 8),
    row([26.5, 65], [40, 82], [74, 60], 8),
    row([61, 57], [67, 54], [73.5, 50], 3),
  ],
  side: [
    row([33, 75], [48, 86], [71, 70], 7),
    row([31, 72], [44, 80], [73, 61], 8),
    row([54, 61], [64, 60], [73, 52.5], 4),
    row([58, 51], [66, 49], [70.5, 45], 3),
  ],
  back3q: BACK,
  back: BACK,
};

const at = ({ from, pull, to }: LeafRow, k: number) => {
  const m = 1 - k,
    part = (i: 0 | 1) => m * m * from[i] + 2 * m * k * pull[i] + k * k * to[i];
  return { x: part(0), y: part(1) };
};

/** The coat of new leaves, over its body and under its arms. */
export function leafCoat(p: Painted, view: BodyView, coat = COAT) {
  const { accent, trim } = p.c,
    tones = [accent, light(accent, 0.18), trim],
    line = dark(accent, 0.55);
  return coat[view]
    .map((r, n) =>
      Array.from({ length: r.leaves }, (_, i) => {
        const k = (i + 0.5) / r.leaves,
          { x, y } = at(r, k),
          // They hang a little outward to each side.
          turn = n1((0.5 - k) * 46 + ((i * 7 + n * 5) % 3) * 4 - 4),
          tone = tones[(i * 2 + n) % tones.length];
        return (
          `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${turn})">` +
          `<path d="M0 -2.6 C 4.4 -1.6 4.6 4.4 0 8.6 C -4.6 4.4 -4.4 -1.6 0 -2.6 Z" fill="${tone}" stroke="${line}" stroke-width="1.1" stroke-linejoin="round"/>` +
          `<path d="M0 -1 V 6.6" fill="none" stroke="${dark(tone, 0.28)}" stroke-width=".7" stroke-linecap="round"/>` +
          `<path d="M-1.9 .2 C -2.6 2 -2.2 3.8 -1.2 5.2" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".55"/>` +
          `</g>`
        );
      }).join(""),
    )
    .join("");
}

const TWIG = { base: "#a8713f", ink: "#4a2a16", lit: "#d9a873" };
/** One twig from the head, `way` its side: a stem that leans out and forks,
 *  a new leaf on each tip. */
function twig(p: Painted, x: number, y: number, way: 1 | -1) {
  const X = (dx: number) => n1(x + way * dx),
    Y = (dy: number) => n1(y - dy),
    d =
      `M${X(0)} ${Y(-3)} C ${X(2)} ${Y(4)} ${X(6.5)} ${Y(6.5)} ${X(8.5)} ${Y(13)}` +
      ` M${X(4)} ${Y(4.6)} C ${X(8)} ${Y(4.6)} ${X(10)} ${Y(5.6)} ${X(12)} ${Y(8.6)}`,
    tip = (dx: number, dy: number, turn: number, tone: string) =>
      `<g transform="translate(${X(dx)} ${Y(dy)}) rotate(${way * turn})">` +
      `<path d="M0 .8 C -3 -1.2 -2.8 -5 0 -7.4 C 2.8 -5 3 -1.2 0 .8 Z" fill="${tone}" stroke="${dark(p.c.accent, 0.55)}" stroke-width="1.1" stroke-linejoin="round"/>` +
      `<path d="M0 -.4 V -5.2" stroke="${dark(tone, 0.28)}" stroke-width=".6" stroke-linecap="round"/></g>`,
    stroke = (color: string, width: number, extra = "") =>
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
  return (
    stroke(TWIG.ink, 4.4) +
    stroke(TWIG.base, 2.6) +
    stroke(TWIG.lit, 0.8, ` transform="translate(-.5 -.3)"`) +
    tip(8.5, 13, 14, p.c.trim) +
    tip(12, 8.6, 50, light(p.c.accent, 0.18))
  );
}
/** Its fork of twigs, growing from the crown of a head `w` wide at (x, y). */
export const twigFork = (
  p: Painted,
  { x, y, w }: { x: number; y: number; w: number },
) => twig(p, x - w * 0.36, y + 5, -1) + twig(p, x + w * 0.36, y + 5, 1);

/** What the notes round the pet stay clear of (pet-art.ts, petKeepClear),
 *  with a head `w` wide at (x, y): the fork, its leaves included, and the
 *  leaf coat, where green notes would be lost. */
export const firstNoteBoxes = ({
  x,
  y,
  w,
}: {
  x: number;
  y: number;
  w: number;
}) => {
  const out = w * 0.36 + 18;
  return [
    { x0: x - out, x1: x + out, y0: y - 16, y1: y + 9 },
    { x0: 24.5, x1: 75.5, y0: 50, y1: 88 },
  ];
};
