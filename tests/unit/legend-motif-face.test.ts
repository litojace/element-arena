import { describe, expect, it, vi } from "vitest";
import {
  EPIC_SIGNATURES,
  drawMotif,
} from "../../apps/client/src/skins/epic-signature-fx";

/**
 * PROTOTYPE (docs/skins/legendary-fx-proposal): a Legendary's motif, at the
 * 1.5× an ultimate swells it to, never covers the caster's face. Every
 * signature is drawn at its peak, facing the camera and in both profiles,
 * at several moments of its own animation; whatever it draws on the front
 * layer (`g`, over the fighter: the back layer is behind the body) is
 * tested against the face, sampled on a grid. A shape counts when it is
 * at least a quarter opaque.
 *
 * The geometry is the rig's (drawEpicSignature): feet line 174, head top
 * 120, a head radius of 0.28 of that height, motif unit 1.35. The face is
 * the lower part of the head, where the eyes, cheeks and mouth are: the
 * middle 70% of the head's width from the front, its forward 80% in
 * profile, from just above the eyes to the chin.
 */
type Pt = { x: number; y: number };
type Shape = { hit: (p: Pt) => boolean; what: string };

const GROUND = 174,
  HEAD_TOP = 120,
  X = 200;
const TALL = GROUND - HEAD_TOP;
const HEAD_R = TALL * 0.28;
const HEAD_CY = HEAD_TOP + HEAD_R;

function faceBox(fx: number) {
  const y0 = HEAD_CY - 0.3 * HEAD_R,
    y1 = HEAD_CY + 0.85 * HEAD_R;
  if (Math.abs(fx) < 0.5)
    return { x0: X - 0.7 * HEAD_R, x1: X + 0.7 * HEAD_R, y0, y1 };
  return fx > 0
    ? { x0: X + 0.1 * HEAD_R, x1: X + 0.9 * HEAD_R, y0, y1 }
    : { x0: X - 0.9 * HEAD_R, x1: X - 0.1 * HEAD_R, y0, y1 };
}

const segDist = (p: Pt, a: Pt, b: Pt) => {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const l = dx * dx + dy * dy || 1;
  const k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l));
  return Math.hypot(p.x - a.x - k * dx, p.y - a.y - k * dy);
};
const inPoly = (p: Pt, pts: Pt[]) => {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i],
      b = pts[j];
    if (
      a.y > p.y !== b.y > p.y &&
      p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
    )
      inside = !inside;
  }
  return inside;
};
const ellipsePts = (x: number, y: number, rx: number, ry: number) =>
  Array.from({ length: 32 }, (_, i) => ({
    x: x + Math.cos((i / 32) * Math.PI * 2) * rx,
    y: y + Math.sin((i / 32) * Math.PI * 2) * ry,
  }));
const near = (p: Pt, pts: Pt[], w: number, closed: boolean) => {
  for (let i = 0; i < pts.length - (closed ? 0 : 1); i++)
    if (segDist(p, pts[i], pts[(i + 1) % pts.length]) <= w / 2) return true;
  return false;
};
const pt = (v: any): Pt => (Array.isArray(v) ? { x: v[0], y: v[1] } : v);

