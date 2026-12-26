import { BandShape } from "../graphics-list/band-shape";
import { hash, type G } from "../fx-kits";
import { FIRE } from "../fire/tones";
import { flameTongue } from "./flames";

/**
 * The body of Sunfire Pillar: a column of fire that reads as one solid thing.
 * Its sides are licked upward, three braids of flame wind up round it, and
 * it is dark at the edge and pale at the heart.
 */
export interface ColumnLook {
  /** Where it stands, and how high up it is drawn. */
  x: number;
  foot: number;
  top: number;
  /** Half its width. */
  wide: number;
  /** ms, for everything that climbs. */
  time: number;
  /** Fewer slices and braids where drawing is dear. */
  rich: boolean;
}
type Pt = { x: number; y: number };
const SLICE = 11;

/**
 * How far a side stands out at height `h`: tongues that climb, each swelling
 * up to its tip and then cut in under it, as fire does.
 */
function lick(h: number, time: number, seed: number) {
  const saw = (long: number, beat: number, at: number) => {
    const v = (h / long - time / beat + at) % 1;
    return v < 0 ? v + 1 : v;
  };
  return (
    0.34 * saw(118, 210, seed) ** 2.2 + 0.16 * saw(67, 150, seed * 2.7) ** 1.8
  );
}

/** One tone of the column: its colour, its share of the width, its licks. */
interface Tone {
  color: number;
  share: number;
  seed: number;
  /** How far it stands out past its own sides. */
  grow: number;
}
const TONES: readonly Tone[] = [
  { color: FIRE.ink, share: 1, seed: 0.13, grow: 3.5 },
  { color: FIRE.deep, share: 1, seed: 0.13, grow: 0 },
  { color: FIRE.body, share: 0.76, seed: 0.34, grow: 0 },
  { color: FIRE.gold, share: 0.48, seed: 0.71, grow: 0 },
  { color: FIRE.pale, share: 0.2, seed: 0.05, grow: 0 },
];
/** How far a tone runs on under the next one, so no floor shows between. */
const UNDER = 1.5;

/** Where a tone's two sides are, at height `h` of `high`. */
function sidesAt(look: ColumnLook, tone: Tone, h: number, high: number) {
  // It spreads where it stands on the floor and opens toward the sky.
  const skirt = 0.3 * Math.exp(-h / 30),
    w = look.wide * tone.share * (0.8 + skirt + 0.22 * (h / high)),
    mid = look.x + look.wide * 0.09 * Math.sin(h / 78 - look.time / 170);
  return {
    left: mid - w * (1 + lick(h, look.time, tone.seed)) - tone.grow,
    right: mid + w * (1 + lick(h, look.time, tone.seed + 0.47)) + tone.grow,
  };
}

const whole = new BandShape(),
  leftSide = new BandShape(),
  rightSide = new BandShape();
/**
 * Fill a tone, foot to top. Where it is solid and `over` is laid on it, only
 * its two sides are drawn: what `over` hides is never painted.
 */
function fillTone(g: G, look: ColumnLook, tone: Tone, over?: Tone) {
  const high = look.foot - look.top,
    n = Math.max(2, Math.ceil(high / (look.rich ? SLICE : SLICE * 2)));
  whole.begin();
  leftSide.begin();
  rightSide.begin();
  for (let i = 0; i <= n; i++) {
    const h = (high * i) / n,
      y = look.foot - h,
      { left, right } = sidesAt(look, tone, h, high);
    // A round foot, so it stands in the floor and not on a line.
    if (i === 0) {
      for (const k of [0.5, 0.25]) {
        const down =
          y + look.wide * tone.share * 0.3 * Math.sin(k * Math.PI) - tone.grow;
        whole.add(
          left + (right - left) * k,
          down,
          right - (right - left) * k,
          down,
        );
      }
      whole.add(left, y, right, y);
    }
    if (over) {
      const hides = sidesAt(look, over, h, high);
      leftSide.add(left, y, Math.max(left, hides.left + UNDER), y);
      rightSide.add(Math.min(right, hides.right - UNDER), y, right, y);
    } else if (i > 0) whole.add(left, y, right, y);
  }
  whole.fill(g);
  if (!over) return;
  leftSide.fill(g);
  rightSide.fill(g);
}

