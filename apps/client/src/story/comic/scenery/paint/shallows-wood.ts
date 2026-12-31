/**
 * Seaside carpentry for Pearlwater Shallows: boards with grain, knots,
 * nails and worn paint, posts, rope that hangs plumb. Lit from the upper
 * left, as the whole chapter's afternoon is.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hazed,
  ink,
  mix,
  pen,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { SHALLOWS } from "./shallows-palette";

export type Pt = readonly [number, number];
export type Pts = readonly Pt[];

/** The smallest box round `pts`, `pad` wider on every side. */
export function boxOf(pts: Pts, pad = 2) {
  const xs = pts.map(([x]) => x),
    ys = pts.map(([, y]) => y);
  const x = Math.min(...xs) - pad,
    y = Math.min(...ys) - pad;
  return {
    x,
    y,
    w: Math.max(...xs) + pad - x,
    h: Math.max(...ys) + pad - y,
  };
}

export interface BoardStyle {
  seed: number;
  /** A board's width, px. */
  width: number;
  /** Boards run up and down (a wall) or side to side (the default). */
  upright?: boolean;
  base?: RGB;
  /** Paint over the wood, worn off where the noise says (0 none..1 all on). */
  paint?: RGB;
  cover?: number;
  /** Lighter (toward 1) or darker (toward -1) than the wood itself. */
  light?: number;
  far?: number;
  /** Skip the outline. */
  bare?: boolean;
  /** Its outline's width, in den units. */
  line?: number;
}

/**
 * A face of boards: each its own tone, grain along it, a knot here and
 * there, dark seams between, paint flaked off in patches along the grain.
 */
