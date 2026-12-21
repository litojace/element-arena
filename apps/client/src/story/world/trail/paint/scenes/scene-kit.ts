/**
 * What every trail scene painter gets and shares (trail/paint/scenes/):
 * where its stop stands, the road's height anywhere, and the brushes for
 * the materials scenes are built from (fitted stone, weathered wood,
 * red rock), all in the Vale's light: a low sun in the west, so lit faces
 * look left and shade falls east (docs/story-scenery.md, "The look").
 */
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { VALE } from "../../../../comic/scenery/paint/palette";

export interface SceneAt {
  /** The stop's centre, in painting units. */
  x: number;
  y: number;
  /** The road's centre line height at x. */
  roadY: (x: number) => number;
  seed: number;
}

/** A scene: what stands behind the road, and what stands in front of it. */
export interface ScenePainter {
  back?(c: Ctx, s: SceneAt): void;
  front?(c: Ctx, s: SceneAt): void;
}

/** Half a stop's width and its token's, kept clear of props (units). */
export const STOP_CLEAR = 80;
/*
 * A scene keeps to about 230 units each side of its stop: half the gap to
 * the next (trail-layout.ts TRAIL_GAP, 450 units), so neighbouring scenes
 * meet without crowding.
 */

type Pts = readonly (readonly [number, number])[];

/**
 * A face of fitted stone: blocks in courses, each a touch different,
 * mortar lines, lit toward the west (`lit` 0..1 how much this face turns
 * to the sun), moss low in the joints, the middle worn smooth.
 */
export function stoneFace(
  c: Ctx,
  pts: Pts,
  o: { seed: number; lit: number; course?: number; base?: RGB },
) {
  const xs = pts.map(([x]) => x);
  const ys = pts.map(([, y]) => y);
  const box = {
    x: Math.min(...xs) - 2,
    y: Math.min(...ys) - 2,
    w: Math.max(...xs) - Math.min(...xs) + 4,
    h: Math.max(...ys) - Math.min(...ys) + 4,
  };
  const course = o.course ?? 16;
  const base = o.base ?? VALE.stone;
  trace(c, pts);
  c.fillStyle = css(base);
  c.fill();
  trace(c, pts);
  grain(c, box, 1.5, (x, y) => {
    const row = Math.floor(y / course);
    const off = (row % 2) * course * 0.9;
    const block = Math.floor((x + off) / (course * 1.8));
    const bx = (x + off) % (course * 1.8);
    const by = y % course;
    let col = tone(base, (o.lit - 0.5) * 0.5);
    col = tone(col, (valueNoise(block, row, o.seed) - 0.5) * 0.22);
    col = tone(col, (fbm(x / 7, y / 7, o.seed + 3, 3) - 0.5) * 0.18);
    // Mortar joints: thin and dark, moss gathering low in them.
    if (by < 1.6 || bx < 1.6) {
      col = tone(col, -0.32);
      if (y > box.y + box.h * 0.6 && fbm(x / 30, y / 30, o.seed + 7, 2) > 0.55)
        col = mix(col, VALE.moss, 0.6);
    }
    return [...col, 255] as [number, number, number, number];
  });
  trace(c, pts);
  ink(c, 2.4);
}

