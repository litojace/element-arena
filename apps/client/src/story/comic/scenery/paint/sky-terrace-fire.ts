/**
 * The Terrace's three great fires (chapter 6, panels 13 to 16), for a light
 * picture: each its own fire, wide where it sits in the bowl, leaning, and
 * split into tongues that curl over at their tips, with a few sparks let
 * go; and the glow they throw.
 */
import { bloom, css, hash01, mix, trace, type Ctx, type RGB } from "./brush";
import { PEAKS } from "./peaks-light";

/** One tongue of a fire, in the fire's own width (`h` in its height). */
interface Tongue {
  /** Its foot, from the bowl's middle. */
  at: number;
  w: number;
  h: number;
  /** How far its tip stands to a side of its foot, and curls past that. */
  lean: number;
  curl: number;
  /** How much it winds on its way up. */
  wind: number;
}
/** A fire: its tongues, and a lick that has let go of the top. */
interface Fire {
  tongues: readonly Tongue[];
  loose: { x: number; y: number; s: number; turn: number };
}

/** The back one, the west one and the east one: no two one shape. */
export const FIRE_SHAPES: readonly Fire[] = [
  {
    tongues: [
      { at: 0.04, w: 0.86, h: 1, lean: 0.34, curl: 0.42, wind: 0.2 },
      { at: -0.24, w: 0.56, h: 0.66, lean: -0.3, curl: -0.4, wind: 0.1 },
      { at: 0.32, w: 0.4, h: 0.4, lean: 0.36, curl: 0.3, wind: 0.05 },
    ],
    loose: { x: -0.12, y: 0.86, s: 0.17, turn: -0.4 },
  },
  {
    tongues: [
      { at: -0.06, w: 0.84, h: 0.86, lean: -0.34, curl: -0.5, wind: -0.18 },
      { at: 0.16, w: 0.62, h: 1, lean: 0.24, curl: 0.34, wind: 0.24 },
      { at: -0.34, w: 0.36, h: 0.34, lean: -0.36, curl: -0.24, wind: 0 },
      { at: 0.38, w: 0.3, h: 0.46, lean: 0.38, curl: 0.34, wind: 0.04 },
    ],
    loose: { x: -0.3, y: 1.0, s: 0.2, turn: 0.35 },
  },
  {
    tongues: [
      { at: 0.02, w: 0.9, h: 1, lean: -0.22, curl: 0.56, wind: -0.3 },
      { at: 0.28, w: 0.5, h: 0.74, lean: 0.4, curl: 0.42, wind: 0.12 },
      { at: -0.32, w: 0.42, h: 0.5, lean: -0.24, curl: -0.42, wind: -0.06 },
    ],
    loose: { x: 0.42, y: 0.92, s: 0.15, turn: 0.5 },
  },
];

type Pt = [number, number];

/** A tongue's outline, its foot's middle at (x, y), in a fire w by h. */
function tongueOf(x: number, y: number, w: number, h: number, t: Tongue): Pt[] {
  const N = 36;
  const spine = Array.from({ length: N + 1 }, (_, i): Pt => {
    const v = i / N;
    const over =
      t.lean * v ** 1.3 +
      t.wind * Math.sin(v * Math.PI * 1.7) +
      t.curl * v ** 5;
    // The tip rolls over: it climbs less as it curls.
    return [
      x + (t.at + over) * w,
      y - (v - Math.abs(t.curl) * 0.16 * v ** 6) * h * t.h,
    ];
  });
  // Full a little over its foot, then drawn out to a point.
  const half = (v: number) =>
    ((t.w * w) / 2) *
    (0.86 + 0.3 * Math.sin(Math.min(1, v * 3) * Math.PI)) *
    (1 - v) ** 0.85;
  const side = (e: -1 | 1) =>
    spine.map(([px, py], i): Pt => {
      const [ax, ay] = spine[Math.max(0, i - 1)],
        [bx, by] = spine[Math.min(N, i + 1)];
      const long = Math.hypot(bx - ax, by - ay) || 1;
      const d = e * half(i / N);
      return [px - ((by - ay) / long) * d, py + ((bx - ax) / long) * d];
    });
  return [...side(-1), ...side(1).reverse()];
}

/** A fire, its foot in a bowl `w` wide at (x, y), `h` tall. */
export function fireColumn(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  fire: Fire,
  seed: number,
) {
  const { lavaDeep, lava, flame, lavaCore } = PEAKS;
  const rising = (foot: RGB, tip: RGB, tall: number) => {
    const g = c.createLinearGradient(0, y, 0, y - tall);
    g.addColorStop(0, css(foot));
    g.addColorStop(0.6, css(mix(foot, tip, 0.55)));
    g.addColorStop(1, css(tip, 0.88));
    return g;
  };
  // Every tongue at once, each hotter skin inside the last: one fire.
  for (const [wide, tall, foot, tip] of [
    [1, 1, lava, lavaDeep],
    [0.68, 0.79, flame, lava],
    [0.38, 0.54, lavaCore, flame],
  ] as const) {
    c.fillStyle = rising(foot, tip, h * tall);
    // Its bed: wide and low, level with the coals.
    c.beginPath();
    c.ellipse(x, y, w * 0.54 * wide, w * 0.17 * wide, 0, 0, Math.PI * 2);
    c.fill();
    for (const t of fire.tongues) {
      trace(
        c,
        tongueOf(x, y, w, h * tall, {
          ...t,
          at: t.at * (0.6 + wide * 0.4),
          w: t.w * wide,
          curl: t.curl * wide,
        }),
      );
      c.fill();
    }
  }
  const { loose } = fire;
  c.save();
  c.translate(x + loose.x * w, y - loose.y * h);
  c.rotate(loose.turn);
  for (const [k, col] of [
    [1, lavaDeep],
    [0.55, lava],
  ] as const) {
    const s = loose.s * w * k;
    c.beginPath();
    c.moveTo(0, -s * 1.5);
    c.quadraticCurveTo(s * 0.75, 0, 0, s * 0.7);
    c.quadraticCurveTo(-s * 0.55, 0, 0, -s * 1.5);
    c.fillStyle = css(col, 0.9);
    c.fill();
  }
  c.restore();
  // Sparks, drifting off the way the fire leans.
  const lean = Math.sign(fire.tongues[0].lean);
  for (let i = 0; i < 7; i++) {
    const u = hash01(i, seed + 3);
    c.beginPath();
    c.arc(
      x + (lean * u * 0.7 + hash01(i, seed + 4) - 0.5) * w,
      y - h * (0.7 + u * 0.46),
      w * (0.012 + hash01(i, seed + 5) * 0.018),
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(flame, 0.95 - u * 0.45);
    c.fill();
  }
}

/** What a fire throws round itself: a picture of its own, so it breathes. */
export function fireGlow(c: Ctx, x: number, y: number, w: number, h: number) {
  bloom(c, x, y - h * 0.42, w * 2.6, h * 0.86, PEAKS.lava, 0.5);
  bloom(c, x, y - h * 0.16, w * 0.7, h * 0.3, PEAKS.lavaCore, 0.55);
}
