/**
 * Broad basalt steps seen from close by their foot (chapter 6: the Terrace
 * stair, the first flight of the climb): each a dressed riser and a worn
 * tread, nearer ones taller and wider.
 */
import { fbm, grain, ink, mix, trace, type Ctx } from "./brush";
import { blocksAt } from "./peaks-houses";
import { PEAKS, aired, peaksShade, type PeaksLight } from "./peaks-light";

/** One stair: where it stands, and its steps from the ground up. */
export interface BroadStair {
  /** Its middle, and the ground at its foot. */
  x: number;
  foot: number;
  n: number;
  /** The lowest step's height, and how much of its top shows. */
  rise: number;
  tread: number;
  /** Half its width far up, and how much more at the lowest step. */
  half: number;
  spread: number;
  /** How far from the middle feet have worn it. */
  worn: number;
  seed: number;
}

/** Step `i`, counted up from the ground: its foot, height and half width. */
export function stepOf(s: BroadStair, i: number) {
  const near = 1 / (1 + i * 0.16);
  const sum = Array.from({ length: i }, (_, j) => 1 / (1 + j * 0.16)).reduce(
    (a, b) => a + b,
    0,
  );
  const foot = s.foot - sum * (s.rise + s.tread),
    rise = s.rise * near;
  return {
    foot,
    rise,
    tread: s.tread * near,
    top: foot - rise,
    half: s.half + near * s.spread,
  };
}

/** The top step's tread: where the stair comes out. */
export const headOfStair = (s: BroadStair) => stepOf(s, s.n - 1).top;

export function broadStep(c: Ctx, s: BroadStair, i: number, light: PeaksLight) {
  const { rise, tread, half, top } = stepOf(s, i);
  const x0 = s.x - half,
    w = half * 2;
  const back = half - tread * 1.6;
  const riser = () => {
    c.beginPath();
    c.rect(x0, top, w, rise);
  };
  riser();
  grain(c, { x: x0, y: top, w, h: rise }, 1.5, (x, y) => {
    const v = (y - top) / rise;
    return [
      ...blocksAt(
        x,
        y - top + i * 400,
        rise * 1.02,
        s.seed + i,
        -0.1 - v * 0.24,
        light,
        0,
      ),
      255,
    ];
  });
  riser();
  ink(c, 2.4, 0.8);
  const land = () =>
    trace(c, [
      [x0, top],
      [s.x - back, top - tread],
      [s.x + back, top - tread],
      [x0 + w, top],
    ]);
  land();
  grain(c, { x: x0, y: top - tread, w, h: tread }, 1.5, (x, y) => {
    // Hollowed and paler in the middle, where everyone climbs.
    const worn = Math.exp(-(((x - s.x) / s.worn) ** 2)) * 0.2;
    const v = (top - y) / tread;
    const n = fbm(x / 60, y / 6, s.seed + 9 + i, 4);
    return [
      ...aired(
        light,
        mix(PEAKS.stone, PEAKS.ash, 0.5),
        0.22 + worn - v * 0.3 + (n - 0.5) * 0.6,
      ),
      255,
    ];
  });
  land();
  ink(c, 2, 0.7);
  // The step above throws a little shade on this one's back.
  peaksShade(
    c,
    (g) => g.fillRect(s.x - back, top - tread, back * 2, tread * 0.3),
    0.4,
    3,
  );
}
