import type Phaser from "phaser";
import type { FxContext } from "./skin-fx";

/**
 * Keeps a Legendary's motif
 * off the caster's face. While a motif is out, every shape it draws on the
 * front layer (over the fighter) is tested against the face; one that would
 * cover it is drawn on the back layer instead, behind the fighter, where the
 * head hides that part and the rest still shows round it. Styles go to both
 * layers. Nothing else changes: a motif clear of the face draws as before.
 *
 * The face is the lower part of the head, where the eyes, cheeks and mouth
 * are (the rig's head model: its centre and radius as drawEpicSignature
 * works them out): the middle 70% of the head's width from the front, its
 * forward 80% in profile, from just above the eyes to the chin.
 */
type G = Phaser.GameObjects.Graphics;
export interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}
type Pt = { x: number; y: number };

/** A head's radius, as a share of how tall the fighter stands. */
export const HEAD_RADIUS = 0.28;
/** The face of the fighter an effect is drawn on; none is seen from behind. */
export function faceOf({
  headX,
  headY,
  standing,
  angle,
  facing,
}: Pick<FxContext, "headX" | "headY" | "standing" | "angle" | "facing">) {
  if (facing === "up" || !standing) return undefined;
  const headR = standing * HEAD_RADIUS;
  return faceBox(headX, headY + headR, headR, Math.cos(angle));
}
/** The face, from the head's centre and radius and the facing across. */
export function faceBox(
  headX: number,
  headCY: number,
  headR: number,
  fx: number,
): Box {
  const y0 = headCY - 0.3 * headR,
    y1 = headCY + 0.85 * headR;
  if (Math.abs(fx) < 0.5)
    return { x0: headX - 0.7 * headR, x1: headX + 0.7 * headR, y0, y1 };
  return fx > 0
    ? { x0: headX + 0.1 * headR, x1: headX + 0.9 * headR, y0, y1 }
    : { x0: headX - 0.9 * headR, x1: headX - 0.1 * headR, y0, y1 };
}

/** Whether a point lies in the box grown by `pad` on every side. */
const inBox = (x: number, y: number, b: Box, pad = 0) =>
  x >= b.x0 - pad && x <= b.x1 + pad && y >= b.y0 - pad && y <= b.y1 + pad;
/** Whether a disc of radius `r` round a point reaches the box. */
export const discHits = (x: number, y: number, r: number, b: Box) =>
  Math.hypot(
    Math.max(b.x0, Math.min(x, b.x1)) - x,
    Math.max(b.y0, Math.min(y, b.y1)) - y,
  ) <= r;
/** Whether segment a–b crosses the box grown by `pad` (Liang–Barsky). */
function segHits(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  b: Box,
  pad: number,
) {
  let t0 = 0,
    t1 = 1;
  const dx = bx - ax,
    dy = by - ay;
  const edges: [number, number][] = [
    [-dx, ax - (b.x0 - pad)],
    [dx, b.x1 + pad - ax],
    [-dy, ay - (b.y0 - pad)],
    [dy, b.y1 + pad - ay],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
      if (t0 > t1) return false;
    }
  }
  return true;
}
function inPoly(x: number, y: number, pts: Pt[]) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i],
      c = pts[j];
    if (
      a.y > y !== c.y > y &&
      x < ((c.x - a.x) * (y - a.y)) / (c.y - a.y) + a.x
    )
      inside = !inside;
  }
  return inside;
}
/** A line through these points, `w` wide, crosses the box. */
function strokeHits(pts: Pt[], w: number, closed: boolean, b: Box) {
  const n = pts.length;
  if (n === 1) return inBox(pts[0].x, pts[0].y, b, w / 2);
  for (let i = 0; i < n - (closed ? 0 : 1); i++) {
    const a = pts[i],
      c = pts[(i + 1) % n];
    if (segHits(a.x, a.y, c.x, c.y, b, w / 2)) return true;
  }
  return false;
}
/** A filled polygon overlaps the box. */
function fillHits(pts: Pt[], b: Box) {
  if (pts.some((p) => inBox(p.x, p.y, b))) return true;
  const cx = (b.x0 + b.x1) / 2,
    cy = (b.y0 + b.y1) / 2;
  for (const [x, y] of [
    [b.x0, b.y0],
    [b.x1, b.y0],
    [b.x0, b.y1],
    [b.x1, b.y1],
    [cx, cy],
  ])
    if (inPoly(x, y, pts)) return true;
  return strokeHits(pts, 0, true, b);
}
const ellipse = (x: number, y: number, rx: number, ry: number): Pt[] =>
  Array.from({ length: 24 }, (_, i) => ({
    x: x + Math.cos((i / 24) * Math.PI * 2) * rx,
    y: y + Math.sin((i / 24) * Math.PI * 2) * ry,
  }));
