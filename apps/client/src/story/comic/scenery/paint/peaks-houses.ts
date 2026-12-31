/**
 * Hearthhollow's houses (chapter 6): basalt walls laid in pale mortar,
 * glazed tiles with old wax run down from the ridge, and a chimney bigger
 * than any other village's, since here the hearth is the house. All cold:
 * no smoke, no light in a window. Drawn at any size, far up the slope or
 * across the square. A lit house's light is a picture of its own over this
 * one (docs/scenery-style.md, 3), laid by `houseLights`.
 */
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import {
  PEAKS,
  ROOFS,
  aired,
  peaksShade,
  type PeaksLight,
  type Roof,
} from "./peaks-light";
import { candle, waxColour, waxPool } from "./peaks-wax";

export interface PeaksHouse {
  /** The middle of its foot, and its front's width. */
  x: number;
  y: number;
  s: number;
  roof: Roof;
  /** The painted wood of its door and shutters. */
  wood: RGB;
  /** Its gable faces us, or its roof's long side does. */
  gable: boolean;
  seed: number;
  far?: number;
}

/** Its parts' places, for the painter and for the lights laid over it. */
export function housePlan({ x, y, s, gable, seed }: PeaksHouse) {
  const wall = s * (gable ? 0.56 : 0.6),
    rise = s * (gable ? 0.6 : 0.46);
  const top = y - wall;
  const side = seed % 2 ? 1 : -1;
  const door = { x: x - side * s * 0.14, w: s * 0.2, h: s * 0.38 };
  const windows = gable
    ? [
        { x: x + side * s * 0.25, y: y - s * 0.34, r: s * 0.085 },
        { x, y: top - rise * 0.3, r: s * 0.07 },
      ]
    : [
        { x: x + side * s * 0.12, y: y - s * 0.34, r: s * 0.078 },
        { x: x + side * s * 0.34, y: y - s * 0.34, r: s * 0.078 },
      ];
  const chimney = {
    x: x + side * s * (gable ? 0.33 : 0.3),
    w: s * 0.2,
    foot: top + s * 0.02,
    top: top - rise * (gable ? 1.0 : 1.32),
  };
  return { wall, rise, top, side, door, windows, chimney };
}

/** Rough basalt blocks in pale mortar, per texel. */
export function blocksAt(
  x: number,
  y: number,
  course: number,
  seed: number,
  k: number,
  light: PeaksLight,
  far: number,
): RGB {
  const wx =
      x + (fbm(x / (course * 1.4), y / course, seed, 2) - 0.5) * course * 0.34,
    wy =
      y +
      (fbm(x / (course * 1.6), y / course, seed + 1, 2) - 0.5) * course * 0.34;
  const row = Math.floor(wy / course);
  const block = course * 1.75;
  const run = wx / block + hash01(row, seed) * 5;
  const cell = Math.floor(run);
  const joint = (n: number) => n + (hash01(n * 1.7, row + seed) - 0.5) * 0.5;
  const own =
    run < joint(cell) ? cell - 1 : run >= joint(cell + 1) ? cell + 1 : cell;
  const west = (run - joint(own)) * block,
    east = (joint(own + 1) - run) * block,
    over = wy - row * course,
    under = course - over;
  const id = hash01(own * 3.1, row * 2.3 + seed);
  const gap = Math.max(0.8, course * 0.075);
  let t = k + (id - 0.5) * 0.4;
  if (Math.min(west, over) < gap * 2.4) t += 0.18;
  else if (Math.min(east, under) < gap * 2.4) t -= 0.22;
  t += (fbm(x / (course * 0.6), y / (course * 0.5), seed + 2, 3) - 0.5) * 0.36;
  const face = aired(
    light,
    mix(PEAKS.stoneShade, PEAKS.stone, id * 0.6),
    t,
    far,
  );
  // The mortar, its edge soft: a hard one is jagged on a near wall.
  const near = Math.min(west, east, over, under) - gap;
  if (near > 1.4) return face;
  const mortar = aired(light, PEAKS.stone, k + 0.24, far);
  return mix(mortar, face, clamp01((near + 0.7) / 2.1));
}

