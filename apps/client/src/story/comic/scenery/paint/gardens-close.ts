/**
 * What stands near the eye in a close shot of Inkwell Gardens (chapter 3,
 * panels 2 and 3), by moonlight over the soft garden behind:
 *
 * - `gardens-lantern`: the jetty's stone lantern, out; `-lit`: the last
 *   flame in the gardens, what its light adds; `gardens-flame`: the flame;
 * - `gardens-hedge`: a clipped hedge, near enough to count its leaves, and
 *   the end of it; `-lit`: Duskveil's lantern behind it;
 *   `gardens-held-lantern`: that lantern, held up under its chin.
 */
import {
  clamp01,
  css,
  fbm,
  hex,
  ink,
  mix,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { duskveilLantern, OWN, OWN_FLAME } from "./duskveil-lantern";
import { rod, type Pt } from "./gardens-build";
import { stoneLantern } from "./gardens-lanterns";
import { GARDEN } from "./gardens-palette";
import { tuft } from "./gardens-plants";
import {
  paintLamplight,
  paintMoonlit,
  type Lamp,
  type Lamps,
  type NightScene,
} from "./night";
import type { ScenePicture } from "./scene-picture";

type Near = Lamps<"near">;

const LANTERN: NightScene<"near"> = {
  w: 1000,
  h: 720,
  daylight(c, lamps) {
    const lamp = stoneLantern(c, 500, 760, 640, 3);
    // (Its light has gone by the picture's edge.)
    lamps.add("near", { ...lamp, reach: 470, halo: 330, pool: undefined });
  },
};

/** A flame in its window, on its own wick, to bend and go out. */
const FLAME: ScenePicture = {
  w: 60,
  h: 90,
  paint(c) {
    const tongue = (w: number, tip: number, col: RGB, a: number) => {
      c.beginPath();
      c.moveTo(30, tip);
      c.bezierCurveTo(30 + w * 0.5, tip + 24, 30 + w, 58, 30, 82);
      c.bezierCurveTo(30 - w, 58, 30 - w * 0.3, tip + 26, 30, tip);
      c.fillStyle = css(col, a);
      c.fill();
    };
    tongue(24, 10, GARDEN.amber, 0.9);
    tongue(16, 26, GARDEN.flame, 1);
    tongue(8, 46, [255, 255, 246], 1);
  },
};

/** The hedge's top at its left end, its right end, and how deep it is. */
const HEDGE = { left: -20, right: 1700, top: 90, back: 44, foot: 452 };

/** One leaf of a hedge near the eye, `s` long, its midrib a lighter line. */
function leaf(c: Ctx, x: number, y: number, s: number, a: number, col: RGB) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(-s / 2, 0);
  c.quadraticCurveTo(-s * 0.05, -s * 0.36, s / 2, 0);
  c.quadraticCurveTo(-s * 0.05, s * 0.36, -s / 2, 0);
  c.fillStyle = css(col);
  c.fill();
  ink(c, 0.9, 0.38);
  c.beginPath();
  c.moveTo(-s * 0.42, 0);
  c.lineTo(s * 0.32, 0);
  rod(c, 1.3, css(tone(col, 0.22), 0.5));
  c.restore();
}

/** `pts` grown over with leaves, `light` from 0 at its foot to 1. */
function grown(
  c: Ctx,
  pts: readonly Pt[],
  seed: number,
  size: number,
  light: (v: number) => number,
) {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)],
    [w, h] = [Math.max(...xs) - x0, Math.max(...ys) - y0];
  trace(c, pts);
  c.fillStyle = css(tone(GARDEN.hedgeDeep, -0.35));
  c.fill();
  c.save();
  trace(c, pts);
  c.clip();
  const r = rng(seed);
  // Three coats, the deepest first: what shows between leaves is leaves.
  for (const [coat, dim] of [
    [0, -0.42],
    [1, -0.16],
    [2, 0],
  ] as const) {
    const step = size * (coat === 2 ? 0.72 : 0.62);
    for (let y = y0 - step; y < y0 + h + step; y += step)
      for (let x = x0 - step; x < x0 + w + step; x += step) {
        if (coat === 2 && r() < 0.22) continue;
        const [px, py] = [x + (r() - 0.5) * size, y + (r() - 0.5) * size];
        const clump = fbm(px / 120, py / 90, seed + 3, 3) - 0.5;
        const l = clamp01(
          light((py - y0) / h) + clump * 0.9 + (r() - 0.5) * 0.24,
        );
        const col =
          l < 0.45
            ? mix(GARDEN.hedgeDeep, GARDEN.hedge, l / 0.45)
            : mix(GARDEN.hedge, GARDEN.hedgeLit, (l - 0.45) / 0.55);
        leaf(
          c,
          px,
          py,
          size * (0.75 + r() * 0.5),
          -0.9 + (r() - 0.5) * 2.4,
          tone(col, dim),
        );
      }
  }
  c.restore();
}

