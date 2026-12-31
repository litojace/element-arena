import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { hash, type G } from "../fx-kits";
import { FRONT, HEAP } from "./cloud-shapes";
import { stormCloud } from "./storm-cloud";

/**
 * Thunderstorm's cloud: heaped billows lit from the upper left, a flat dark
 * base, and its own lightning showing through from inside.
 */
const TONE = {
  ink: 0x14122b,
  base: 0x292750,
  shade: 0x3c3a6c,
  body: 0x5f5f9a,
  lit: 0x9295c8,
};
/** Lightning seen through cloud: violet first, then nearly white. */
const HAZE = 0xa98bf2,
  LIGHT = 0xfff0b8;

/** Its billows, back to front, 1 the half width: where and how big. */
const PUFFS = [
  { x: 0.02, y: -0.42, r: 0.27 },
  { x: -0.3, y: -0.33, r: 0.25 },
  { x: 0.33, y: -0.3, r: 0.24 },
  { x: -0.56, y: -0.2, r: 0.23 },
  { x: 0.6, y: -0.17, r: 0.22 },
  { x: 0.12, y: -0.24, r: 0.27 },
  { x: -0.14, y: -0.2, r: 0.26 },
  { x: -0.8, y: -0.06, r: 0.16 },
  { x: 0.82, y: -0.04, r: 0.15 },
  { x: -0.4, y: -0.12, r: 0.24 },
  { x: 0.4, y: -0.11, r: 0.23 },
  { x: 0.02, y: -0.13, r: 0.25 },
];

/**
 * Half how high its flat base is: under every billow's belly, however little
 * is heaped up yet or however far it has thinned.
 */
const LOW = 0.13;

export interface CloudLook {
  /** Half its width. */
  wide: number;
  /** 0 a wisp, 1 heaped full. */
  heap: number;
  /** 0..1: how much lightning shows inside it. */
  charge: number;
  /** How far it has thinned out: its base first, then billow by billow. */
  apart: number;
  alpha: number;
  time: number;
  /** Every small billow and shred, or only the large ones (Low). */
  rich?: boolean;
  /** Where along it its lightning is, 1 its half width. */
  root?: number;
}

/** The cloud with the middle of its flat base at (x, y). */
export function thundercloud(g: G, x: number, y: number, look: CloudLook) {
  // PROTOTYPE, until the owner picks: ?cloud=A or B.
  const trial = { A: HEAP, B: FRONT }[(globalThis as any).__cloud as string];
  if (trial) return stormCloud(g, x, y, look, trial);
  const { wide, heap, charge, apart, alpha, time } = look;
  if (alpha <= 0.01 || heap <= 0) return;
  const spread = 0.55 + 0.45 * heap;
  // Its flat base goes before the billows it carries.
  const base = 1 - smoothstep(0, 0.4, apart);
  const puffs = PUFFS.map((p, i) => {
    const roll = Math.sin(time / 700 + i * 2.1) * 0.018,
      // Each in its own time, and drifting its own way: up, and outward.
      gone = smoothstep(0.4 * hash(i * 3 + 1), 0.6 + 0.4 * hash(i * 5), apart),
      out = 1 + gone * (0.1 + 0.4 * hash(i));
    return {
      x: x + p.x * wide * out * spread,
      y: y + (p.y * heap + roll - gone * (0.05 + 0.3 * hash(i + 4))) * wide,
      r: p.r * wide * spread * (1 - 0.3 * gone),
      // It draws out into a flat wisp: small round ones would be beads.
      tall: 0.93 * (1 - 0.72 * gone),
      // The last of them go together: one alone would hang there like a plate.
      show:
        alpha *
        (1 - smoothstep(0.2, 0.95, gone)) *
        (1 - smoothstep(0.45, 0.85, apart)),
      // Low billows are in the shade of the ones above, high ones in light.
      high: Math.min(1, -p.y / 0.42),
      // How near the lightning it stands: it shines out from the middle.
      near: Math.max(0, 1 - Math.hypot(p.x, (p.y + 0.06) * 1.6) / 0.62),
    };
  });
  type Puff = (typeof puffs)[number];
  /** One round of a billow: `off` from its middle, `size` of it, `grow` px. */
  const disc = (
    color: number,
    p: Puff,
    { dx = 0, dy = 0, size = 1, grow = 0 } = {},
  ) => {
    if (p.show <= 0.01) return;
    g.fillStyle(color, p.show).fillEllipse(
      p.x + dx * p.r,
      p.y + dy * p.r * p.tall,
      (p.r * size + grow) * 2,
      (p.r * size * p.tall + grow) * 2,
      26,
    );
  };
  const slab = (color: number, grow: number) =>
    base > 0.01 &&
    g
      .fillStyle(color, alpha * base)
      .fillEllipse(
        x,
        y + 0.03 * wide,
        (wide * 0.86 * spread * (0.6 + 0.4 * base) + grow) * 2,
        (wide * LOW + grow) * 2,
        30,
      );
  slab(TONE.ink, 3);
  for (const p of puffs) disc(TONE.ink, p, { grow: 3 });
  slab(TONE.base, 0);
  // Each billow is lit along its top and falls into one common shade below,
  // so they read as one heap and not as balls.
  for (const p of puffs) {
    const lamp = charge * p.near,
      lit = (color: number, k: number) =>
        mixColour(
          mixColour(color, HAZE, Math.min(1, lamp * k * 1.6)),
          LIGHT,
          lamp * lamp * k,
        ),
      top = mixColour(TONE.body, TONE.lit, p.high);
    disc(lit(top, 0.6), p);
    disc(lit(mixColour(TONE.shade, TONE.body, 0.35 + 0.65 * p.high), 0.75), p, {
      dx: 0.05,
      dy: 0.13,
      size: 0.9,
    });
    disc(lit(mixColour(TONE.base, TONE.shade, 0.4 + 0.6 * p.high), 0.95), p, {
      dx: 0.06,
      dy: 0.34,
      size: 0.76,
    });
  }
  // Its flat underside, in full shade.
  slab(mixColour(TONE.base, HAZE, charge * 0.35), -0.02 * wide);
}