/** Round-ended glazed tiles in overlapping rows, per texel. */
function tilesAt(
  x: number,
  y: number,
  size: number,
  seed: number,
  roof: RGB,
  k: number,
  light: PeaksLight,
  far: number,
): RGB {
  const row = Math.floor(y / size);
  const run = x / (size * 0.95) + (row % 2) * 0.5;
  const u = run - Math.floor(run),
    v = y / size - row;
  const id = hash01(Math.floor(run), row + seed);
  // A tile's round foot overlaps the next row's head.
  const lip = 0.58 + Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2)) * 0.4;
  let t = k + (id - 0.5) * 0.42 + (0.4 - u) * 0.24;
  if (v > lip) t -= 0.5;
  else if (v > lip - 0.14) t += 0.16;
  t += (fbm(x / (size * 1.2), y / size, seed + 1, 3) - 0.5) * 0.28;
  if (valueNoise(x / 1.8, y / 1.8, seed + 5) > 0.93 && v < 0.4) t += 0.2;
  const ash = fbm(x / (size * 5), y / (size * 4), seed + 2, 3);
  const base =
    ash > 0.56 ? mix(roof, PEAKS.ash, clamp01((ash - 0.56) * 4) * 0.55) : roof;
  return aired(light, base, t, far);
}

/** How far the `k`th drip ran: most hardly at all, a few a long way. */
const dripOf = (k: number, seed: number, size: number) =>
  size * (0.3 + hash01(k, seed) ** 3 * 1.1);

/** Wax run down a slope from a line (x0, x1 at y): a row of uneven drips. */
function eaveWax(
  c: Ctx,
  line: (u: number) => readonly [number, number],
  size: number,
  seed: number,
  light: PeaksLight,
  far: number,
  n: number,
  from = 0,
  to = 1,
) {
  // It thins to nothing at both ends, where the wax never reached.
  const taper = (t: number) => Math.sin(Math.PI * clamp01(t)) ** 0.6;
  const path = () => {
    c.beginPath();
    for (let i = 0; i <= n * 7; i++) {
      const u = from + (i / (n * 7)) * (to - from);
      const [x, y] = line(u);
      const lift = size * 0.34 * taper(i / (n * 7));
      if (i) c.lineTo(x, y - lift);
      else c.moveTo(x, y - lift);
    }
    for (let i = n * 7; i >= 0; i--) {
      const at = i / 7,
        k = Math.min(n - 1, Math.floor(at)),
        v = at - k;
      const [x, y] = line(from + (at / n) * (to - from));
      const len = dripOf(k, seed, size) * taper((k + 0.5) / n);
      c.lineTo(x, y + len * Math.sin(Math.PI * clamp01(v)) ** 0.7);
    }
    c.closePath();
  };
  path();
  c.fillStyle = css(waxColour(light, -0.04, far));
  c.fill();
  ink(c, Math.min(1.7, 0.7 + size / 16), 0.5 * (1 - far));
  // Each drip's bead catches the light.
  for (let k = 0; k < n; k++) {
    const [x, y] = line(from + ((k + 0.42) / n) * (to - from));
    const len = dripOf(k, seed, size) * taper((k + 0.5) / n);
    if (len < size * 0.8) continue;
    c.beginPath();
    c.ellipse(x, y + len * 0.68, size * 0.06, len * 0.17, 0, 0, Math.PI * 2);
    c.fillStyle = css(waxColour(light, 0.9, far));
    c.fill();
  }
}

