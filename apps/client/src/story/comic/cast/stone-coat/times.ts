/**
 * When each thing happens to Terradon's stone, ms from your poke: the one
 * table its picture (pebbles.ts, crumbles.ts) and its sound
 * (comic/stone-sounds.ts) both read, so what is seen is what is heard.
 */
import { GROUND, TALL, WIDE, type Point } from "./frame";
import { BREAKS, PIECES } from "./pieces";

/** When the crack runs, when its first piece lets go and how long after it
 *  each next one does, and when it is all off. */
export const CRUMBLES = { cracks: 620, falls: 1180, every: 72, ends: 2800 };

/** How far the crack has run by `t`, px: it runs 1500 a second. */
const CRACK_RUNS = 1500;
export const crackReach = (t: number) =>
  ((t - CRUMBLES.cracks) / 1000) * CRACK_RUNS;

/** What falls off it: how it flies, px/s, and its fall, px/s². */
export const GRAVITY = 1900;
export const flight = ({ x, y }: Point, i: number) => ({
  vx: (x < 400 ? -1 : 1) * (70 + ((i * 47) % 60)) - (x < 250 ? 20 : 0),
  vy: -60 - ((i * 61) % 90) - (y < 200 ? 40 : 0),
  turns: (x < 400 ? -1 : 1) * (0.7 + ((i * 29) % 10) / 9),
});
export const letsGo = (i: number) => CRUMBLES.falls + i * CRUMBLES.every;
/** How long piece `i` is on its way down, s. */
export function falls(i: number) {
  const { middle } = PIECES[i],
    { vy } = flight(middle, i);
  const down = Math.max(20, GROUND - 62 - middle.y);
  return (-vy + Math.sqrt(vy * vy + 2 * GRAVITY * down)) / GRAVITY;
}
export const lands = (i: number) => letsGo(i) + falls(i) * 1000;

/** The pebbles your poke shakes off: where each comes loose, when, how big,
 *  and which way. They fall at px/s². */
export const PEBBLES = [
  { x: 88, y: 330, at: 20, r: 9, vx: -46 },
  { x: 104, y: 262, at: 90, r: 6, vx: -70 },
  { x: 150, y: 180, at: 170, r: 8, vx: -84 },
  { x: 74, y: 400, at: 210, r: 7, vx: -30 },
  { x: 128, y: 214, at: 330, r: 5, vx: -60 },
  { x: 92, y: 306, at: 430, r: 6, vx: -52 },
] as const;
export type Pebble = (typeof PEBBLES)[number];
export const PEBBLE_GRAVITY = 1500;
/** How long it is on its way down, s. */
export const pebbleFalls = ({ y, r }: Pebble) =>
  Math.sqrt((2 * (GROUND - r - y)) / PEBBLE_GRAVITY);

/** One thing that is heard: when, and how big it is beside the others, 0 to 1. */
export interface Moment {
  at: number;
  size: number;
}

/** Of the largest of them. */
const sized = (all: readonly Moment[]): Moment[] => {
  const most = Math.max(...all.map(({ size }) => size));
  return all.map(({ at, size }) => ({ at, size: size / most }));
};

/** The crack runs in bursts of lines, one in each stretch this long, ms. */
const BURST_MS = 90;
/** Each burst: at the middle of its lines, as large as they are long. */
function crackBursts(): Moment[] {
  const on = ({ x, y }: Point) => x > 0 && x < WIDE && y > 0 && y < TALL;
  const lines = BREAKS.filter(({ from, to }) => on(from) && on(to)).map(
    ({ from, to, far }) => ({
      at: CRUMBLES.cracks + (far / CRACK_RUNS) * 1000,
      long: Math.hypot(to.x - from.x, to.y - from.y),
    }),
  );
  const first = Math.min(...lines.map(({ at }) => at));
  const bursts = new Map<number, { long: number; sum: number }>();
  for (const { at, long } of lines) {
    const n = Math.floor((at - first) / BURST_MS);
    const burst = bursts.get(n) ?? { long: 0, sum: 0 };
    bursts.set(n, { long: burst.long + long, sum: burst.sum + at * long });
  }
  return [...bursts.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, { long, sum }]) => ({ at: sum / long, size: long }));
}

/** How large a piece is, px². */
const areaOf = (outline: readonly Point[]) =>
  Math.abs(
    outline.reduce((sum, a, i) => {
      const b = outline[(i + 1) % outline.length];
      return sum + a.x * b.y - b.x * a.y;
    }, 0),
  ) / 2;

/** What its sound follows, in the order it happens. */
export const STONE_MOMENTS = {
  /** Each pebble as it comes loose, and as it reaches the ground. */
  loosens: sized(PEBBLES.map(({ at, r }) => ({ at, size: r }))),
  taps: sized(
    PEBBLES.map((p) => ({ at: p.at + pebbleFalls(p) * 1000, size: p.r })),
  ),
  cracks: sized(crackBursts()),
  /** Each piece as it lets go, and as it lands. */
  letsGo: sized(
    PIECES.map(({ outline }, i) => ({ at: letsGo(i), size: areaOf(outline) })),
  ),
  lands: sized(
    PIECES.map(({ outline }, i) => ({ at: lands(i), size: areaOf(outline) })),
  ),
} as const;
