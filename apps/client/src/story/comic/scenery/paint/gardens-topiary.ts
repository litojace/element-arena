/**
 * Bramble's work in Inkwell Gardens' maze (chapter 3, "The Gardener"), near
 * the eye: a hedge clipped into a sitting cat, round enough to pat, its
 * clippings on the ground; and what Bramble has about it.
 *
 * - `gardens-topiary`, `-lit`: the cat by moonlight; what Duskveil's
 *   lantern, low on its right, adds;
 * - `gardens-shears`, `gardens-quill-leaves`: on Bramble's belly and in its
 *   quills (cast/gardens-people.ts).
 */
import {
  castShade,
  clamp01,
  css,
  hash01,
  ink,
  mix,
  rng,
  tone,
  type Ctx,
} from "./brush";
import { rod } from "./gardens-build";
import { coat, leaf, leafGreen } from "./gardens-leaves";
import { GARDEN } from "./gardens-palette";
import { tuft } from "./gardens-plants";
import { paintLamplight, paintMoonlit, type NightScene } from "./night";
import type { ScenePicture } from "./scene-picture";

const W = 760,
  H = 820;
/** Where the cat sits: the ground under its paws. */
const FOOT = 778;

/** A clipped ball: its middle and its radius. */
type Ball = readonly [x: number, y: number, r: number];

/** The deepest ball at a point, and where on it: -1 to 1 each way. */
function ballAt(balls: readonly Ball[], x: number, y: number) {
  let best = -Infinity,
    u = 0,
    v = 0;
  for (const [bx, by, r] of balls) {
    const dx = (x - bx) / r,
      dy = (y - by) / r;
    const rise = (1 - dx * dx - dy * dy) * r;
    if (rise > best) [best, u, v] = [rise, dx, dy];
  }
  return { rise: best, u, v };
}

/**
 * Balls clipped into one mass: each rounds away from the moon, up on the
 * left, and where two meet there is a dark fold; leaf tips past its edge.
 */
function clipped(c: Ctx, balls: readonly Ball[], seed: number, size: number) {
  const outline = () => {
    c.beginPath();
    for (const [x, y, r] of balls) {
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, Math.PI * 2);
    }
  };
  const light = (x: number, y: number) => {
    const { u, v } = ballAt(balls, x, y);
    const rim = clamp01((Math.hypot(u, v) - 0.72) / 0.28);
    return clamp01(0.62 - u * 0.42 - v * 0.52 - rim * 0.26);
  };
  outline();
  c.fillStyle = css(tone(GARDEN.hedgeDeep, -0.35));
  c.fill();
  c.save();
  outline();
  c.clip();
  const x0 = Math.min(...balls.map(([x, , r]) => x - r)),
    x1 = Math.max(...balls.map(([x, , r]) => x + r)),
    y0 = Math.min(...balls.map(([, y, r]) => y - r)),
    y1 = Math.max(...balls.map(([, y, r]) => y + r));
  coat(c, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, seed, size, light);
  c.restore();
  const r = rng(seed + 50);
  for (const [x, y, radius] of balls)
    for (let a = 0; a < Math.PI * 2; a += (size * 0.5) / radius) {
      const at = a + (r() - 0.5) * 0.1,
        px = x + Math.cos(at) * radius,
        py = y + Math.sin(at) * radius;
      if (py > FOOT - 4 || ballAt(balls, px, py).rise > 1.5) continue;
      leaf(
        c,
        px,
        py,
        size * (0.6 + r() * 0.4),
        at + (r() - 0.5) * 1.3,
        tone(leafGreen(light(px, py)), (r() - 0.5) * 0.24),
      );
    }
}