export function boards(c: Ctx, pts: Pts, o: BoardStyle) {
  const box = boxOf(pts, 1);
  const base = o.base ?? SHALLOWS.wood;
  const far = o.far ?? 0,
    light = o.light ?? 0,
    cover = o.cover ?? 0.8;
  const seam = Math.max(1, o.width * 0.075);
  trace(c, pts);
  c.fillStyle = css(hazed(o.paint ?? base, far, SHALLOWS.haze));
  c.fill();
  trace(c, pts);
  grain(c, box, 1, (x, y) => {
    const along = o.upright ? y : x,
      across = o.upright ? x : y;
    const at = across + (fbm(along / 160, o.seed, o.seed, 2) - 0.5) * 2;
    const board = Math.floor(at / o.width);
    const into = at - board * o.width;
    const streak = fbm(along / 46, at / 2.4, o.seed + board, 3) - 0.5;
    let col = tone(
      mix(base, SHALLOWS.woodLit, hash01(board, o.seed) * 0.45),
      streak * 0.55 + (hash01(board, o.seed + 5) - 0.5) * 0.16,
    );
    // A knot: a dark eye the grain bends round.
    const cell = Math.floor(along / 90);
    if (hash01(cell, board * 7 + o.seed) > 0.72) {
      const ka = (cell + 0.25 + hash01(cell, board + 3) * 0.5) * 90,
        kb = o.width * (0.3 + hash01(cell, board + 9) * 0.4);
      const d = Math.hypot((along - ka) / 1.8, into - kb);
      if (d < 3.2) col = tone(col, -0.34 * (1 - d / 3.6));
    }
    if (o.paint) {
      const worn =
        fbm(along / 34, at / 5, o.seed + 40 + board, 3) * 0.7 +
        fbm(x / 70, y / 70, o.seed + 41, 2) * 0.5;
      const on = clamp01((cover - worn * 0.9 + 0.12) * 7);
      col = mix(col, tone(o.paint, streak * 0.22), on);
    }
    // The seam, and the lit edge of the board below or right of it.
    if (into < seam) col = tone(col, -0.5);
    else if (into < seam * 2.2) col = tone(col, 0.12);
    col = tone(col, light);
    return [...hazed(col, far, SHALLOWS.haze), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
  if (!o.bare) {
    trace(c, pts);
    ink(c, o.line ?? 2.2, 0.8 * (1 - far));
  }
}

/** A round post from (x, y0) down to (x, y1), `w` thick, tarred at its foot. */
export function post(
  c: Ctx,
  x: number,
  y0: number,
  y1: number,
  w: number,
  o: { seed: number; wet?: number; far?: number; cap?: boolean } = { seed: 1 },
) {
  const far = o.far ?? 0;
  const body: Pts = [
    [x - w / 2, y0],
    [x + w / 2, y0],
    [x + w * 0.54, y1],
    [x - w * 0.54, y1],
  ];
  trace(c, body);
  c.fillStyle = css(hazed(SHALLOWS.wood, far, SHALLOWS.haze));
  c.fill();
  trace(c, body);
  // How far up its foot the water has stained it.
  const wet = y1 - (o.wet ?? 0);
  grain(c, { x: x - w, y: y0, w: w * 2, h: y1 - y0 }, 1, (tx, ty) => {
    const u = clamp01((tx - x) / w + 0.5);
    let col = tone(SHALLOWS.wood, 0.34 - u * 0.85);
    col = tone(col, (fbm(tx / 2, ty / 40, o.seed, 3) - 0.5) * 0.5);
    if (ty > wet + (valueNoise(tx / 4, 0, o.seed) - 0.5) * 8)
      col = mix(col, SHALLOWS.woodDeep, 0.45 * clamp01((ty - wet) / 12 + 0.3));
    return [...hazed(col, far, SHALLOWS.haze), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
  trace(c, body);
  ink(c, 2.2, 0.8 * (1 - far));
  if (o.cap !== false) {
    c.beginPath();
    c.ellipse(x, y0, w / 2, w * 0.17, 0, 0, Math.PI * 2);
    c.fillStyle = css(hazed(SHALLOWS.woodLit, far, SHALLOWS.haze));
    c.fill();
    ink(c, 1.8, 0.75 * (1 - far));
  }
  // Barnacles round the tide line.
  if (o.wet && w > 7)
    for (let i = 0; i < 7; i++) {
      const bx = x + (hash01(i, o.seed) - 0.5) * w * 0.8,
        by = wet + 2 + hash01(i, o.seed + 2) * Math.min(26, o.wet * 0.7);
      barnacle(c, bx, by, w * 0.07 + hash01(i, o.seed + 4) * 1.2, far);
    }
}

/** One barnacle: a pale ridged cone, dark at its mouth. */
export function barnacle(c: Ctx, x: number, y: number, s: number, far = 0) {
  c.beginPath();
  c.arc(x, y, s, 0, Math.PI * 2);
  c.fillStyle = css(hazed(SHALLOWS.shell, far, SHALLOWS.haze));
  c.fill();
  c.beginPath();
  c.arc(x + s * 0.12, y + s * 0.05, s * 0.4, 0, Math.PI * 2);
  c.fillStyle = css(hazed(SHALLOWS.woodDeep, far, SHALLOWS.haze), 0.8);
  c.fill();
}

/** Rope along a path already begun on `c`: its dark edge, its lay, its light. */
export function ropeStroke(c: Ctx, w: number, path: () => void, far = 0) {
  c.lineCap = "round";
  c.lineJoin = "round";
  path();
  c.lineWidth = pen(w + 3);
  c.strokeStyle = css(hazed(SHALLOWS.woodDeep, far, SHALLOWS.haze), 0.85);
  c.stroke();
  path();
  c.lineWidth = pen(w);
  c.strokeStyle = css(hazed(SHALLOWS.rope, far, SHALLOWS.haze));
  c.stroke();
  // The strands' twist: short shaded dashes.
  c.save();
  c.setLineDash([pen(w) * 0.45, pen(w) * 0.8]);
  c.lineCap = "butt";
  path();
  c.lineWidth = pen(w * 0.8);
  c.strokeStyle = css(tone(SHALLOWS.rope, -0.3), 0.55 * (1 - far));
  c.stroke();
  c.restore();
}

/** A rope hung between two points, sagging plumb by `sag`. */
export const slackRope = (
  c: Ctx,
  a: Pt,
  b: Pt,
  sag: number,
  w: number,
  far = 0,
) =>
  ropeStroke(
    c,
    w,
    () => {
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.quadraticCurveTo(
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2 + sag * 2,
        b[0],
        b[1],
      );
    },
    far,
  );
