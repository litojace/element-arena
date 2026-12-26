// Tidelotl's gills: three coral fronds a side, each one piece growing along
// +x from its root at (0, 0). A long curling stem, feathered on both edges
// with fine curls that lie towards its tip.
import {
  dot,
  inside,
  line,
  linear,
  ribbon,
  through,
  wash,
  type Ctx,
} from "../kit/brush";
import { alpha, clamp, lerp, seeded, tone, type Ramp } from "../kit/color";
import type { Pt } from "../kit/view";
import type { Materials } from "./palette";

/** A frond's length, how far its middle bows and its tip curls up, its feather's width. */
const FRONDS = [
  { long: 74, bow: 6, curl: -22, wide: 20, seed: 5 },
  { long: 71, bow: 5, curl: -7, wide: 19, seed: 17 },
  { long: 62, bow: -3, curl: 12, wide: 18, seed: 31 },
];
export type Frond = 0 | 1 | 2;
const CURLS = 34;
/** How thick its stem is where it leaves the skin. */
const ROOT_W = 7.6;
/**
 * The lip of skin it comes out from under: the skin's own, painted on the
 * head (gills.ts). The stem is cut round about it, beside the joint it turns
 * at, so turning it opens no gap.
 */
export const LIP = { x: -8, y: 0, r: 15 };
/** What the lip covers of it, to a clean edge: a little less, so no skin shows between the two as the gills flare. */
export const UNDER_LIP = { ...LIP, r: LIP.r - 0.6, core: 0.95 };
const ROOT = [{ x: LIP.x, y: 0, w: ROOT_W }];
export const FROND_BOX: [number, number, number, number] = [-18, -56, 104, 48];
/** Where a frond's tip is from its root. */
export const frondTip = (i: Frond): Pt => ({
  x: FRONDS[i].long,
  y: FRONDS[i].curl,
});

/** Points along the smooth curve four corners pull. */
const bent = ([a, b, c, d]: Pt[]): Pt[] =>
  Array.from({ length: 11 }, (_, i) => {
    const t = i / 10,
      u = 1 - t,
      k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return {
      x: a.x * k[0] + b.x * k[1] + c.x * k[2] + d.x * k[3],
      y: a.y * k[0] + b.y * k[1] + c.y * k[2] + d.y * k[3],
    };
  });

