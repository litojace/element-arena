import { redesignOf } from "../champion-redesign/registry";
import { malletHead } from "./legend-details";
import type { Kit } from "./modern-designs";

/**
 * Lights a redesigned champion carries hang the way real ones do: by a cord
 * from the end of a rod, or by threads from a crook. Today's champions keep
 * their own drawings.
 */
type Spot = readonly [number, number];
type View = Pick<Kit, "back" | "side" | "ink">;

interface HungLantern {
  /** The lantern's middle. */
  x: number;
  y: number;
  /** What is drawn round that middle, at the size it hangs in. */
  hung: (svg: string) => string;
  /** The rod in the paw and the cord from its end. */
  rod?: string;
}
/** The rabbit lantern's half height, as its skin draws it. */
export const LANTERN_HALF = 17;
/** Its size on a cord: clear of the rod, the paw and the face. */
const SIZE = 0.7;
/** The cord goes from the rod's end to the lantern's top cap. */
const CORD = 7;
/** The rod, foot to tip, on the arm part in the finished picture's units. */
const ROD = {
  front: { d: "M131.5 166L149 86Q151 78 157.5 80.5", tip: [157.5, 80.5] },
  /** Facing left. */
  side: { d: "M92.5 156L43 125Q36 120.5 33 124", tip: [33, 124] },
} as const satisfies Record<string, { d: string; tip: Spot }>;

const stroke = (d: string, color: string, width: number, mark = "") =>
  `<path${mark && ` data-hung="${mark}"`} d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

/**
 * Where Astrabun's Trung Thu lantern is: on the mallet's head today; on a
 * redesigned one, hung from the end of a bamboo rod.
 */
export function rabbitLantern(k: View): HungLantern {
  if (!redesignOf("astrabun")) return { ...malletHead(k), hung: (svg) => svg };
  const { d, tip } = k.side ? ROD.side : ROD.front,
    [x, end] = tip,
    cap = end + CORD,
    y = cap + LANTERN_HALF * SIZE;
  const rod =
    stroke(d, k.ink, 5.4) +
    stroke(d, "#4c9a5a", 3.2, "rod") +
    stroke(`M${x} ${end}L${x} ${cap}`, k.ink, 1.3, "cord");
  // The right-facing view is the left one mirrored.
  const mirrored = k.side > 0,
    at = mirrored ? 200 - x : x;
  return {
    x: at,
    y,
    hung: (svg) =>
      `<g transform="translate(${at} ${y}) scale(${SIZE}) translate(${-at} ${-y})">${svg}</g>`,
    rod: mirrored ? `<g transform="matrix(-1 0 0 1 200 0)">${rod}</g>` : rod,
  };
}

interface LampColors {
  dish: string;
  rim: string;
  bright: string;
}
/**
 * Duskveil's oil lamp under a redesigned crook: a dish on three threads,
 * its flame free in the middle. (x, y) is where the crook's light glows.
 */
export function threadedLamp(
  k: Pick<Kit, "lume">,
  { x, y }: { x: number; y: number },
  { dish, rim, bright }: LampColors,
) {
  const knot = y - 6,
    lip = y + 8.5,
    half = 9.5;
  const threads = `M${x - half} ${lip}L${x} ${knot}L${x + half} ${lip}`;
  return (
    stroke(`M${x} ${knot}L${x} ${lip}`, rim, 0.7) +
    `<path d="M${x - half} ${lip}Q${x} ${lip + 10} ${x + half} ${lip}Z" fill="${dish}" stroke="${rim}" stroke-width="0.8"/>` +
    k.lume(
      "pulse",
      `<path data-hung="flame" d="M${x} ${knot + 5}Q${x - 3.4} ${lip - 4} ${x} ${lip - 0.6}Q${x + 3.4} ${lip - 4} ${x} ${knot + 5}Z" fill="#ffd27a" stroke="#ff8a2a" stroke-width="0.6"/>`,
      2,
      "#ffd27a",
    ) +
    stroke(threads, rim, 0.9, "threads") +
    stroke(`M${x - half} ${lip}H${x + half}`, bright, 1.5, "rim")
  );
}