/** The chimney: a stone stack, a ledge, a pot like a candle-holder. Cold. */
function chimneyStack(c: Ctx, h: PeaksHouse, light: PeaksLight) {
  const { s, seed, far = 0 } = h;
  const { chimney: k } = housePlan(h);
  const x0 = k.x - k.w / 2;
  const stack = () => {
    trace(c, [
      [x0 - k.w * 0.1, k.foot],
      [x0, k.top + k.w * 0.4],
      [x0, k.top],
      [x0 + k.w, k.top],
      [x0 + k.w, k.top + k.w * 0.4],
      [x0 + k.w * 1.1, k.foot],
    ]);
  };
  stack();
  grain(
    c,
    { x: x0 - k.w * 0.12, y: k.top, w: k.w * 1.24, h: k.foot - k.top },
    Math.max(1.2, s / 240),
    (x, y) => [
      ...blocksAt(
        x,
        y,
        s * 0.062,
        seed + 9,
        0.16 - ((x - x0) / k.w) * 0.42,
        light,
        far,
      ),
      255,
    ],
  );
  stack();
  ink(c, Math.min(2.4, 1.2 + s / 260), 0.8 * (1 - far));
  const slab = (y: number, w: number, hh: number) => {
    c.beginPath();
    c.roundRect(k.x - w / 2, y - hh, w, hh, hh * 0.3);
    c.fillStyle = fadeAcross(
      c,
      k.x - w / 2,
      k.x + w / 2,
      PEAKS.stone,
      light,
      far,
    );
    c.fill();
    ink(c, Math.min(2.2, 1.1 + s / 300), 0.75 * (1 - far));
  };
  // The pot: a clay candle-cup on a ledge.
  const pw = k.w * 0.5,
    py = k.top - k.w * 0.14;
  trace(c, [
    [k.x - pw * 0.42, py],
    [k.x - pw * 0.56, py - k.w * 0.46],
    [k.x + pw * 0.56, py - k.w * 0.46],
    [k.x + pw * 0.42, py],
  ]);
  c.fillStyle = fadeAcross(
    c,
    k.x - pw / 2,
    k.x + pw / 2,
    ROOFS.rust,
    light,
    far,
  );
  c.fill();
  ink(c, Math.min(2, 1 + s / 300), 0.75 * (1 - far));
  c.beginPath();
  c.ellipse(k.x, py - k.w * 0.46, pw * 0.58, pw * 0.16, 0, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.basaltDeep, 0.06, far));
  c.fill();
  ink(c, Math.min(1.8, 0.9 + s / 300), 0.75 * (1 - far));
  slab(k.top + k.w * 0.03, k.w * 1.3, k.w * 0.18);
}

/** A colour lit on its left and shaded on its right, across [x0, x1]. */
export function fadeAcross(
  c: Ctx,
  x0: number,
  x1: number,
  col: RGB,
  light: PeaksLight,
  far = 0,
) {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, css(aired(light, col, 0.34, far)));
  g.addColorStop(0.55, css(aired(light, col, -0.06, far)));
  g.addColorStop(1, css(aired(light, col, -0.42, far)));
  return g;
}

/** A round-headed opening `w` wide, `h` tall, standing on (x, y). */
export function arch(c: Ctx, x: number, y: number, w: number, h: number) {
  c.beginPath();
  c.moveTo(x - w / 2, y);
  c.lineTo(x - w / 2, y - h + w / 2);
  c.arc(x, y - h + w / 2, w / 2, Math.PI, 0);
  c.lineTo(x + w / 2, y);
  c.closePath();
}

/** Upright planks with iron straps, per texel. */
export function planksAt(
  x: number,
  y: number,
  w: number,
  seed: number,
  wood: RGB,
  k: number,
  light: PeaksLight,
  far: number,
): RGB {
  const n = Math.floor(x / w),
    u = x / w - n;
  let t = k + (hash01(n, seed) - 0.5) * 0.26;
  t += (fbm(x / (w * 0.22), y / (w * 3.2), seed + n, 3) - 0.5) * 0.55;
  if (u < 0.07 || u > 0.95) t -= 0.42;
  else if (u < 0.16) t += 0.12;
  return aired(light, wood, t, far);
}

