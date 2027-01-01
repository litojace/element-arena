/**
 * Far lightning in a modeled storm zone's sky: a few bolts beside the court,
 * one at a time and seldom. Each is one still picture whose alpha rises in a few
 * frames and dies away slowly: nothing is drawn or made in a fight, and nothing
 * flashes (one bolt in 6 to 10 seconds, never the whole screen).
 */
import type Phaser from "phaser";
import type { SpirePiece } from "../spire-court-art";

type Ctx = CanvasRenderingContext2D;
type Img = Phaser.GameObjects.Image;

/** A bolt's place: the middle of its top end, and how far it strikes down
 * (world px). `turned`: the same picture seen in a mirror. */
export interface SkyBolt {
  x: number;
  y: number;
  long: number;
  shape: 0 | 1;
  turned?: boolean;
}

/** The pictures' size (world px at a scale of 1; they are soft, and shown larger). */
const WIDE = 64,
  TALL = 150;
/** The two shapes: a trunk from the top down, and a branch or two off it. */
const SHAPES: readonly (readonly (readonly [number, number])[])[][] = [
  [
    [
      [33, 4],
      [29, 20],
      [36, 33],
      [27, 52],
      [33, 66],
      [24, 88],
      [30, 102],
      [25, 122],
      [28, 146],
    ],
    [
      [36, 33],
      [45, 50],
      [43, 62],
      [52, 82],
    ],
    [
      [24, 88],
      [15, 104],
      [17, 116],
      [10, 130],
    ],
  ],
  [
    [
      [28, 4],
      [34, 24],
      [27, 38],
      [37, 58],
      [33, 74],
      [42, 94],
      [36, 112],
      [41, 146],
    ],
    [
      [37, 58],
      [26, 76],
      [28, 88],
      [17, 108],
    ],
  ],
];
/** The bolt's own light, and the clouds' round it ("r,g,b"). */
const CORE = "246,242,255",
  GLOW = "168,160,255";

function paintBolt(c: Ctx, lines: (typeof SHAPES)[number]) {
  // The cloud it lights from within.
  c.save();
  c.scale(WIDE / TALL, 1);
  const lit = c.createRadialGradient(TALL / 2, 66, 4, TALL / 2, 66, 72);
  lit.addColorStop(0, `rgba(${GLOW},0.30)`);
  lit.addColorStop(0.5, `rgba(${GLOW},0.12)`);
  lit.addColorStop(1, `rgba(${GLOW},0)`);
  c.fillStyle = lit;
  c.fillRect(0, 0, TALL, TALL);
  c.restore();
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  for (const [i, line] of lines.entries()) {
    const top = line[0][1],
      foot = line[line.length - 1][1];
    for (const [width, rgb, alpha] of [
      [9, GLOW, 0.16],
      [4.2, GLOW, 0.34],
      [1.5, CORE, 0.95],
    ] as const) {
      // It comes out of a cloud and goes into one: no hard end.
      const fade = c.createLinearGradient(0, top, 0, foot);
      const full = i ? alpha * 0.6 : alpha;
      fade.addColorStop(0, `rgba(${rgb},${i ? full : 0})`);
      fade.addColorStop(0.18, `rgba(${rgb},${full})`);
      fade.addColorStop(0.6, `rgba(${rgb},${full})`);
      fade.addColorStop(1, `rgba(${rgb},0)`);
      c.strokeStyle = fade;
      c.lineWidth = i ? width * 0.7 : width;
      c.beginPath();
      for (const [x, y] of line) c.lineTo(x, y);
      c.stroke();
    }
  }
  c.restore();
}

export const BOLT_PIECES: readonly SpirePiece[] = SHAPES.map((lines, i) => ({
  name: `bolt${i}`,
  x: 0,
  y: 0,
  w: WIDE,
  h: TALL,
  paint: (c: Ctx) => paintBolt(c, lines),
}));

/** One bolt in every so many ms, and how far each comes early or late. */
const EVERY = 8000,
  LOOSE = 1000;
/** How fast it lights, and how slowly it dies away (ms). */
const RISE = 90,
  FALL = 1100;
/** Reduce motion's one still bolt: how faint, and how slowly it comes (ms). */
const STILL = 0.32,
  COMES = 1600;

/** How early or late the nth strike comes (ms): each its own, always the same. */
const late = (n: number) => LOOSE * Math.sin(n * 12.9898);

/**
 * How bright each of `many` bolts is (0–1), `since` ms after the floor came into
 * sight. Low: the first alone, as often as ever. Reduced: the first alone, which
 * fades in and stays faint.
 */
export function boltLight(
  since: number,
  many: number,
  { low, reduced }: { low: boolean; reduced: boolean },
): number[] {
  const light = Array.from({ length: many }, () => 0);
  if (!many) return light;
  if (reduced) {
    light[0] = STILL * Math.min(1, Math.max(0, since / COMES));
    return light;
  }
  const n = Math.floor(since / EVERY);
  // (Mid-slot, give or take: a strike never crosses into the next slot.)
  const t = since - (n + 0.5) * EVERY - late(n);
  if (t > 0 && t < RISE + FALL)
    light[low ? 0 : n % many] =
      t < RISE ? t / RISE : (1 - (t - RISE) / FALL) ** 2;
  return light;
}

/** The bolts of the floor on show. */
export class SkyBolts {
  private since?: number;
  private readonly images: Img[];
  /** `place`: puts one of the floor's pieces in the sky. */
  constructor(
    spots: readonly SkyBolt[],
    /** How many of a piece's own px make a world px. */
    density: number,
    place: (name: string) => Img,
  ) {
    this.images = spots.map(({ x, y, long, shape, turned }) => {
      const size = long / TALL / density;
      return place(`bolt${shape}`)
        .setPosition(x, y)
        .setOrigin(0.5, 0)
        .setScale(turned ? -size : size, size)
        .setAlpha(0);
    });
  }
  update(now: number, low: boolean, reduced: boolean) {
    this.since ??= now;
    const light = boltLight(now - this.since, this.images.length, {
      low,
      reduced,
    });
    this.images.forEach((img, i) => img.setAlpha(light[i]));
  }
  destroy() {
    for (const img of this.images) img.destroy();
  }
}
