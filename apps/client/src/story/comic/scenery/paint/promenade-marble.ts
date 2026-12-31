/**
 * The Promenade's stone: polished marble underfoot with gold seams, fluted
 * Ionic columns, plinths and steps.
 */
import { FRAME } from "../vale-frame";
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  mix,
  texture,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { PROM } from "./promenade-palette";
import { groundAt, hazeAt, inkAt, type View } from "./promenade-view";

/** A fine line at the middle (0.5) of ridged noise: a vein in marble. */
const vein = (x: number, y: number, seed: number, thin: number) => {
  const n = fbm(x, y, seed, 4);
  return clamp01(1 - Math.abs(n - 0.5) / thin);
};

/** Polished marble at a point, veined; `id` 0–1 tells one slab from the next. */
export function marbleAt(
  x: number,
  y: number,
  seed: number,
  id = 0.5,
  base: RGB = PROM.marble,
): RGB {
  let col = mix(base, PROM.marbleMid, id * 0.32);
  col = tone(col, (fbm(x / 150, y / 110, seed, 3) - 0.5) * 0.3);
  const a = vein(x / 210 + id * 9, y / 170 + id * 5, seed + 3, 0.022);
  const b = vein(x / 90 + id * 13, y / 120, seed + 7, 0.016);
  col = mix(col, PROM.vein, a * 0.42);
  col = mix(col, PROM.veinBlue, b * 0.26);
  return tone(col, (valueNoise(x / 3, y / 3, seed + 5) - 0.5) * 0.05);
}

/** What a floor looks like: how wide its runway, where light lies on it. */
export interface Floor {
  /** Half the runway's width; its darker rose marble and gold borders. */
  runway: number;
  slab: number;
  /** Where the paving stops at either side, and lawn begins. */
  edge: number;
  /** Added light at a ground point (the Glare's blade), 0 to 1. */
  shine?(x: number, d: number): number;
  /** The frame height the floor starts at. */
  from: number;
}