export function paintFrond(ctx: Ctx, i: Frond, hot: boolean, m: Materials) {
  const { long, bow, curl, wide, seed } = FRONDS[i],
    ramp: Ramp = hot ? m.hot : m.coral,
    tips = m.curls ?? ramp,
    rand = seeded(seed);
  const stem = (t: number): Pt => ({
    x: long * (t + Math.sin(t * Math.PI) * 0.03),
    y: bow * Math.sin(t * Math.PI) + curl * t * t * t,
  });
  const along = (t: number): Pt => {
    const [a, b] = [stem(Math.max(0, t - 0.02)), stem(Math.min(1, t + 0.02))],
      l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
  };
  /** One curl of the feather: out, over towards the tip, its end hooked. */
  const curls = Array.from({ length: CURLS }, (_, n) => {
    const side = n % 2 ? 1 : -1,
      t = clamp(0.13 + 0.85 * (n / (CURLS - 1)) + (rand() - 0.5) * 0.03),
      reach =
        wide *
        Math.pow(Math.sin(Math.PI * clamp(0.12 + t * 0.82)), 0.65) *
        lerp(0.62, 1.2, rand()) *
        // Airier along its top, as in the painting.
        (side < 0 ? 0.8 : 1),
      p = stem(t),
      d = along(t),
      out = { x: -d.y * side, y: d.x * side },
      lean = lerp(0.7, 1.15, t) + rand() * 0.25,
      wave = (rand() - 0.5) * 5;
    const at = (o: number, f: number) => ({
      x: p.x + out.x * reach * o + d.x * reach * f * lean + wave * o * d.x,
      y: p.y + out.y * reach * o + d.y * reach * f * lean + wave * o * d.y,
    });
    return {
      side,
      t,
      points: bent([p, at(0.62, 0.12), at(1.12, 0.62), at(0.98, 1.3)]),
      w: lerp(2, 1.4, t),
    };
  });
  // The tip ends in a tuft of its own.
  for (const [n, turn] of [-0.7, -0.25, 0.2, 0.62].entries()) {
    const p = stem(0.95),
      d = along(1),
      [c, s] = [Math.cos(turn), Math.sin(turn)],
      to = { x: d.x * c - d.y * s, y: d.x * s + d.y * c },
      reach = wide * (0.72 + (n % 2) * 0.2),
      hook = Math.sign(turn) * 0.4;
    const at = (f: number, o: number) => ({
      x: p.x + to.x * reach * f - to.y * reach * o * hook,
      y: p.y + to.y * reach * f + to.x * reach * o * hook,
    });
    curls.push({
      side: turn < 0 ? -1 : 1,
      t: 0.99,
      points: bent([p, at(0.4, 0), at(0.8, 0.3), at(1.05, 1)]),
      w: 1.5,
    });
  }
  // The feather's own body, soft behind its curls.
  for (const { points, t } of curls)
    line(
      ctx,
      through(points.slice(0, 7)),
      tone(ramp, 0.24 + t * 0.12, 0.4),
      2.8,
    );
  // Lower edge first: the upper one catches the light.
  for (const { side, t, points, w } of [...curls].sort(
    (a, b) => b.side - a.side || a.t - b.t,
  )) {
    const light = side < 0 ? 0.12 : -0.06,
      last = points.length - 1,
      tip = points[last];
    const feather = ribbon(
      points.map((q, n) => ({ ...q, w: (w * (1 - (n / last) * 0.6)) / 1.5 })),
    );
    ctx.fillStyle = linear(ctx, points[0], tip, [
      [0, tone(ramp, 0.38 + light)],
      ...(m.curls
        ? [[0.22, tone(tips, 0.36 + light)] as [number, string]]
        : []),
      [0.55, tone(tips, 0.62 + light + t * 0.08)],
      [1, tone(tips, 0.9 + light)],
    ]);
    ctx.fill(feather);
    line(ctx, feather, tone(ramp, 0.12, 0.4), 0.5);
    dot(ctx, tip.x, tip.y, w * 0.52, w * 0.52, tone(tips, 0.94 + light * 0.4));
  }
  // The stem: fleshy, thick at its root, lit along its top.
  const nodes = Array.from({ length: 22 }, (_, n) => {
    const t = n / 21;
    return { ...stem(t * 0.97), w: lerp(ROOT_W, 1.1, Math.pow(t, 0.75)) };
  });
  const body = ribbon([...ROOT, ...nodes.slice(2)]);
  ctx.fillStyle = linear(ctx, { x: 0, y: -8 }, { x: 0, y: 9 }, [
    [0, tone(ramp, 0.66)],
    [0.5, tone(ramp, 0.42)],
    [1, tone(ramp, 0.16)],
  ]);
  ctx.fill(body);
  inside(ctx, body, () => {
    wash(ctx, -4, 9, 20, 9, tone(ramp, 0.05, 0.5), tone(ramp, 0.05, 0));
    // The lip's shade on it.
    wash(ctx, 0, 2, 21, 15, tone(ramp, 0, 0.9), tone(ramp, 0, 0), 0, 0.35);
  });
  line(ctx, body, tone(ramp, 0.06, 0.55), 0.9);
  // Its outline is as strong as the body's where the two meet, and thins out.
  ctx.strokeStyle = linear(ctx, { x: 8, y: 0 }, { x: 28, y: 0 }, [
    [0, tone(ramp, 0, 0.95)],
    [1, tone(ramp, 0, 0)],
  ]);
  ctx.lineWidth = 2;
  ctx.stroke(body);
  line(
    ctx,
    through(nodes.slice(2, 19).map((q) => ({ x: q.x, y: q.y - q.w * 0.42 }))),
    tone(ramp, 0.95, 0.85),
    1.7,
  );
  for (let n = 2; n < 15; n += 2)
    dot(
      ctx,
      nodes[n].x,
      nodes[n].y + nodes[n].w * 0.15,
      1,
      1.6,
      tone(ramp, 0.1, 0.35),
      0.3,
    );
  if (hot) line(ctx, through(nodes.slice(2, 20)), alpha(m.gleam, 0.55), 1.3);
  // The crease under the lip, as strong as the body's outline.
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  const crease = new Path2D();
  crease.arc(LIP.x, LIP.y, LIP.r, -1, 1);
  line(ctx, crease, m.line, 3);
  ctx.restore();
}