export function peaksHouse(c: Ctx, h: PeaksHouse, light: PeaksLight) {
  const { x, y, s, roof, wood, gable, seed, far = 0 } = h;
  const p = housePlan(h);
  const x0 = x - s / 2,
    x1 = x + s / 2;
  const line = (w: number) => Math.min(w, 1 + s / 150);
  const cell = Math.min(1.4, Math.max(1.2, s / 260));
  const inked = (w: number, a: number) => ink(c, line(w), a * (1 - far));
  peaksShade(
    c,
    (g) => {
      trace(g, [
        [x0, y - 2],
        [x1, y - 2],
        [x1 + s * 0.34, y + s * 0.035],
        [x1 + s * 0.2, y + s * 0.075],
        [x0 + s * 0.05, y + s * 0.05],
      ]);
      g.fill();
    },
    0.5 * (1 - far),
    s * 0.02,
  );
  // Up through the back of the roof, which hides its foot.
  chimneyStack(c, h, light);
  // The front wall (and its gable).
  const wall = () => {
    trace(
      c,
      gable
        ? [
            [x0, y],
            [x0, p.top],
            [x, p.top - p.rise],
            [x1, p.top],
            [x1, y],
          ]
        : [
            [x0, y],
            [x0, p.top],
            [x1, p.top],
            [x1, y],
          ],
    );
  };
  wall();
  grain(
    c,
    {
      x: x0,
      y: p.top - (gable ? p.rise : 0),
      w: s,
      h: p.wall + (gable ? p.rise : 0),
    },
    cell,
    (tx, ty) => {
      const eave = gable
        ? ty - (p.top - p.rise + (Math.abs(tx - x) / (s / 2)) * p.rise)
        : ty - p.top;
      const k =
        0.2 -
        ((tx - x0) / s) * 0.36 -
        clamp01(1 - eave / (s * 0.15)) * 0.42 -
        clamp01((ty - y + s * 0.08) / (s * 0.08)) * 0.2;
      return [...blocksAt(tx, ty, s * 0.068, seed, k, light, far), 255];
    },
  );
  wall();
  inked(2.6, 0.82);
  // Windows: round-headed, dark, four panes, a stone sill.
  for (const w of p.windows) {
    const ww = w.r * 1.7,
      wh = w.r * 2.3,
      foot = w.y + wh / 2;
    arch(c, w.x, foot + w.r * 0.12, ww * 1.36, wh * 1.24);
    c.fillStyle = fadeAcross(c, w.x - ww, w.x + ww, PEAKS.stone, light, far);
    c.fill();
    inked(2, 0.7);
    arch(c, w.x, foot, ww, wh);
    const g = c.createLinearGradient(0, foot - wh, 0, foot);
    g.addColorStop(0, css(aired(light, PEAKS.basaltDeep, 0, far)));
    g.addColorStop(1, css(aired(light, PEAKS.basaltShade, 0.2, far)));
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    // The sky's last light lies across the glass.
    trace(c, [
      [w.x - ww * 0.5, foot - wh * 0.2],
      [w.x + ww * 0.3, foot - wh],
      [w.x + ww * 0.5, foot - wh],
      [w.x - ww * 0.5, foot],
    ]);
    c.fillStyle = css(light.haze, 0.3);
    c.fill();
    c.restore();
    arch(c, w.x, foot, ww, wh);
    inked(2.2, 0.85);
    c.beginPath();
    c.moveTo(w.x, foot - wh);
    c.lineTo(w.x, foot);
    c.moveTo(w.x - ww / 2, foot - wh * 0.42);
    c.lineTo(w.x + ww / 2, foot - wh * 0.42);
    c.lineWidth = pen(Math.max(1.4, w.r * 0.24));
    c.strokeStyle = css(aired(light, wood, 0.2, far));
    c.stroke();
    c.beginPath();
    c.roundRect(w.x - ww * 0.78, foot, ww * 1.56, w.r * 0.34, w.r * 0.1);
    c.fillStyle = css(aired(light, PEAKS.stone, 0.3, far));
    c.fill();
    inked(1.8, 0.75);
  }
  // The door in its arch, a doorstep before it.
  const d = p.door;
  arch(c, d.x, y, d.w * 1.38, d.h + d.w * 0.22);
  c.fillStyle = fadeAcross(
    c,
    d.x - d.w * 0.7,
    d.x + d.w * 0.7,
    PEAKS.stone,
    light,
    far,
  );
  c.fill();
  inked(2.2, 0.75);
  // The arch's stones.
  const r0 = d.w * 0.5,
    r1 = d.w * 0.69,
    cy = y - d.h + d.w * 0.5;
  c.beginPath();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    c.moveTo(d.x + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    c.lineTo(d.x + Math.cos(a) * r1, cy + Math.sin(a) * r1);
  }
  for (const e of [-1, 1])
    for (const v of [0.34, 0.68]) {
      const yy = y - (d.h - d.w * 0.5) * v;
      c.moveTo(d.x + e * r0, yy);
      c.lineTo(d.x + e * r1, yy);
    }
  inked(1.4, 0.45);
  arch(c, d.x, y, d.w, d.h);
  grain(c, { x: d.x - d.w / 2, y: y - d.h, w: d.w, h: d.h }, cell, (tx, ty) => [
    ...planksAt(
      tx - d.x,
      ty,
      d.w * 0.2,
      seed,
      wood,
      0.12 - ((tx - d.x) / d.w) * 0.24,
      light,
      far,
    ),
    255,
  ]);
  arch(c, d.x, y, d.w, d.h);
  inked(2.4, 0.85);
  c.beginPath();
  for (const v of [0.24, 0.62]) {
    c.moveTo(d.x - d.w * 0.44, y - d.h * v);
    c.lineTo(d.x + d.w * 0.18, y - d.h * v);
  }
  c.lineCap = "round";
  c.lineWidth = pen(Math.max(1.4, s * 0.016));
  c.strokeStyle = css(aired(light, PEAKS.iron, 0, far));
  c.stroke();
  c.beginPath();
  c.arc(
    d.x + d.w * 0.32,
    y - d.h * 0.42,
    Math.max(1.2, s * 0.012),
    0,
    Math.PI * 2,
  );
  c.fillStyle = css(aired(light, PEAKS.flame, 0, far));
  c.fill();
  c.beginPath();
  c.roundRect(
    d.x - d.w * 0.84,
    y - s * 0.012,
    d.w * 1.68,
    s * 0.045,
    s * 0.012,
  );
  c.fillStyle = css(aired(light, PEAKS.ashLit, 0.1, far));
  c.fill();
  inked(1.9, 0.75);
  // The roof.
  const over = s * 0.09,
    tile = s * 0.075,
    col = ROOFS[roof];
  if (gable) {
    const apex: [number, number] = [x, p.top - p.rise - s * 0.05];
    for (const e of [-1, 1] as const) {
      const foot: [number, number] = [
        x + e * (s / 2 + over),
        p.top + over * 0.9,
      ];
      const band = () =>
        trace(c, [
          apex,
          foot,
          [foot[0] - e * s * 0.03, foot[1] + s * 0.085],
          [x, apex[1] + s * 0.125],
        ]);
      band();
      grain(
        c,
        {
          x: Math.min(x, foot[0]),
          y: apex[1],
          w: Math.abs(foot[0] - x),
          h: foot[1] - apex[1] + s * 0.1,
        },
        cell,
        (tx, ty) => {
          // Tiles seen edge-on, down the verge.
          const run = Math.abs(tx - x) / (tile * 0.7);
          const u = run - Math.floor(run);
          return [
            ...aired(
              light,
              col,
              (e < 0 ? 0.24 : -0.16) +
                (hash01(Math.floor(run), seed + e) - 0.5) * 0.36 -
                (u < 0.12 ? 0.5 : u * 0.2) +
                (fbm(tx / 7, ty / 7, seed, 2) - 0.5) * 0.2,
              far,
            ),
            255,
          ];
        },
      );
      band();
      inked(2.6, 0.85);
      // Wax along the under edge.
      eaveWax(
        c,
        (u) => [
          x + (foot[0] - x) * u - e * s * 0.03 * u,
          apex[1] + s * 0.125 + (foot[1] + s * 0.085 - apex[1] - s * 0.125) * u,
        ],
        s * 0.055,
        seed + 20 + e,
        light,
        far,
        4,
        0,
        0.3,
      );
    }
    // The candle on its peak, burnt out: where that wax came from.
    candle(c, x, apex[1] + s * 0.03, s * 0.12, s * 0.04, seed, light, far);
  } else {
    const eave = p.top + s * 0.045,
      ridge = p.top - p.rise;
    const slope = () => {
      c.beginPath();
      c.moveTo(x0 - over, eave);
      c.lineTo(x0 + s * 0.07, ridge);
      c.quadraticCurveTo(x, ridge + s * 0.03, x1 - s * 0.07, ridge);
      c.lineTo(x1 + over, eave);
      c.quadraticCurveTo(x, eave + s * 0.03, x0 - over, eave);
      c.closePath();
    };
    slope();
    grain(
      c,
      { x: x0 - over, y: ridge, w: s + over * 2, h: eave - ridge + s * 0.03 },
      cell,
      (tx, ty) => [
        ...tilesAt(
          tx - x0,
          ty - ridge,
          tile,
          seed,
          col,
          0.24 - ((tx - x0) / s) * 0.34 + clamp01((ty - ridge) / p.rise) * 0.06,
          light,
          far,
        ),
        255,
      ],
    );
    slope();
    inked(2.8, 0.85);
    // Candles burnt down along the ridge, each with its own run of wax.
    const alongRidge = (u: number): [number, number] => [
      x0 + s * 0.05 + u * s * 0.9,
      ridge + Math.sin(Math.PI * u) * s * 0.018,
    ];
    const clear = (u: number) =>
      Math.abs(alongRidge(u)[0] - p.chimney.x) > p.chimney.w * 0.5 + s * 0.09;
    [0.14, 0.4, 0.62, 0.88].filter(clear).forEach((u, i) => {
      const at = u + (hash01(i, seed + 5) - 0.5) * 0.06;
      // One run down the tiles, to one side; the rest set in a low pool.
      const run = at + (hash01(i, seed + 8) < 0.5 ? -0.05 : 0.015);
      const width = 0.035;
      eaveWax(
        c,
        alongRidge,
        s * (0.09 + hash01(i, seed + 6) * 0.13),
        seed + 21 + i,
        light,
        far,
        1,
        run,
        run + width,
      );
      const [cx, cy] = alongRidge(at);
      const tall = s * (0.06 + hash01(i, seed + 7) * 0.07);
      waxPool(c, cx, cy, s * 0.07, s * 0.02, seed + i, light, far);
      candle(c, cx, cy, tall, s * 0.032, seed + i, light, far);
    });
  }
}