const flick = new BandShape();
/** One braid winding up the front of the column, thick in its middle. */
function braid(
  g: G,
  look: ColumnLook,
  phase: number,
  color: number,
  thick: number,
  alpha: number,
) {
  const high = look.foot - look.top,
    lap = look.wide * 3.4,
    climb = look.time * 0.42;
  // Each lap shows only while it crosses the front: a slanted lick of flame.
  for (
    let base = ((climb + phase * lap) % lap) - lap;
    base < high;
    base += lap
  ) {
    flick.begin();
    for (let i = 0; i <= 10; i++) {
      const k = i / 10,
        h = base + k * lap * 0.62,
        w = look.wide * (0.8 + 0.3 * Math.exp(-Math.max(0, h) / 30)) * 0.94,
        // Fat low down, drawn out to a point where it goes round.
        half = thick * 2.1 * Math.sqrt(k) * (1 - k) ** 1.1,
        x = look.x - Math.cos(k * Math.PI) * w;
      if (h < -4 || h > high) continue;
      flick.add(x, look.foot - h - half, x, look.foot - h + half * 0.7);
    }
    g.fillStyle(color, alpha);
    flick.fill(g);
  }
}

export function fireColumn(g: G, look: ColumnLook, alpha = 1) {
  if (look.foot - look.top < 4 || look.wide < 1 || alpha <= 0) return;
  TONES.forEach((tone, i) => {
    g.fillStyle(tone.color, alpha);
    // Seen through, every tone counts, all the way across.
    fillTone(g, look, tone, alpha === 1 ? TONES[i + 1] : undefined);
  });
  const braids = look.rich ? 4 : 1;
  for (let i = 0; i < braids; i++) {
    const phase = i / braids + 0.06 * hash(i),
      thick = look.wide * (0.17 + 0.12 * hash(i * 3 + 1));
    braid(g, look, phase, i % 2 ? FIRE.body : FIRE.deep, thick, 0.8 * alpha);
  }
  // It burns up out of the floor: tongues along its foot, tall ones behind.
  const foot = look.rich ? 7 : 4;
  for (let i = 0; i < foot; i++) {
    const out = ((i * 3) % foot) / (foot - 1) - 0.5,
      near = 1 - 4 * out * out;
    flameTongue(
      g,
      look.x + out * 2.5 * look.wide,
      look.foot + look.wide * 0.3 * near + 3,
      look.wide * 0.27,
      look.wide * (1.1 + 0.5 * hash(i * 5.3)),
      look.time / 85 + i * 2.3,
      alpha,
    );
  }
  // Tongues that come off its sides and burn out as they rise.
  const loose = look.rich ? 8 : 3;
  for (let i = 0; i < loose; i++) {
    const t = look.time / 620 + i / loose,
      n = Math.floor(t) * loose + i,
      k = t % 1,
      side = n % 2 ? 1 : -1,
      h = (0.08 + 0.6 * hash(n)) * (look.foot - look.top) + k * 90,
      x = look.x + side * look.wide * (0.92 + 0.5 * k),
      y = look.foot - h,
      s = look.wide * 0.24 * (1 - k) * Math.min(1, k * 6);
    if (y < look.top || s < 1) continue;
    const drop = (r: number): Pt[] => [
      { x: x + side * r * 0.5, y: y - r * 3 },
      { x: x + r, y: y - r * 0.3 },
      { x, y: y + r },
      { x: x - r, y: y - r * 0.3 },
    ];
    g.fillStyle(FIRE.deep, alpha).fillPoints(drop(s), true);
    g.fillStyle(FIRE.gold, alpha).fillPoints(drop(s * 0.55), true);
  }
}
