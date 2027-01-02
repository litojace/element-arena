/**
 * What grows on the Promenade: palms in marble tubs, tanned on the side
 * that has faced the Glare for weeks; clipped hedges; flowers.
 */
import {
blob,
clamp01,
css,
fbm,mix,
rng,
tone,
trace,type Ctx,
type RGB
} from "./brush";
import { turned } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { inkAt } from "./promenade-view";

type Haze = (col: RGB) => RGB;

/** A palm's marble tub, `tub` high and `wide` across its half. */
export function palmTub(
  c: Ctx,
  s: number,
  haze: Haze,
  o: { tub: number; wide: number; side: number; seed: number },
) {
  const { tub, wide, side, seed } = o;
  // The tub, its gilt rim, dark soil within.
  turned(c, s, {
    side,
    haze,
    seed: seed + 4,
    y0: 0,
    y1: -tub,
    half: (t) => wide * (0.62 + t * 0.34 - (t > 0.86 ? 0 : 0.04)),
  });
  turned(c, s, {
    side,
    haze,
    seed: seed + 5,
    y0: -tub * 0.84,
    y1: -tub,
    half: () => wide * 1.02,
    base: PROM.gold,
    line: 1.8,
  });
  c.beginPath();
  c.ellipse(0, -tub, wide * 0.94, wide * 0.13, 0, 0, Math.PI * 2);
  c.fillStyle = css(haze(PROM.soil));
  c.fill();
  inkAt(c, s, 1.6);
}

/**
 * Clipped greenery inside `pts`: small leaves laid over the dark between
 * them, in drifts, lit on top and toward `side`; a few stand out past the
 * clipped edge.
 */
export function hedgeFill(
  c: Ctx,
  s: number,
  haze: Haze,
  o: {
    pts: readonly (readonly [number, number])[];
    side: number;
    seed: number;
    tan?: boolean;
    leaf?: number;
  },
) {
  const xs = o.pts.map(([x]) => x),
    ys = o.pts.map(([, y]) => y);
  const x0 = Math.min(...xs),
    y0 = Math.min(...ys),
    w = Math.max(...xs) - x0,
    h = Math.max(...ys) - y0;
  const leaf = o.leaf ?? 9;
  const r = rng(o.seed);
  const oneLeaf = (x: number, y: number, size: number, col: RGB) => {
    c.beginPath();
    c.ellipse(x, y, size, size * 0.52, r() * Math.PI, 0, Math.PI * 2);
    c.fillStyle = css(haze(col));
    c.fill();
  };
  c.save();
  trace(c, o.pts);
  c.fillStyle = css(haze(PROM.hedgeDeep));
  c.fill();
  c.clip();
  const n = Math.min(5200, Math.round((w * h) / (leaf * leaf * 0.32)));
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * w,
      y = y0 + r() * h;
    const u = (x - x0) / w - 0.5,
      v = (y - y0) / h;
    const drift = fbm(x / (leaf * 7), y / (leaf * 5), o.seed, 3) - 0.5;
    const light = clamp01(0.5 + drift * 1.5 - v * 0.42 + u * o.side * 0.34);
    // Later leaves lie on top and catch more light.
    const k = clamp01(light * (0.5 + (i / n) * 0.75) + (r() - 0.5) * 0.24);
    let col = mix(PROM.hedgeDeep, PROM.hedge, clamp01(k * 1.7));
    col = mix(col, PROM.hedgeLit, clamp01(k * 2 - 1.1) * 0.9);
    if (o.tan)
      col = mix(col, PROM.leafTan, clamp01(u * o.side + drift + 0.1) * 0.6);
    oneLeaf(x, y, leaf * (0.42 + r() * 0.24), col);
  }
  c.restore();
  trace(c, o.pts);
  inkAt(c, s, 2, 0.6);
  o.pts.forEach((p, k) => {
    const q = o.pts[(k + 1) % o.pts.length];
    if (Math.min(p[1], q[1]) > y0 + h * 0.8) return;
    const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (let i = 0; i < long / (leaf * 1.3); i++) {
      const t = r();
      oneLeaf(
        p[0] + (q[0] - p[0]) * t,
        p[1] + (q[1] - p[1]) * t,
        leaf * (0.42 + r() * 0.24),
        mix(PROM.hedge, PROM.hedgeLit, r()),
      );
      if (r() > 0.6) inkAt(c, s, 0.8, 0.4);
    }
  });
}

/** A cypress at the context's origin: a tall flame of leaves on a short stem. */
export function cypress(
  c: Ctx,
  s: number,
  haze: Haze,
  o: { h: number; side: number; seed: number; tan: boolean },
) {
  const { h, seed } = o;
  c.fillStyle = css(haze(PROM.barkDeep));
  c.fillRect(-h * 0.012, -h * 0.08, h * 0.024, h * 0.08);
  const half = (t: number) =>
    h *
    0.115 *
    Math.sin(Math.PI * clamp01(t) ** 0.62) ** 0.8 *
    (1 + 0.06 * Math.sin(t * 19 + seed));
  const pts: [number, number][] = [];
  for (let i = 0; i <= 18; i++)
    pts.push([-half(i / 18), -h * (0.05 + (i / 18) * 0.95)]);
  for (let i = 18; i >= 0; i--)
    pts.push([half(i / 18), -h * (0.05 + (i / 18) * 0.95)]);
  hedgeFill(c, s, haze, { ...o, pts, leaf: Math.max(9, 3.4 / s) });
}

/** Flowers and leaves heaped along a line, for boxes, beds and baskets. */
export function flowerHeap(
  c: Ctx,
  s: number,
  haze: Haze,
  o: { x: number; y: number; w: number; h: number; n: number; seed: number },
) {
  const r = rng(o.seed);
  const spots = Array.from({ length: o.n }, () => {
    const u = r() * 2 - 1;
    return {
      x: o.x + u * o.w * 0.5,
      y: o.y - r() * o.h * (1 - u * u * 0.6),
      k: r(),
    };
  }).sort((a, b) => a.y - b.y);
  blob(
    c,
    o.x,
    o.y - o.h * 0.3,
    o.w * 0.52,
    o.h * 0.6,
    haze(PROM.hedgeDeep),
    0.9,
  );
  for (const { x, y, k } of spots) {
    const a = k * Math.PI * 2;
    c.beginPath();
    c.ellipse(x, y, o.h * 0.2, o.h * 0.085, a, 0, Math.PI * 2);
    c.fillStyle = css(haze(mix(PROM.hedgeDeep, PROM.hedgeLit, k)));
    c.fill();
    inkAt(c, s, 0.9, 0.5);
  }
  for (const { x, y, k } of spots) {
    if (k < 0.45) continue;
    const col = PROM.petals[Math.floor(k * 97) % PROM.petals.length];
    const size = o.h * (0.1 + (k - 0.45) * 0.09);
    for (let i = 0; i < 5; i++) {
      const a = k * 9 + (i * Math.PI * 2) / 5;
      c.beginPath();
      c.ellipse(
        x + Math.cos(a) * size * 0.8,
        y + Math.sin(a) * size * 0.7,
        size * 0.72,
        size * 0.5,
        a,
        0,
        Math.PI * 2,
      );
      c.fillStyle = css(haze(tone(col, Math.sin(a) < 0 ? 0.2 : -0.08)));
      c.fill();
      inkAt(c, s, 0.8, 0.45);
    }
    c.beginPath();
    c.arc(x, y, size * 0.34, 0, Math.PI * 2);
    c.fillStyle = css(haze(PROM.gold));
    c.fill();
  }
}