/** An ear: two cuts of the shears to a point, dark inside. */
function ear(c: Ctx, x: number, y: number, lean: number, seed: number) {
  const tall = 150,
    half = 62;
  const cut = (k: number) => {
    c.beginPath();
    c.moveTo(x - half * k, y + 26);
    c.quadraticCurveTo(
      x - half * 0.7 * k + lean * 0.4,
      y - tall * 0.5 * k,
      x + lean,
      y - tall * k,
    );
    c.quadraticCurveTo(
      x + half * 0.7 * k + lean * 0.4,
      y - tall * 0.5 * k,
      x + half * k,
      y + 26,
    );
    c.closePath();
  };
  const grow = (k: number, s: number, dim: number) => {
    cut(k);
    c.save();
    c.clip();
    c.fillStyle = css(tone(GARDEN.hedgeDeep, -0.35));
    c.fill();
    coat(
      c,
      { x: x - half - 10, y: y - tall - 6, w: half * 2 + 40, h: tall + 40 },
      seed + s,
      19,
      (px, py) => 0.72 - (px - x) / 260 - ((py - y + tall) / tall) * 0.2 - dim,
    );
    c.restore();
  };
  grow(1, 0, 0);
  grow(0.56, 1, 0.56);
  const r = rng(seed + 9);
  for (let i = 0; i <= 13; i++)
    for (const side of [-1, 1]) {
      const t = i / 13;
      const px = x + side * half * (1 - t) ** 0.85 + lean * t + (r() - 0.5) * 5,
        py = y + 14 - (tall + 12) * t;
      leaf(
        c,
        px,
        py,
        14 + r() * 7,
        -Math.PI / 2 + side * (0.7 - t * 0.4) + (r() - 0.5) * 0.6,
        leafGreen(clamp01(0.68 - side * 0.2 + (r() - 0.5) * 0.3)),
      );
    }
}

/** A line cut into the leaves: the dark inside a hedge, soft at its edges. */
function groove(c: Ctx, path: () => void, wide: number) {
  path();
  c.lineCap = "round";
  rod(c, wide + 8, css(tone(GARDEN.hedgeDeep, -0.3), 0.6));
  path();
  rod(c, wide, css(tone(GARDEN.hedgeDeep, -0.72), 0.95));
}

/** Its face: eyes shut, a small smile, a nose left standing. */
function face(c: Ctx, x: number, y: number) {
  for (const side of [-1, 1])
    groove(
      c,
      () => {
        c.beginPath();
        c.arc(x + side * 66, y - 22, 27, Math.PI * 0.14, Math.PI * 0.86);
      },
      10,
    );
  groove(
    c,
    () => {
      c.beginPath();
      c.moveTo(x - 42, y + 40);
      c.quadraticCurveTo(x - 24, y + 66, x, y + 42);
      c.quadraticCurveTo(x + 24, y + 66, x + 42, y + 40);
    },
    8,
  );
  const r = rng(5);
  for (let i = 0; i < 9; i++)
    leaf(
      c,
      x + (r() - 0.5) * 22,
      y + 26 + (r() - 0.5) * 12,
      15,
      r() * 6,
      tone(GARDEN.hedgeLit, 0.12),
    );
}

/** What the shears took off, lying where it fell. */
function clippings(c: Ctx) {
  const r = rng(33);
  for (let i = 0; i < 90; i++) {
    const x = 20 + r() * (W - 40),
      y = FOOT - 10 + r() * 40;
    leaf(
      c,
      x,
      y,
      12 + r() * 11,
      r() * Math.PI,
      tone(leafGreen(0.35 + r() * 0.55), -0.12),
    );
  }
}

function cat(c: Ctx) {
  castShade(
    c,
    (s) => {
      s.beginPath();
      s.ellipse(400, FOOT + 4, 320, 26, 0, 0, Math.PI * 2);
      s.fill();
    },
    12,
  );
  // Its tail round to the front, fat as a bolster.
  const tail: Ball[] = Array.from({ length: 12 }, (_, i) => {
    const t = i / 11;
    return [
      610 + Math.sin(t * 2.6) * 62 - t * 26,
      FOOT - 52 - t * 268,
      50 - t * 14,
    ];
  });
  clipped(c, tail, 11, 23);
  clipped(
    c,
    [
      [360, 560, 168],
      [350, 470, 138],
      [470, 640, 138],
      [250, 650, 128],
    ],
    21,
    26,
  );
  // Haunch, then the front paws under its chest.
  clipped(c, [[498, 676, 104]], 31, 25);
  clipped(
    c,
    [
      [286, 640, 58],
      [282, 700, 54],
      [272, 734, 48],
    ],
    41,
    23,
  );
  clipped(
    c,
    [
      [388, 646, 58],
      [388, 704, 54],
      [380, 736, 48],
    ],
    43,
    23,
  );
  ear(c, 254, 226, -34, 61);
  ear(c, 410, 226, 34, 71);
  clipped(
    c,
    [
      [332, 282, 142],
      [262, 318, 88],
      [402, 318, 88],
    ],
    51,
    24,
  );
  face(c, 332, 300);
  clippings(c);
  for (let i = 0; i < 20; i++)
    tuft(
      c,
      40 + hash01(i, 3) * (W - 80),
      FOOT + 10 + hash01(i, 4) * 24,
      16 + hash01(i, 5) * 12,
      i,
    );
}