const toPt = (v: unknown): Pt =>
  Array.isArray(v) ? { x: v[0], y: v[1] } : (v as Pt);

/**
 * Whether one drawing call would cover the face box `b`. `w` is the
 * current line width; `path` the points of a path being built.
 */
function covers(
  k: string,
  a: unknown[],
  w: number,
  path: Pt[],
  b: Box,
): boolean {
  const n = a as number[];
  switch (k) {
    case "fillCircle":
      return discHits(n[0], n[1], n[2], b);
    case "strokeCircle":
      return strokeHits(ellipse(n[0], n[1], n[2], n[2]), w, true, b);
    case "fillEllipse":
      return fillHits(ellipse(n[0], n[1], n[2] / 2, n[3] / 2), b);
    case "strokeEllipse":
      return strokeHits(ellipse(n[0], n[1], n[2] / 2, n[3] / 2), w, true, b);
    case "fillRect":
      return (
        n[0] <= b.x1 &&
        n[0] + n[2] >= b.x0 &&
        n[1] <= b.y1 &&
        n[1] + n[3] >= b.y0
      );
    case "strokeRect":
      return strokeHits(
        [
          toPt([n[0], n[1]]),
          toPt([n[0] + n[2], n[1]]),
          toPt([n[0] + n[2], n[1] + n[3]]),
          toPt([n[0], n[1] + n[3]]),
        ],
        w,
        true,
        b,
      );
    case "fillTriangle":
      return fillHits(
        [toPt([n[0], n[1]]), toPt([n[2], n[3]]), toPt([n[4], n[5]])],
        b,
      );
    case "fillPoints":
      return fillHits((a[0] as unknown[]).map(toPt), b);
    case "strokePoints":
      return strokeHits((a[0] as unknown[]).map(toPt), w, !!a[1], b);
    case "lineBetween":
      return segHits(n[0], n[1], n[2], n[3], b, w / 2);
    case "fillPath":
      return path.length > 2 && fillHits(path, b);
    case "strokePath":
      return strokeHits(path, w, false, b);
  }
  return false;
}
const DRAWS = new Set([
  "fillCircle",
  "strokeCircle",
  "fillEllipse",
  "strokeEllipse",
  "fillRect",
  "strokeRect",
  "fillTriangle",
  "fillPoints",
  "strokePoints",
  "lineBetween",
]);
const STYLES = new Set(["fillStyle", "lineStyle"]);

/**
 * The front layer for a motif: its shapes that would cover the face go to
 * `back` instead. A path (beginPath … fillPath / strokePath) is held whole
 * and goes to one layer.
 */
export function faceGuard(front: G, back: G, face: Box): G {
  let width = 1;
  let held: [string, unknown[]][] | null = null;
  let path: Pt[] = [];
  const call = (g: G, k: string, a: unknown[]) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- forwarding any Graphics call by name
    (g as any)[k](...a);
  const p: G = new Proxy(front, {
    get(t, k) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- a Proxy over the Graphics reads any of its members
      const v = (t as any)[k];
      if (typeof v !== "function" || typeof k !== "string") return v;
      return (...a: unknown[]) => {
        if (STYLES.has(k)) {
          if (k === "lineStyle") width = a[0] as number;
          call(front, k, a);
          call(back, k, a);
        } else if (k === "beginPath") {
          held = [[k, a]];
          path = [];
        } else if (
          held &&
          (k === "moveTo" || k === "lineTo" || k === "arc" || k === "closePath")
        ) {
          held.push([k, a]);
          if (k === "moveTo" || k === "lineTo")
            path.push({ x: a[0] as number, y: a[1] as number });
          else if (k === "arc") {
            const [x, y, r, s, e] = a as number[];
            for (let i = 0; i <= 8; i++) {
              const ang = s + ((e - s) * i) / 8;
              path.push({ x: x + Math.cos(ang) * r, y: y + Math.sin(ang) * r });
            }
          }
        } else if (held && (k === "fillPath" || k === "strokePath")) {
          const to = covers(k, a, width, path, face) ? back : front;
          for (const [hk, ha] of held) call(to, hk, ha);
          call(to, k, a);
          held = null;
        } else if (DRAWS.has(k))
          call(covers(k, a, width, path, face) ? back : front, k, a);
        else call(front, k, a);
        return p;
      };
    },
  });
  return p;
}
