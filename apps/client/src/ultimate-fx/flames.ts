import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { BandShape } from "../graphics-list/band-shape";
import type { G } from "../fx-kits";

/**
 * Drawn flames for the fire ultimates and moves: solid tongues in three tones,
 * dark at the edge and pale at the heart, that lick upward. Tools only.
 */
export interface FireTones {
  ink: number;
  deep: number;
  body: number;
  gold: number;
  pale: number;
}
export const FIRE: FireTones = {
  ink: 0x5a1208,
  deep: 0xd8391a,
  body: 0xff7a22,
  gold: 0xffc23c,
  pale: 0xfff0b0,
};

/** Fire in a fighter's colour: a warm one burns as fire does, a skin's cold
 * one in its own tones. */
export const fireTones = (color: number): FireTones =>
  color >> 16 > (color & 0xff) * 1.4
    ? FIRE
    : {
        ink: mixColour(color, 0x120818, 0.78),
        deep: mixColour(color, 0x1c0c30, 0.42),
        body: color,
        gold: mixColour(color, 0xffffff, 0.5),
        pale: mixColour(color, 0xffffff, 0.86),
      };

/** The way a flame burns from its foot: its length and its direction. */
interface Way {
  long: number;
  /** From the foot to the tip, one unit long. */
  x: number;
  y: number;
}
const UP = { x: 0, y: -1 };
/**
 * How a flame is shaped: one `lick`; a `fork` of two tips from one foot; a
 * `curl` that bends one way and back.
 */
export type FlameShape = "lick" | "fork" | "curl";
interface Bend {
  /** How far aside its tip is, and how far its middle swings the other way. */
  lean: number;
  curl: number;
}
/** Where along a flame its outline is drawn: closest where it is round. */
const ALONG = [0, 0.035, 0.11, 0.22, 0.42, 0.62, 0.82, 1];
const FULLEST = 0.22;
/** What every tongue is there, worked out once. */
const STATIONS = ALONG.map((k) => ({
  k,
  /** Its half width, as a share of its widest. */
  half:
    k < FULLEST
      ? Math.sqrt(1 - (1 - k / FULLEST) ** 2)
      : 1 - ((k - FULLEST) / (1 - FULLEST)) ** 1.25,
  /** How much of its lean and of its curl it has there. */
  leans: k * k,
  curls: Math.sin(k * Math.PI * 1.5) * k,
}));
const tongue = new BandShape();
/** One tongue: a round foot at (x, y) drawn out `long` to a bent tip. */
function fillTongue(
  g: G,
  x: number,
  y: number,
  wide: number,
  long: number,
  way: Way,
  { lean, curl }: Bend,
) {
  tongue.begin();
  for (const { k, half, leans, curls } of STATIONS) {
    const bend = lean * leans + curl * curls,
      across = wide * half,
      mx = x + way.x * long * k - way.y * bend,
      my = y + way.y * long * k + way.x * bend,
      sx = way.y * across,
      sy = way.x * across;
    tongue.add(mx + sx, my - sy, mx - sx, my + sy);
  }
  tongue.fill(g);
}

/** The tones a flame is laid in: share of its width, share of its length. */
const LAYERS = [
  ["ink", 1.24, 1.1],
  ["deep", 1, 1],
  ["body", 0.76, 0.8],
  ["gold", 0.5, 0.56],
  ["pale", 0.26, 0.34],
] as const;
/** A flame of any shape from its foot, laid tone over tone. */
function flame(
  g: G,
  x: number,
  y: number,
  wide: number,
  way: Way,
  lean: number,
  shape: FlameShape,
  tones: FireTones,
  alpha: number,
) {
  const curl = shape === "curl" ? -Math.sign(lean || 1) * wide * 0.9 : 0,
    // A fork's second tip: shorter, and off to the other side.
    second = -Math.sign(lean || 1) * wide * 1.7;
  for (const [tone, w, k] of LAYERS) {
    if (tone === "pale" && way.long <= 22) continue;
    // Each tone's foot sits inside the one under it.
    const inset = (1 - w) * wide * 0.5,
      [fx, fy] = [x + way.x * inset, y + way.y * inset],
      draw = (across: number, long: number, bend: Bend) =>
        fillTongue(g, fx, fy, across, long, way, bend);
    g.fillStyle(tones[tone], alpha);
    if (shape === "fork" && tone !== "pale")
      draw(wide * w * 0.74, way.long * k * 0.68, { lean: second * k, curl: 0 });
    draw(wide * w, way.long * k, { lean: lean * k, curl: curl * k });
  }
}

/**
 * A flame that flares up and goes out: `tall`, the share of its height, and
 * `alpha`. Up by `rises`, going from `goes`, out at `out` (in `k`'s own unit).
 * It fades at its full height: a flame that shrank away would end as a speck.
 */
export const flare = (k: number, rises: number, goes: number, out = 1) => ({
  tall: smoothstep(0, rises, k),
  alpha: 1 - smoothstep(goes, out, k),
});

/**
 * A tongue of fire standing at (x, y); `beat` is its own time in radians, and
 * `blown` how far the wind carries its tip aside.
 */
export function flameTongue(
  g: G,
  x: number,
  y: number,
  wide: number,
  tall: number,
  beat: number,
  alpha = 1,
  { tones = FIRE, blown = 0 }: { tones?: FireTones; blown?: number } = {},
) {
  if (alpha <= 0 || tall <= 1) return;
  const h = tall * (1 + 0.16 * Math.sin(beat)),
    lean = blown + wide * 0.9 * Math.sin(beat * 0.7 + 1);
  flame(g, x, y, wide, { ...UP, long: h }, lean, "lick", tones, alpha);
}

/** Fire drawn out along `way` from (x, y): behind what flies, or blown on. */
export function flameTail(
  g: G,
  x: number,
  y: number,
  wide: number,
  long: number,
  way: number,
  beat: number,
  alpha = 1,
  tones: FireTones = FIRE,
  shape: FlameShape = "lick",
) {
  if (alpha <= 0 || long <= 1) return;
  const h = long * (1 + 0.12 * Math.sin(beat)),
    lean = wide * 0.8 * Math.sin(beat * 0.7 + 1),
    to = { x: Math.cos(way), y: Math.sin(way), long: h };
  flame(g, x, y, wide, to, lean, shape, tones, alpha);
}