/** The floor from its far edge to the frame's foot, per texel. */
export function marbleFloor(c: Ctx, v: View, f: Floor) {
  texture(c, 0, f.from, FRAME.w, FRAME.h - f.from, 1.25, (px, py) => {
    const { x, d, s } = groundAt(v, px, py);
    const across = Math.abs(x);
    if (across > f.edge) return [0, 0, 0, 0];
    // One pixel's reach in ground units, so far seams soften, never crawl.
    const reach = 1.25 / s,
      deep = reach * (d / 234);
    const inRunway = across < f.runway;
    const size = inRunway ? f.slab * 1.5 : f.slab;
    const u = x / size + (inRunway ? 0.5 : 0),
      w = d / size;
    const i = Math.floor(u),
      j = Math.floor(w);
    const id = hash01(i * 3.1, j * 1.7 + 11);
    const dark = !inRunway && (i + j) % 2 !== 0;
    let col = marbleAt(
      x,
      d * 0.9,
      21,
      id,
      inRunway ? mix(PROM.marble, PROM.rose, 0.42) : PROM.marble,
    );
    if (dark) col = mix(col, PROM.marbleMid, 0.55);
    const eu = Math.min(u - i, 1 - (u - i)) * size,
      ew = Math.min(w - j, 1 - (w - j)) * size;
    const line = (dist: number, wide: number, blur: number) =>
      clamp01((wide + blur - dist) / Math.max(blur, 0.8)) *
      clamp01((wide * 2.4) / (wide + blur));
    const seam = Math.max(line(eu, 2.2, reach), line(ew, 2.2, deep));
    col = mix(col, PROM.gold, seam * 0.62);
    // The runway's border: a rose band between two gold fillets.
    const off = Math.abs(across - f.runway);
    if (off < 34) {
      col = marbleAt(x, d, 33, 0.7, PROM.roseDeep);
      const diamond = Math.abs(((d / 68) % 1) - 0.5) * 68 + off;
      if (diamond < 20)
        col = mix(col, PROM.marbleLit, 0.75 * clamp01(9 / deep));
    }
    const fillet = line(Math.abs(off - 34), 3.6, reach);
    col = mix(col, PROM.gold, fillet * 0.9);
    // A slab's west and near lips catch the light.
    if (eu < 9 && u - i < 0.5) col = tone(col, 0.09 * clamp01(5 / reach));
    const kerb = f.edge - across;
    if (kerb < 40) col = tone(marbleAt(x, d, 41, 0.9), kerb < 12 ? -0.3 : 0.1);
    // Polish: what stands beyond shows as a soft paler sheen, broken by wear.
    const sheen = fbm(x / 260, d / 900, 51, 3);
    col = mix(col, PROM.white, clamp01(sheen - 0.44) * 0.8 * clamp01(d / 2600));
    if (f.shine) col = mix(col, PROM.white, clamp01(f.shine(x, d)));
    return [...mix(col, v.air.haze, hazeAt(v, d) * 0.9), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
}

/** Light round an upright round thing: `u` across it, lit from `side`. */
const roundAt = (u: number, side: number) => {
  const turn = Math.asin(Math.max(-1, Math.min(1, u)));
  return Math.cos(turn - side * 0.95) * 0.6 - 0.34;
};

/** A turned piece (a drum, a torus, a bowl): `half(v)` its half width at v. */
export function turned(
  c: Ctx,
  s: number,
  o: {
    y0: number;
    y1: number;
    half: (t: number) => number;
    side: number;
    seed: number;
    haze: (col: RGB) => RGB;
    base?: RGB;
    line?: number;
    at?: (u: number, t: number, col: RGB) => RGB;
  },
) {
  const steps = 14;
  const left: [number, number][] = [],
    right: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      y = o.y0 + (o.y1 - o.y0) * t;
    left.push([-o.half(t), y]);
    right.unshift([o.half(t), y]);
  }
  const pts = [...left, ...right];
  const wide = Math.max(...left.map(([x]) => -x));
  trace(c, pts);
  const top = Math.min(o.y0, o.y1),
    tall = Math.abs(o.y1 - o.y0);
  grain(
    c,
    { x: -wide, y: top, w: wide * 2, h: tall },
    Math.max(0.8, 1.3 / s),
    (x, y) => {
      const t = (y - o.y0) / (o.y1 - o.y0),
        u = x / Math.max(1, o.half(clamp01(t)));
      let col = o.base ?? marbleAt(x, y, o.seed, 0.3);
      col = tone(col, roundAt(u, o.side));
      if (o.at) col = o.at(u, t, col);
      return [...o.haze(col), 255];
    },
  );
  trace(c, pts);
  inkAt(c, s, o.line ?? 2.2);
}

export interface ColumnLook {
  h: number;
  r: number;
  /** Which side the light is on: -1 west, 1 east. */
  side: number;
  seed: number;
}

/** A fluted Ionic column at the context's origin (promenade-view.ts stand). */
export function ionicColumn(
  c: Ctx,
  s: number,
  haze: (col: RGB) => RGB,
  { h, r, side, seed }: ColumnLook,
) {
  const part = { side, haze, seed };
  // The plinth: a square block, then two rounds with a hollow between.
  c.save();
  trace(c, [
    [-r * 1.55, 0],
    [r * 1.55, 0],
    [r * 1.55, -r * 0.42],
    [-r * 1.55, -r * 0.42],
  ]);
  grain(
    c,
    { x: -r * 1.6, y: -r * 0.45, w: r * 3.2, h: r * 0.5 },
    Math.max(0.8, 1.3 / s),
    (x, y) => [
      ...haze(
        tone(marbleAt(x, y, seed + 9, 0.6), (x / r) * side * 0.12 - 0.08),
      ),
      255,
    ],
  );
  trace(c, [
    [-r * 1.55, 0],
    [r * 1.55, 0],
    [r * 1.55, -r * 0.42],
    [-r * 1.55, -r * 0.42],
  ]);
  inkAt(c, s);
  c.restore();
  const bulge = (wide: number, by: number) => (t: number) =>
    wide + Math.sin(Math.PI * t) * by;
  turned(c, s, {
    ...part,
    y0: -r * 0.42,
    y1: -r * 0.76,
    half: bulge(r * 1.3, r * 0.14),
  });
  turned(c, s, {
    ...part,
    y0: -r * 0.76,
    y1: -r * 1.04,
    half: bulge(r * 1.08, r * 0.1),
    base: PROM.gold,
  });
  // The shaft: 20 flutes, a slight swell, narrower at its neck.
  turned(c, s, {
    ...part,
    y0: -r * 1.04,
    y1: -h + r * 1.1,
    half: (t) => r * (1 - 0.16 * t * t),
    at: (u, t, col) => {
      const turn = Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI;
      const f = (((turn * 10 + 0.5) % 1) + 1) % 1;
      const flute = f < 0.16 ? 0.12 : (f - 0.58) * 0.42 * side - 0.05;
      const k = clamp01(Math.min(t, 1 - t) * 40);
      return tone(col, flute * k);
    },
  });
  ionicCapital(c, s, haze, { h, r, side, seed });
}

/** Its capital: a gilt necking, two volutes, a slab. */
function ionicCapital(
  c: Ctx,
  s: number,
  haze: (col: RGB) => RGB,
  { h, r, side, seed }: ColumnLook,
) {
  turned(c, s, {
    side,
    haze,
    seed,
    y0: -h + r * 1.12,
    y1: -h + r * 0.94,
    half: () => r * 0.92,
    base: PROM.gold,
    line: 1.6,
  });
  const y = -h + r * 0.62;
  // The cushion between the scrolls.
  trace(c, [
    [-r * 1.1, y - r * 0.32],
    [r * 1.1, y - r * 0.32],
    [r * 0.95, y + r * 0.34],
    [-r * 0.95, y + r * 0.34],
  ]);
  c.fillStyle = css(haze(tone(PROM.marble, -0.12)));
  c.fill();
  inkAt(c, s, 1.8);
  for (const k of [-1, 1]) {
    const cx = k * r * 1.08,
      rr = r * 0.44;
    c.beginPath();
    c.arc(cx, y + r * 0.06, rr, 0, Math.PI * 2);
    c.fillStyle = css(haze(tone(PROM.marbleLit, k === side ? 0.1 : -0.2)));
    c.fill();
    inkAt(c, s, 1.8);
    c.beginPath();
    for (let i = 0; i <= 30; i++) {
      const t = i / 30,
        a = k * (t * Math.PI * 3.6) - Math.PI / 2,
        q = rr * (1 - t * 0.86);
      const px = cx + Math.cos(a) * q,
        py = y + r * 0.06 + Math.sin(a) * q;
      if (i) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    inkAt(c, s, 1.3, 0.6);
    c.beginPath();
    c.arc(cx, y + r * 0.06, rr * 0.2, 0, Math.PI * 2);
    c.fillStyle = css(haze(PROM.gold));
    c.fill();
  }
  const slab: [number, number][] = [
    [-r * 1.5, -h],
    [r * 1.5, -h],
    [r * 1.38, y - r * 0.3],
    [-r * 1.38, y - r * 0.3],
  ];
  trace(c, slab);
  c.fillStyle = css(haze(tone(PROM.marbleLit, -0.04)));
  c.fill();
  inkAt(c, s, 2);
}

/** A block of marble, front and lit top, at the context's origin. */
export function marbleBlock(
  c: Ctx,
  s: number,
  haze: (col: RGB) => RGB,
  o: { x: number; y: number; w: number; h: number; top: number; seed: number },
) {
  const { x, y, w, h, top, seed } = o;
  const front: [number, number][] = [
    [x - w / 2, y],
    [x + w / 2, y],
    [x + w / 2, y - h],
    [x - w / 2, y - h],
  ];
  trace(c, front);
  grain(
    c,
    { x: x - w / 2, y: y - h, w, h },
    Math.max(0.8, 1.4 / s),
    (px, py) => [
      ...haze(
        tone(marbleAt(px, py, seed, 0.5), -0.1 - ((py - (y - h)) / h) * 0.14),
      ),
      255,
    ],
  );
  trace(c, front);
  inkAt(c, s);
  if (top <= 0) return;
  trace(c, [
    [x - w / 2, y - h],
    [x + w / 2, y - h],
    [x + w * 0.46, y - h - top],
    [x - w * 0.46, y - h - top],
  ]);
  c.fillStyle = css(haze(PROM.marbleLit));
  c.fill();
  inkAt(c, s, 1.8);
}
