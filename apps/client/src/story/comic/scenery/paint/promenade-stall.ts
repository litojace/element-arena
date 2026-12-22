/**
 * The West Arch's free sunglasses: the stall that leans on its column, and
 * its counter seen close. "Free, help yourself."
 */
import { PROMENADE_BOXES } from "../promenade-places";
import {
  castShade,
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
import { ionicColumn } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { TAU, sunburst } from "./promenade-props";
import { inkAt } from "./promenade-view";

type Haze = (col: RGB) => RGB;
const plain: Haze = (col) => col;

const FRAMES: readonly RGB[] = [
  PROM.gold,
  PROM.curtains[0],
  PROM.curtains[3],
  PROM.marbleLit,
  PROM.curtains[2],
  PROM.bronzeDeep,
  PROM.curtains[5],
];
/** A pair of sunglasses `w` wide, its middle at (x, y), turned by `turn`. */
export function sunglasses(
  c: Ctx,
  s: number,
  o: { x: number; y: number; w: number; turn?: number; kind: number },
) {
  const { x, y, w, turn = 0, kind } = o;
  const rim = FRAMES[kind % FRAMES.length];
  const rx = w * 0.225,
    ry = w * (kind % 3 === 0 ? 0.17 : 0.2);
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  // The arms, folded behind.
  for (const k of [-1, 1]) {
    trace(c, [
      [k * w * 0.5, -ry * 0.5],
      [k * w * 0.06, ry * 0.75],
      [k * w * 0.06, ry * 0.95],
      [k * w * 0.52, -ry * 0.16],
    ]);
    c.fillStyle = css(tone(rim, -0.3));
    c.fill();
    inkAt(c, s, 1.2);
  }
  for (const k of [-1, 1]) {
    const cx = k * w * 0.26;
    const lens = (grow: number) => {
      c.beginPath();
      if (kind % 3 === 1) {
        // Hearts would be a joke of their own; these are cat's-eyes.
        c.moveTo(cx - k * rx * grow, -ry * 0.5 * grow);
        c.quadraticCurveTo(
          cx,
          -ry * 1.1 * grow,
          cx + k * rx * 1.22 * grow,
          -ry * 1.12 * grow,
        );
        c.quadraticCurveTo(
          cx + k * rx * 1.1 * grow,
          ry * 0.7 * grow,
          cx,
          ry * 0.95 * grow,
        );
        c.quadraticCurveTo(
          cx - k * rx * 0.95 * grow,
          ry * 0.8 * grow,
          cx - k * rx * grow,
          -ry * 0.5 * grow,
        );
      } else c.ellipse(cx, 0, rx * grow, ry * grow, 0, 0, TAU);
      c.closePath();
    };
    lens(1.18);
    c.fillStyle = css(rim);
    c.fill();
    inkAt(c, s, 1.7);
    lens(0.9);
    const g = c.createLinearGradient(0, -ry, 0, ry);
    g.addColorStop(0, "#2b2230");
    g.addColorStop(1, "#6a5468");
    c.fillStyle = g;
    c.fill();
    inkAt(c, s, 1.2);
    trace(c, [
      [cx - rx * 0.5, -ry * 0.55],
      [cx - rx * 0.1, -ry * 0.62],
      [cx - rx * 0.42, ry * 0.4],
      [cx - rx * 0.68, ry * 0.2],
    ]);
    c.fillStyle = css(PROM.white, 0.42);
    c.fill();
  }
  c.beginPath();
  c.moveTo(-w * 0.07, -ry * 0.25);
  c.quadraticCurveTo(0, -ry * 0.62, w * 0.07, -ry * 0.25);
  c.lineTo(w * 0.07, -ry * 0.02);
  c.quadraticCurveTo(0, -ry * 0.36, -w * 0.07, -ry * 0.02);
  c.closePath();
  c.fillStyle = css(rim);
  c.fill();
  inkAt(c, s, 1.4);
  c.restore();
}

/** Planed boards inside `pts`, their grain along x or y. */
export function boards(
  c: Ctx,
  s: number,
  o: {
    pts: readonly (readonly [number, number])[];
    wide: number;
    upright?: boolean;
    col?: RGB;
    seed: number;
    haze?: Haze;
  },
) {
  const { pts, wide, upright = false, col: base = PROM.wood, seed } = o;
  const haze = o.haze ?? plain;
  const xs = pts.map(([x]) => x),
    ys = pts.map(([, y]) => y);
  const x0 = Math.min(...xs),
    y0 = Math.min(...ys),
    w = Math.max(...xs) - x0,
    h = Math.max(...ys) - y0;
  trace(c, pts);
  grain(c, { x: x0, y: y0, w, h }, Math.max(0.8, 1.2 / s), (x, y) => {
    const a = upright ? y : x,
      b = upright ? x : y;
    const n = Math.floor(b / wide),
      f = b / wide - n;
    let col = tone(base, (hash01(n, seed) - 0.5) * 0.26);
    const wave = b + (fbm(a / 120, b / 16, seed + n, 3) - 0.5) * 26;
    const ring = Math.sin(wave * 0.85) * 0.5 + 0.5;
    col = tone(col, -0.16 * ring * ring);
    col = tone(col, (valueNoise(a / 22, b / 1.6, seed) - 0.5) * 0.18);
    if (f < 0.05) col = mix(col, PROM.woodDeep, 0.75);
    else if (f < 0.12) col = tone(col, 0.18);
    return [...haze(col), 255];
  });
  trace(c, pts);
  inkAt(c, s, 2.2);
}

export function archAndStall(c: Ctx) {
  c.save();
  c.translate(-PROMENADE_BOXES.arch.x, -PROMENADE_BOXES.arch.y);
  const s = 2.05;
  c.save();
  c.translate(520, 1010);
  c.scale(s, s);
  ionicColumn(c, s, plain, { h: 900, r: 60, side: 1, seed: 8 });
  c.restore();
  c.save();
  c.translate(850, 905);
  c.scale(1.18, 1.18);
  stall(c, 1.18);
  c.restore();
  c.restore();
}

/** The stall at the context's origin: counter, rack, striped awning. */
function stall(c: Ctx, s: number) {
  const w = 380,
    top = 168,
    tall = 430;
  // Its back rack: a felt board hung with pairs.
  boards(c, s, {
    pts: [
      [-w / 2 + 10, -top],
      [w / 2 - 10, -top],
      [w / 2 - 10, -tall],
      [-w / 2 + 10, -tall],
    ],
    wide: 34,
    upright: true,
    col: tone(PROM.wood, -0.12),
    seed: 3,
  });
  trace(c, [
    [-w / 2 + 34, -top - 14],
    [w / 2 - 34, -top - 14],
    [w / 2 - 34, -tall + 46],
    [-w / 2 + 34, -tall + 46],
  ]);
  c.fillStyle = css(mix(PROM.curtains[2], PROM.hedgeDeep, 0.35));
  c.fill();
  inkAt(c, s, 1.8);
  castShade(
    c,
    (g) => {
      for (let row = 0; row < 3; row++)
        for (let i = 0; i < 4; i++) {
          g.beginPath();
          g.ellipse(
            -108 + i * 74 + 5,
            -tall + 92 + row * 62 + 9,
            27,
            11,
            0,
            0,
            TAU,
          );
          g.fill();
        }
    },
    5,
  );
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 4; i++)
      sunglasses(c, s, {
        x: -110 + i * 74,
        y: -tall + 88 + row * 62,
        w: 58,
        turn: (hash01(i, row + 2) - 0.5) * 0.14,
        kind: i + row * 3,
      });
  // The awning's stripes, scalloped, over the front.
  const lip = -tall + 58,
    peak = -tall - 52,
    n = 9;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const x0 = -w / 2 - 26 + (w + 52) * a,
      x1 = -w / 2 - 26 + (w + 52) * b,
      t0 = -w / 2 + 14 + (w - 28) * a,
      t1 = -w / 2 + 14 + (w - 28) * b;
    c.beginPath();
    c.moveTo(t0, peak);
    c.lineTo(t1, peak);
    c.lineTo(x1, lip);
    c.arc((x0 + x1) / 2, lip, (x1 - x0) / 2, 0, Math.PI);
    c.closePath();
    const g = c.createLinearGradient(0, peak, 0, lip + 20);
    const col = i % 2 ? PROM.marbleLit : PROM.curtains[0];
    g.addColorStop(0, css(tone(col, 0.22)));
    g.addColorStop(1, css(tone(col, -0.14)));
    c.fillStyle = g;
    c.fill();
    inkAt(c, s, 2);
  }
  sunburst(c, s, plain, 0, peak + 3, 50);
  // The counter: a thick top, a boarded front, a heap in a basket.
  boards(c, s, {
    pts: [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, -top + 20],
      [-w / 2, -top + 20],
    ],
    wide: 42,
    upright: true,
    seed: 5,
  });
  trace(c, [
    [-w / 2 - 16, -top + 24],
    [w / 2 + 16, -top + 24],
    [w / 2 + 6, -top],
    [-w / 2 - 6, -top],
  ]);
  c.fillStyle = css(tone(PROM.wood, 0.4));
  c.fill();
  inkAt(c, s, 2.2);
  basket(c, s, 92, -top + 6, 118);
  for (const [x, k] of [
    [-122, 1],
    [-48, 4],
  ] as const)
    sunglasses(c, s, { x, y: -top - 6, w: 62, kind: k });
}

