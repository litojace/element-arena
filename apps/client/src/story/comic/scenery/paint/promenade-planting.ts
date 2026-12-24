/**
 * What grows on the Promenade: palms in marble tubs, tanned on the side
 * that has faced the Glare for weeks; clipped hedges; flowers.
 */
import {
  blob,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  mix,
  rng,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { turned } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { inkAt } from "./promenade-view";

type Haze = (col: RGB) => RGB;
export interface PalmLook {
  /** From the tub's foot to the crown. */
  h: number;
  /** Which side the light is on, and whether that side has tanned. */
  side: number;
  tan: boolean;
  seed: number;
}

/** One frond: a rib and its leaflets, hanging by its own weight. */
function frond(
  c: Ctx,
  s: number,
  haze: Haze,
  o: {
    x: number;
    y: number;
    turn: number;
    long: number;
    /** Its color from the crown (0) to its tip (1). */
    col: (t: number) => RGB;
    seed: number;
  },
) {
  const { x, y, turn, long, col, seed } = o;
  const dx = Math.cos(turn),
    dy = -Math.sin(turn);
  // A quadratic from the crown, out and over, pulled down at its tip.
  const at = (t: number): [number, number] => [
    x + dx * long * t * (1 - 0.16 * t),
    y + dy * long * t + long * 0.62 * t * t,
  ];
  const n = 26;
  for (const under of [true, false]) {
    for (let i = 2; i <= n; i++) {
      const t = i / n,
        [px, py] = at(t),
        [qx, qy] = at(Math.min(1, t + 0.04)),
        [ox, oy] = at(t - 0.03);
      const along = Math.atan2(qy - oy, qx - ox);
      const size =
        long *
        0.3 *
        Math.sin(Math.PI * clamp01(0.14 + t * 0.8)) ** 0.7 *
        (0.86 + hash01(i, seed) * 0.28);
      const way = under ? 1 : -1;
      const flip = dx >= 0 ? 1 : -1;
      const a = along + way * flip * (0.72 - t * 0.28);
      const ex = px + Math.cos(a) * size,
        ey = py + Math.sin(a) * size + size * 0.24;
      const nx = -Math.sin(a) * size * 0.085,
        ny = Math.cos(a) * size * 0.085;
      c.beginPath();
      c.moveTo(px - nx, py - ny);
      c.quadraticCurveTo(
        px + Math.cos(a) * size * 0.5 - nx * 1.6,
        py + Math.sin(a) * size * 0.5 - ny * 1.6,
        ex,
        ey,
      );
      c.quadraticCurveTo(
        px + Math.cos(a) * size * 0.5 + nx * 1.6,
        py + Math.sin(a) * size * 0.5 + ny * 1.6,
        px + nx,
        py + ny,
      );
      c.closePath();
      c.fillStyle = css(
        haze(
          tone(
            col(t),
            (under ? -0.26 : 0.08) + (hash01(i, seed + 2) - 0.5) * 0.2,
          ),
        ),
      );
      c.fill();
      inkAt(c, s, 0.9, 0.42);
    }
  }
  c.beginPath();
  for (let i = 0; i <= 12; i++) {
    const [px, py] = at(i / 12);
    if (i) c.lineTo(px, py);
    else c.moveTo(px, py);
  }
  inkAt(c, s, 1.8, 0.6);
}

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

/** A palm in its marble tub at the context's origin. */
export function pottedPalm(c: Ctx, s: number, haze: Haze, p: PalmLook) {
  const { h, side, seed } = p;
  const r = rng(seed);
  const tub = h * 0.17;
  palm(c, s, haze, p, { lean: (r() - 0.5) * h * 0.05, foot: tub, r });
  palmTub(c, s, haze, { tub, wide: h * 0.13, side, seed });
}

/**
 * A palm's trunk and crown, no pot: its trunk starts at `foot` over the
 * context's origin and bends `lean` to one side on its way up. `browned`:
 * how brown its tanned tips have gone, of all the way.
 */
export function palm(
  c: Ctx,
  s: number,
  haze: Haze,
  { h, side, tan, seed }: PalmLook,
  {
    lean,
    foot: tub,
    browned = 0.62,
    r = rng(seed),
  }: { lean: number; foot: number; browned?: number; r?: () => number },
) {
  const cx = lean,
    cy = -h;
  // Fronds at the back first, then the trunk, then those in front.
  const fronds = Array.from({ length: 15 }, (_, i) => {
    const turn = -0.42 + ((i * 0.618) % 1) * (Math.PI + 0.84);
    return { turn, long: h * (0.36 + r() * 0.12), seed: seed * 7 + i };
  });
  // The light comes over the fronds little by little, and so has the tan:
  // the hearts stay green, the tips that face it most have gone gold.
  const leafCol = (turn: number) => {
    const toward = 0.5 + Math.cos(turn) * side * 0.5;
    const green = mix(PROM.leafDeep, PROM.leaf, 0.5 + toward * 0.5);
    return (t: number) => {
      const lit = mix(green, PROM.leafLit, toward * 0.36);
      return tan
        ? mix(
            lit,
            PROM.leafTan,
            toward ** 1.6 * clamp01(t * 1.15 - 0.1) * browned,
          )
        : lit;
    };
  };
  const draw = (back: boolean) =>
    fronds.forEach((f, i) => {
      if ((i % 3 === 0) !== back) return;
      const col = leafCol(f.turn);
      frond(c, s, haze, {
        x: cx,
        y: cy,
        ...f,
        col: back ? (t) => tone(col(t), -0.3) : col,
      });
    });
  draw(true);
  // The trunk: rings of old leaf scars.
  const trunk: [number, number][] = [];
  const back: [number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14,
      y = -tub * 0.85 + (cy + tub * 0.85) * t,
      x = lean * t * t,
      half = h * (0.026 - t * 0.009) * (1 + (i % 2) * 0.1);
    trunk.push([x - half, y]);
    back.unshift([x + half, y]);
  }
  trace(c, [...trunk, ...back]);
  grain(
    c,
    { x: -h * 0.06, y: cy, w: h * 0.12, h: h - tub * 0.8 },
    Math.max(0.8, 1.3 / s),
    (x, y) => {
      const t = clamp01((-tub * 0.85 - y) / (h - tub)),
        u = (x - lean * t * t) / (h * 0.026);
      const scar = (((-y / (h * 0.028)) % 1) + 1) % 1;
      let col = tone(PROM.bark, u * side * 0.32 - 0.05);
      col = tone(col, scar < 0.22 ? -0.3 : (scar - 0.6) * 0.2);
      col = tone(col, (valueNoise(x / 2, y / 5, seed) - 0.5) * 0.3);
      return [...haze(col), 255];
    },
  );
  trace(c, [...trunk, ...back]);
  inkAt(c, s, 2);
  draw(false);
  // The heart of the crown, and a bunch of dates.
  c.beginPath();
  c.arc(cx, cy + h * 0.012, h * 0.022, 0, Math.PI * 2);
  c.fillStyle = css(haze(PROM.barkDeep));
  c.fill();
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