/** What burns in a lit house: its panes, its door's edge, their spill. */
export function houseLights(c: Ctx, h: PeaksHouse, a = 1) {
  const { y, s } = h;
  const p = housePlan(h);
  for (const w of p.windows) {
    const ww = w.r * 1.7,
      wh = w.r * 2.3,
      foot = w.y + wh / 2;
    bloom(c, w.x, w.y, s * 0.24, s * 0.24, PEAKS.lava, 0.5 * a);
    c.save();
    arch(c, w.x, foot, ww, wh);
    c.clip();
    const g = c.createLinearGradient(0, foot - wh, 0, foot);
    g.addColorStop(0, css(PEAKS.lava, 0.92 * a));
    g.addColorStop(1, css(PEAKS.lavaCore, 0.95 * a));
    c.fillStyle = g;
    c.fillRect(w.x - ww, foot - wh, ww * 2, wh);
    c.restore();
    // The cross of the frame, kept dark over the light.
    c.beginPath();
    c.moveTo(w.x, foot - wh);
    c.lineTo(w.x, foot);
    c.moveTo(w.x - ww / 2, foot - wh * 0.42);
    c.lineTo(w.x + ww / 2, foot - wh * 0.42);
    c.lineWidth = pen(Math.max(1.4, w.r * 0.24));
    c.strokeStyle = css(PEAKS.woodShade, a);
    c.stroke();
    bloom(c, w.x, y + s * 0.03, s * 0.22, s * 0.05, PEAKS.lava, 0.3 * a);
  }
}