/** Weathered planks between two points across, `n` of them, grained. */
export function planks(
  c: Ctx,
  pts: Pts,
  o: { seed: number; vertical?: boolean; base?: RGB },
) {
  const xs = pts.map(([x]) => x);
  const ys = pts.map(([, y]) => y);
  const box = {
    x: Math.min(...xs),
    y: Math.min(...ys),
    w: Math.max(...xs) - Math.min(...xs),
    h: Math.max(...ys) - Math.min(...ys),
  };
  const base = o.base ?? VALE.wood;
  trace(c, pts);
  c.fillStyle = css(base);
  c.fill();
  trace(c, pts);
  grain(c, box, 1, (x, y) => {
    const along = o.vertical ? y : x;
    const across = o.vertical ? x : y;
    const board = Math.floor((across - (o.vertical ? box.x : box.y)) / 9);
    const inBoard = (across - (o.vertical ? box.x : box.y)) % 9;
    let col = tone(base, (valueNoise(board, 0, o.seed) - 0.5) * 0.3);
    // The grain: long streaks, a knot now and then.
    col = tone(
      col,
      (fbm(along / 40, across / 2.2, o.seed + board, 3) - 0.5) * 0.35,
    );
    const knot = valueNoise(along / 26, board * 3.1, o.seed + 9);
    if (knot > 0.86) col = tone(col, -0.3);
    if (inBoard < 1.2) col = tone(col, -0.45); // the gap between boards
    return [...col, 255] as [number, number, number, number];
  });
  trace(c, pts);
  ink(c, 2.2);
}

/**
 * Red rock in beds: a cap, jointed faces with dark varnish streaks, lit
 * toward the west; for cliffs, outcrops and the tunnel's hill.
 */
export function redRock(c: Ctx, pts: Pts, seed: number, far = 0) {
  const xs = pts.map(([x]) => x);
  const ys = pts.map(([, y]) => y);
  const box = {
    x: Math.min(...xs) - 2,
    y: Math.min(...ys) - 2,
    w: Math.max(...xs) - Math.min(...xs) + 4,
    h: Math.max(...ys) - Math.min(...ys) + 4,
  };
  trace(c, pts);
  c.fillStyle = css(VALE.rockMid);
  c.fill();
  trace(c, pts);
  grain(c, box, 1.5, (x, y) => {
    const v = (y - box.y) / box.h;
    const u = (x - box.x) / box.w;
    // Beds: bands of lighter and darker rock, gently wavy.
    const bed = Math.sin((y + (fbm(x / 120, 0, seed, 2) - 0.5) * 20) / 9);
    let col = mix(VALE.rockLit, VALE.rockShade, clamp01(u * 0.9 + v * 0.2));
    col = tone(col, bed * 0.08);
    if (bed > 0.85) col = mix(col, VALE.rockBand, 0.35);
    // Joints and the varnish streaks running down from them.
    const joint = fbm(x / 14, y / 90, seed + 2, 2);
    if (joint > 0.62) col = tone(col, -0.28);
    col = tone(col, (fbm(x / 6, y / 6, seed + 4, 2) - 0.5) * 0.18);
    col = mix(col, VALE.haze, far);
    return [...col, 255] as [number, number, number, number];
  });
  trace(c, pts);
  ink(c, 2.6);
}

/** Soft shade cast east of what stands at (x, y), `w` wide. */
export function groundShade(c: Ctx, x: number, y: number, w: number) {
  castShade(c, (s) => {
    s.beginPath();
    s.ellipse(x + w * 0.35, y + 2, w * 0.75, w * 0.14, 0, 0, Math.PI * 2);
    s.fill();
  });
}

/** Amber crystals growing from (x, y): faceted, lit west. */
export function amber(c: Ctx, x: number, y: number, s: number, seed: number) {
  const r = (k: number) => valueNoise(k, seed, 5);
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * s * 0.55;
    const h = s * (0.9 + r(i) * 0.9) * (i === 1 ? 1.4 : 1);
    const lean = (i - 1) * 0.25;
    const w = s * 0.26;
    const tip: [number, number] = [x + dx + Math.sin(lean) * h, y - h];
    const body: Pts = [
      [x + dx - w, y],
      [tip[0] - w * 0.9, tip[1] + w * 1.2],
      tip,
      [tip[0] + w * 0.9, tip[1] + w * 1.2],
      [x + dx + w, y],
    ];
    trace(c, body);
    c.fillStyle = css(VALE.amber);
    c.fill();
    trace(c, [body[0], body[1], body[2], [x + dx, y]]);
    c.fillStyle = css(tone(VALE.amber, 0.4), 0.85);
    c.fill();
    trace(c, body);
    ink(c, 1.8);
  }
}