/** A Graphics that records the shapes it is asked to draw, opaque enough. */
function recorder() {
  const shapes: Shape[] = [];
  let fill = 0,
    line = { w: 1, a: 0 };
  let path: Pt[] = [];
  const add = (what: string, ok: boolean, hit: (p: Pt) => boolean) => {
    if (ok) shapes.push({ what, hit });
  };
  const g: any = new Proxy(
    {},
    {
      get:
        (_t, k: string) =>
        (...a: any[]) => {
          const F = fill >= 0.25,
            L = line.a >= 0.25;
          switch (k) {
            case "fillStyle":
              fill = a[1] ?? 1;
              break;
            case "lineStyle":
              line = { w: a[0], a: a[2] ?? 1 };
              break;
            case "fillCircle":
              add(k, F, (p) => Math.hypot(p.x - a[0], p.y - a[1]) <= a[2]);
              break;
            case "strokeCircle": {
              const w = line.w;
              add(
                k,
                L,
                (p) =>
                  Math.abs(Math.hypot(p.x - a[0], p.y - a[1]) - a[2]) <= w / 2,
              );
              break;
            }
            case "fillEllipse":
              add(
                k,
                F,
                (p) =>
                  ((p.x - a[0]) / (a[2] / 2)) ** 2 +
                    ((p.y - a[1]) / (a[3] / 2)) ** 2 <=
                  1,
              );
              break;
            case "strokeEllipse": {
              const pts = ellipsePts(a[0], a[1], a[2] / 2, a[3] / 2),
                w = line.w;
              add(k, L, (p) => near(p, pts, w, true));
              break;
            }
            case "fillRect":
              add(
                k,
                F,
                (p) =>
                  p.x >= a[0] &&
                  p.x <= a[0] + a[2] &&
                  p.y >= a[1] &&
                  p.y <= a[1] + a[3],
              );
              break;
            case "fillTriangle": {
              const pts = [
                pt([a[0], a[1]]),
                pt([a[2], a[3]]),
                pt([a[4], a[5]]),
              ];
              add(k, F, (p) => inPoly(p, pts));
              break;
            }
            case "fillPoints": {
              const pts = (a[0] as any[]).map(pt);
              add(k, F, (p) => inPoly(p, pts));
              break;
            }
            case "strokePoints": {
              const pts = (a[0] as any[]).map(pt),
                w = line.w,
                closed = !!a[1];
              add(k, L, (p) => near(p, pts, w, closed));
              break;
            }
            case "lineBetween": {
              const s = [pt([a[0], a[1]]), pt([a[2], a[3]])],
                w = line.w;
              add(k, L, (p) => near(p, s, w, false));
              break;
            }
            case "beginPath":
              path = [];
              break;
            case "moveTo":
            case "lineTo":
              path.push(pt([a[0], a[1]]));
              break;
            case "fillPath": {
              const pts = path.slice();
              add(k, F, (p) => inPoly(p, pts));
              break;
            }
            case "strokePath": {
              const pts = path.slice(),
                w = line.w;
              add(k, L, (p) => near(p, pts, w, false));
              break;
            }
          }
          return g;
        },
    },
  );
  return { g, shapes };
}
const blank: any = new Proxy({}, { get: () => () => blank });

function coversFace(id: string, fx: number, t: number, boost: number) {
  const { g, shapes } = recorder();
  const ctx = {
    g,
    under: blank,
    emit: vi.fn(),
    chance: () => false,
    x: X,
    y: GROUND,
    headX: X,
    headY: HEAD_TOP,
    sc: 1,
    now: t,
    dt: 1 / 60,
    angle: fx > 0 ? 0 : fx < 0 ? Math.PI : Math.PI / 2,
    moving: false,
    dashing: false,
    hurt: false,
    defeated: false,
    greeting: false,
    celebrating: false,
    knockedOut: false,
    ultimate: false,
    ambient: true,
  };
  const sig = EPIC_SIGNATURES[id];
  // Through drawMotif, as drawEpicSignature draws a summoned motif (it
  // keeps the motif off the face: face-guard.ts).
  drawMotif(
    sig,
    {
      ctx,
      g,
      under: blank,
      x: X,
      y: GROUND,
      body: GROUND - TALL * 0.3,
      chest: GROUND - TALL * 0.36,
      ground: GROUND,
      headX: X,
      headY: HEAD_TOP,
      headCY: HEAD_CY,
      headR: HEAD_R,
      s: 1.35,
      t,
      fx,
      fy: Math.abs(fx) < 0.5 ? 1 : 0,
      full: true,
      boost,
      c: sig.c,
      h: sig.h,
    } as any,
    1,
  );
  const box = faceBox(fx);
  const hits = new Set<string>();
  for (let i = 0; i <= 8; i++)
    for (let j = 0; j <= 8; j++) {
      const p = {
        x: box.x0 + ((box.x1 - box.x0) * i) / 8,
        y: box.y0 + ((box.y1 - box.y0) * j) / 8,
      };
      for (const s of shapes) if (s.hit(p)) hits.add(s.what);
    }
  return [...hits];
}

describe("Legendary motifs, as drawn and at the ultimate's 1.5× (prototype)", () => {
  it("never cover the caster's face, from the front or in profile", () => {
    const bad: string[] = [];
    for (const id of Object.keys(EPIC_SIGNATURES))
      for (const boost of [1, 1.5])
        for (const fx of [0, 1, -1])
          for (const t of [0, 250, 600, 900, 1300, 1700]) {
            const hits = coversFace(id, fx, 10_000 + t, boost);
            if (hits.length)
              bad.push(`${id} ×${boost} fx=${fx} t=${t}: ${hits.join(",")}`);
          }
    expect(bad).toEqual([]);
  });
});
