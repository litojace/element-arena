import { hash, type G } from "../fx-kits";
import { FIRE, flameTongue } from "./flames";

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

/** The whole shape at `share` of its width, foot to top. */
function silhouette(
  look: ColumnLook,
  share: number,
  seed: number,
  grow = 0,
): Pt[] {
  const high = look.foot - look.top,
    n = Math.max(2, Math.ceil(high / (look.rich ? SLICE : SLICE * 2))),
    left: Pt[] = [],
    right: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const h = (high * i) / n,
      // It spreads where it stands on the floor and opens toward the sky.
      skirt = 0.3 * Math.exp(-h / 30),
      w = look.wide * share * (0.8 + skirt + 0.22 * (i / n)),
      sway = look.wide * 0.09 * Math.sin(h / 78 - look.time / 170),
      y = look.foot - h;
    left.push({
      x: look.x + sway - w * (1 + lick(h, look.time, seed)) - grow,
      y,
    });
    right.push({
      x: look.x + sway + w * (1 + lick(h, look.time, seed + 0.47)) + grow,
      y,
    });
  }
  // A round foot, so it stands in the floor and not on a line.
  const foot = { ...right[0] },
    round: Pt[] = [0.25, 0.5, 0.75].map((k) => ({
      x: foot.x + (left[0].x - foot.x) * k,
      y: look.foot + look.wide * share * 0.3 * Math.sin(k * Math.PI) - grow,
    }));
  return [...left, ...right.reverse(), ...round];
}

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
    const over: Pt[] = [],
      under: Pt[] = [];
    for (let i = 0; i <= 10; i++) {
      const k = i / 10,
        h = base + k * lap * 0.62,
        w = look.wide * (0.8 + 0.3 * Math.exp(-Math.max(0, h) / 30)) * 0.94,
        // Fat low down, drawn out to a point where it goes round.
        half = thick * 2.1 * Math.sqrt(k) * (1 - k) ** 1.1,
        x = look.x - Math.cos(k * Math.PI) * w;
      if (h < -4 || h > high) continue;
      over.push({ x, y: look.foot - h - half });
      under.push({ x, y: look.foot - h + half * 0.7 });
    }
    if (over.length > 1)
      g.fillStyle(color, alpha).fillPoints([...over, ...under.reverse()], true);
  }
}

export function fireColumn(g: G, look: ColumnLook, alpha = 1) {
  if (look.foot - look.top < 4 || look.wide < 1 || alpha <= 0) return;
  const layer = (color: number, share: number, seed: number, grow = 0) =>
    g
      .fillStyle(color, alpha)
      .fillPoints(silhouette(look, share, seed, grow), true);
  layer(FIRE.ink, 1, 0.13, 3.5);
  layer(FIRE.deep, 1, 0.13);
  layer(FIRE.body, 0.76, 0.34);
  layer(FIRE.gold, 0.48, 0.71);
  layer(FIRE.pale, 0.2, 0.05);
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