/** A round wicker basket `w` wide standing at (x, y), heaped with pairs. */
export function basket(c: Ctx, s: number, x: number, y: number, w: number) {
  const r = rng(17);
  for (let i = 0; i < 9; i++)
    sunglasses(c, s, {
      x: x + (r() - 0.5) * w * 0.66,
      y: y - w * 0.5 - r() * w * 0.2,
      w: w * 0.46,
      turn: (r() - 0.5) * 1.3,
      kind: i,
    });
  const pts: [number, number][] = [
    [x - w * 0.42, y],
    [x + w * 0.42, y],
    [x + w * 0.52, y - w * 0.5],
    [x - w * 0.52, y - w * 0.5],
  ];
  trace(c, pts);
  grain(
    c,
    { x: x - w * 0.55, y: y - w * 0.5, w: w * 1.1, h: w * 0.5 },
    Math.max(0.7, 1 / s),
    (px, py) => {
      const step = w * 0.075;
      const row = Math.floor((py - y) / step),
        u = (px - x) / (w * 0.5);
      const cell = (px / (step * 1.9) + (row % 2) * 0.5) % 1;
      const f = ((cell % 1) + 1) % 1;
      let col = tone(PROM.wood, 0.24 - Math.abs(f - 0.5) * 0.7);
      if ((((py - y) / step) % 1) + 1 < 0.16) col = tone(col, -0.4);
      col = tone(col, u * 0.16 - 0.04);
      return [...col, 255];
    },
  );
  trace(c, pts);
  inkAt(c, s, 2);
  c.beginPath();
  c.ellipse(x, y - w * 0.5, w * 0.55, w * 0.06, 0, 0, TAU);
  c.fillStyle = css(tone(PROM.wood, 0.3));
  c.fill();
  inkAt(c, s, 1.9);
}