const SCENE: NightScene<"near"> = {
  w: W,
  h: H,
  // Out on the lawn, with the moon full on it.
  moon: () => 1.3,
  daylight(c, lamps) {
    cat(c);
    lamps.add("near", {
      x: W + 60,
      y: 600,
      reach: 960,
      power: 1.25,
      halo: 0,
      shine: () => {},
    });
  },
};

/** Garden shears, open a little, lying on their back. */
const SHEARS: ScenePicture = {
  w: 120,
  h: 120,
  paint(c) {
    const half = (side: 1 | -1) => {
      c.save();
      c.translate(60, 62);
      c.scale(side, 1);
      c.rotate(0.24);
      c.beginPath();
      c.moveTo(-6, 4);
      c.quadraticCurveTo(-11, -30, 0, -54);
      c.quadraticCurveTo(9, -28, 6, 4);
      c.closePath();
      const steel = c.createLinearGradient(-10, 0, 9, 0);
      steel.addColorStop(0, css(GARDEN.stoneLit));
      steel.addColorStop(0.5, css(GARDEN.tileLit));
      steel.addColorStop(1, css(GARDEN.tile));
      c.fillStyle = steel;
      c.fill();
      ink(c, 2.4, 0.85);
      c.beginPath();
      c.moveTo(-3, -4);
      c.lineTo(-1, -42);
      c.lineCap = "round";
      rod(c, 1.6, css([255, 255, 255], 0.7));
      // Its handle, turned wood with a worn grip.
      c.beginPath();
      c.roundRect(-6, 4, 12, 46, 6);
      const wood = c.createLinearGradient(-6, 0, 6, 0);
      wood.addColorStop(0, css(tone(GARDEN.timberLit, 0.2)));
      wood.addColorStop(1, css(GARDEN.timber));
      c.fillStyle = wood;
      c.fill();
      ink(c, 2.4, 0.85);
      c.fillStyle = css(GARDEN.lanterns[1]);
      c.beginPath();
      c.rect(-6, 34, 12, 7);
      c.fill();
      ink(c, 1.4, 0.7);
      c.restore();
    };
    half(-1);
    half(1);
    c.beginPath();
    c.arc(60, 62, 5.5, 0, Math.PI * 2);
    c.fillStyle = css(GARDEN.bronze);
    c.fill();
    ink(c, 1.8, 0.85);
  },
};

/** A day's work caught in its quills. */
const QUILL_LEAVES: ScenePicture = {
  w: 200,
  h: 100,
  paint(c) {
    for (const [x, y, s, a, l] of [
      [26, 72, 30, -2.5, 0.5],
      [58, 38, 36, -1.95, 0.9],
      [98, 24, 32, -1.4, 0.7],
      [120, 40, 26, -0.7, 0.95],
      [150, 46, 36, -1.0, 0.6],
      [176, 76, 28, -0.4, 0.85],
    ] as const)
      leaf(c, x, y, s, a, mix(leafGreen(l), GARDEN.hedgeLit, 0.3));
  },
};

export const TOPIARY: Record<string, ScenePicture> = {
  "gardens-topiary": { w: W, h: H, paint: (c) => paintMoonlit(c, SCENE) },
  "gardens-topiary-lit": {
    w: W,
    h: H,
    paint: (c) => void paintLamplight(c, SCENE, "near"),
  },
  "gardens-shears": SHEARS,
  "gardens-quill-leaves": QUILL_LEAVES,
};