/** Sprigs past a clipped edge from `a` to `b`, so it isn't a ruled line. */
function sprigs(c: Ctx, a: Pt, b: Pt, size: number, seed: number, light: RGB) {
  const r = rng(seed);
  const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (size * 0.42));
  for (let i = 0; i <= n; i++) {
    const t = (i + r() * 0.8) / n;
    leaf(
      c,
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t + (r() - 0.6) * size * 0.5,
      size * (0.7 + r() * 0.45),
      -Math.PI / 2 + (r() - 0.5) * 2.1,
      tone(light, (r() - 0.6) * 0.4),
    );
  }
}

function hedge(c: Ctx) {
  const { left, right, top, back, foot } = HEDGE;
  // Its end is cut square and turns away from us.
  const [dx, dy] = [70, back];
  const at = (x: number, y: number): Pt => [x, y];
  grown(
    c,
    [
      at(right - 4, top),
      at(right + dx, top - dy),
      at(right + dx, foot - dy),
      at(right - 4, foot),
    ],
    5,
    24,
    (v) => 0.2 - v * 0.2,
  );
  grown(
    c,
    [at(left, top), at(right, top), at(right, foot), at(left, foot)],
    2,
    27,
    (v) => 0.62 - v * 0.62,
  );
  sprigs(
    c,
    at(left + dx, top - dy),
    at(right + dx, top - dy),
    22,
    11,
    GARDEN.hedge,
  );
  grown(
    c,
    [
      at(left, top),
      at(left + dx, top - dy),
      at(right + dx, top - dy),
      at(right, top),
    ],
    3,
    24,
    () => 0.82,
  );
  sprigs(c, at(left, top), at(right, top + 4), 27, 7, GARDEN.hedgeLit);
  sprigs(
    c,
    at(right + dx - 4, top - dy + 8),
    at(right + dx - 4, foot - dy - 10),
    22,
    15,
    GARDEN.hedgeDeep,
  );
  // Grass against its foot, where the shears don't reach.
  const r = rng(21);
  for (let x = left; x < right + dx; x += 34) {
    const y = foot + 4 - Math.max(0, ((x - right) / dx) * dy);
    tuft(c, x + r() * 20, y + r() * 8, 20 + r() * 12, Math.floor(r() * 99));
  }
}

const PICTURE = { w: 1840, h: 470 };
/** Duskveil's lantern, low behind the hedge: only its light shows. */
const BEHIND: Lamp = {
  x: 1280,
  y: 30,
  reach: 640,
  power: 1.15,
  halo: 0,
  shine: () => {},
};
const HEDGE_SCENE: NightScene<"near"> = {
  ...PICTURE,
  daylight(c, lamps: Near) {
    hedge(c);
    lamps.add("near", BEHIND);
  },
};

const pair = (name: string, scene: NightScene<"near">) => {
  const { w, h } = scene;
  return {
    [name]: { w, h, paint: (c: Ctx) => void paintMoonlit(c, scene) },
    [`${name}-lit`]: {
      w,
      h,
      paint: (c: Ctx) => void paintLamplight(c, scene, "near"),
    },
  } satisfies Record<string, ScenePicture>;
};

/**
 * Duskveil's lantern held up by its ring, its flame the champion's own and
 * what it throws warm, as in the Lantern Yard (gardens-yard.ts).
 */
const HELD: ScenePicture = {
  w: 200,
  h: 200,
  paint(c) {
    const s = 5;
    c.lineCap = "round";
    c.beginPath();
    c.arc(100, 38, 4 * s, Math.PI, 0);
    rod(c, 2 * s, css(hex(OWN.dark)));
    duskveilLantern(
      c,
      { x: 100, y: 46, s },
      { ...OWN_FLAME, throws: GARDEN.amber, air: 1 },
    );
  },
};

export const CLOSE: Record<string, ScenePicture> = {
  "gardens-held-lantern": HELD,
  ...pair("gardens-lantern", LANTERN),
  "gardens-flame": FLAME,
  ...pair("gardens-hedge", HEDGE_SCENE),
};