export function counterTop(c: Ctx) {
  const { w } = PROMENADE_BOXES.counter;
  // The shelf lies along the box's foot, the basket's heap over it.
  const rise = 90,
    h = PROMENADE_BOXES.counter.h - rise;
  c.save();
  c.translate(0, rise);
  boards(c, 1.6, {
    pts: [
      [8, 52],
      [w - 8, 52],
      [w - 2, 124],
      [2, 124],
    ],
    wide: 24,
    col: tone(PROM.wood, 0.24),
    seed: 9,
  });
  boards(c, 1.6, {
    pts: [
      [2, 124],
      [w - 2, 124],
      [w - 2, h],
      [2, h],
    ],
    wide: 30,
    col: tone(PROM.wood, -0.1),
    seed: 10,
  });
  castShade(
    c,
    (g) => {
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.ellipse(190 + i * 212, 104, 80, 10, 0, 0, TAU);
        g.fill();
      }
    },
    8,
  );
  for (let i = 0; i < 7; i++)
    if (i !== 5)
      sunglasses(c, 1.6, {
        x: 186 + i * 212,
        y: 72 + (i % 2) * 8,
        w: 146,
        turn: (hash01(i, 6) - 0.5) * 0.2,
        kind: i,
      });
  basket(c, 1.6, 1250, 112, 190);
  c.restore();
}
