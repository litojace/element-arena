/**
 * The dream airship's rail (chapter 4, panel 1): the corner of the deck you
 * wake on, in front of the view. Plum planks under a gold-capped rail on
 * turned posts, a stay up to the balloon, a sandbag over the side, a crate
 * for a small sleeper (the comic puts it there; the picture is empty).
 */
import { css, ink, mix, pen, trace, type Ctx } from "./brush";
import { duskShade, form } from "./heights-form";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";

/** The picture's size, in the frame's units. */
export const RAIL_SIZE = { w: 1000, h: 900 } as const;
/** Where the crate's lid is, for the sleeper on it: its middle and height. */
export const CRATE = { x: 425, y: 660, w: 210, h: 170 } as const;

/** The rail's line: high at the picture's left, falling away to the bow. */
const rail = (x: number) => 470 + 0.16 * x + 0.00034 * x * x;
const FOOT = 178; // from the handrail down to the deck

function band(x0: number, x1: number, dy0: number, dy1: number) {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 24; i++) {
    const x = x0 + ((x1 - x0) * i) / 24;
    pts.push([x, rail(x) + dy0]);
  }
  for (let i = 24; i >= 0; i--) {
    const x = x0 + ((x1 - x0) * i) / 24;
    pts.push([x, rail(x) + dy1]);
  }
  return pts;
}
const boxOf = (pts: [number, number][]) => {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
};

export function shipRail(c: Ctx, light: HeightsLight) {
  const X1 = 900;
  stay(c, 150, light);
  sandbag(c, 640, light);
  // Posts, turned like the Deck's balusters, then the rails over them.
  for (let x = 40; x < X1 - 40; x += 92) turned(c, x, light);
  const lower = band(-20, X1, FOOT - 26, FOOT + 6);
  form(c, (p) => trace(p, lower), boxOf(lower), HEIGHTS.plum, light, {
    seed: 3,
    line: 2.6,
    round: 0.4,
  });
  deck(c, light);
  const cap = band(-20, X1 + 12, -26, 8);
  form(c, (p) => trace(p, cap), boxOf(cap), HEIGHTS.wood, light, {
    seed: 5,
    line: 2.8,
    round: 0.5,
    grain: 0.8,
    wood: 0.42,
  });
  const gold = band(-20, X1 + 12, 2, 12);
  form(c, (p) => trace(p, gold), boxOf(gold), HEIGHTS.gold, light, {
    line: 2,
    round: 0.6,
    grain: 0.2,
  });
  lashing(c, 150, light);
  // The bow post that ends it, with a gold ball.
  newel(c, X1, light);
  crate(c, light);
}

function deck(c: Ctx, light: HeightsLight) {
  const pts = band(-20, 900, FOOT, FOOT);
  const floor: [number, number][] = [
    ...pts.slice(0, 25),
    [900, 920],
    [-20, 920],
  ];
  form(
    c,
    (p) => trace(p, floor),
    { x: -20, y: 640, w: 940, h: 280 },
    HEIGHTS.wood,
    light,
    {
      seed: 8,
      line: 0,
      round: 0.35,
      grain: 0.8,
      wood: 0.42,
      pattern: (p) => {
        for (let k = 1; k < 7; k++) {
          p.beginPath();
          for (let i = 0; i <= 20; i++) {
            const x = -20 + i * 47;
            const y = rail(x) + FOOT + k * 34 + k * k * 3;
            if (i) p.lineTo(x, y);
            else p.moveTo(x, y);
          }
          ink(p, 2, 0.5);
        }
      },
    },
  );
}

function turned(c: Ctx, x: number, light: HeightsLight) {
  const y0 = rail(x) + 6,
    y1 = rail(x) + FOOT - 18,
    h = y1 - y0,
    w = 17;
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - w * 0.5, y0);
      p.lineTo(x - w * 0.35, y0 + h * 0.2);
      p.bezierCurveTo(
        x - w * 0.5,
        y0 + h * 0.42,
        x - w * 1.05,
        y0 + h * 0.6,
        x - w * 0.8,
        y0 + h * 0.76,
      );
      p.quadraticCurveTo(x - w * 0.4, y0 + h * 0.88, x - w * 0.6, y1);
      p.lineTo(x + w * 0.6, y1);
      p.quadraticCurveTo(
        x + w * 0.4,
        y0 + h * 0.88,
        x + w * 0.8,
        y0 + h * 0.76,
      );
      p.bezierCurveTo(
        x + w * 1.05,
        y0 + h * 0.6,
        x + w * 0.5,
        y0 + h * 0.42,
        x + w * 0.35,
        y0 + h * 0.2,
      );
      p.lineTo(x + w * 0.5, y0);
      p.closePath();
    },
    { x: x - w, y: y0, w: w * 2, h },
    HEIGHTS.woodLit,
    light,
    { line: 2.4, seed: Math.round(x), wood: "upright" },
  );
}

function newel(c: Ctx, x: number, light: HeightsLight) {
  const y0 = rail(x) - 44,
    w = 34;
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - w / 2, y0, w, 260, 5);
    },
    { x: x - w / 2, y: y0, w, h: 260 },
    HEIGHTS.wood,
    light,
    { line: 2.6, grain: 0.8, seed: 12, wood: "upright" },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(x, y0 - 14, 19, 0, Math.PI * 2);
    },
    { x: x - 19, y: y0 - 33, w: 38, h: 38 },
    HEIGHTS.gold,
    light,
    { line: 2.4, grain: 0.15 },
  );
}

/** A rope from the rail up to the balloon, out of the picture. */
function stay(c: Ctx, x: number, light: HeightsLight) {
  const y = rail(x);
  const line = () => {
    c.beginPath();
    c.moveTo(x, y + 4);
    c.lineTo(x - 78, -20);
  };
  line();
  ink(c, 12, 0.85);
  line();
  c.lineWidth = pen(9);
  c.strokeStyle = css(lit(HEIGHTS.rope, -0.15, light));
  c.stroke();
  // The rope's lay.
  for (let k = 0; k < 44; k++) {
    const t = k / 44;
    const px = x - 78 * t,
      py = y - (y + 20) * t;
    c.beginPath();
    c.moveTo(px - 4, py + 2);
    c.lineTo(px + 3, py - 5);
    c.lineWidth = pen(1.8);
    c.strokeStyle = css(HEIGHTS.ropeDeep, 0.8);
    c.stroke();
  }
}

/** The stay's turns round the rail, where it is made fast. */
function lashing(c: Ctx, x: number, light: HeightsLight) {
  const y = rail(x);
  for (let k = 0; k < 4; k++) {
    c.beginPath();
    c.ellipse(x + 6 + k * 9, y - 7, 5, 22, 0.12, 0, Math.PI * 2);
    c.fillStyle = css(lit(HEIGHTS.rope, 0.25 - k * 0.12, light));
    c.fill();
    ink(c, 2, 0.75);
  }
}

/** A sandbag slung from the rail, hanging plumb outside it. */
function sandbag(c: Ctx, x: number, light: HeightsLight) {
  const y = rail(x);
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y + 58);
  ink(c, 8, 0.8);
  c.lineWidth = pen(5.5);
  c.strokeStyle = css(lit(HEIGHTS.rope, 0, light));
  c.stroke();
  const top = y + 50,
    h = 128,
    w = 92;
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - 13, top + 12);
      p.bezierCurveTo(
        x - w * 0.5,
        top + 26,
        x - w * 0.62,
        top + h,
        x - w * 0.3,
        top + h,
      );
      p.quadraticCurveTo(x, top + h + 9, x + w * 0.3, top + h);
      p.bezierCurveTo(
        x + w * 0.62,
        top + h,
        x + w * 0.5,
        top + 26,
        x + 13,
        top + 12,
      );
      p.quadraticCurveTo(x + 24, top - 6, x + 15, top - 12);
      p.quadraticCurveTo(x, top - 3, x - 15, top - 12);
      p.quadraticCurveTo(x - 24, top - 6, x - 13, top + 12);
      p.closePath();
    },
    { x: x - w * 0.6, y: top - 14, w: w * 1.2, h: h + 24 },
    mix(HEIGHTS.rope, HEIGHTS.plaster, 0.3),
    light,
    {
      line: 2.6,
      grain: 0.9,
      cell: 2.5,
      seed: 21,
      pattern: (p) => {
        // Folds from the neck, a patch with its stitches.
        for (const k of [-0.7, -0.25, 0.3, 0.72]) {
          p.beginPath();
          p.moveTo(x + k * 12, top + 14);
          p.quadraticCurveTo(x + k * 40, top + 40, x + k * 44, top + 74);
          ink(p, 1.8, 0.4);
        }
      },
    },
  );
  c.beginPath();
  c.ellipse(x, top + 12, 15, 5, 0, 0, Math.PI * 2);
  c.fillStyle = css(lit(HEIGHTS.ropeDeep, 0, light));
  c.fill();
  ink(c, 2, 0.8);
}

function crate(c: Ctx, light: HeightsLight) {
  const { x, y, w, h } = CRATE;
  const lidDeep = 44,
    slant = 26;
  duskShade(c, (s) => {
    s.beginPath();
    s.ellipse(x - light.side * 60, y + h + 2, w * 0.72, 22, 0, 0, Math.PI * 2);
    s.fill();
  });
  // The lid's top, seen from above, then the front of boards.
  form(
    c,
    (p) =>
      trace(p, [
        [x - w / 2, y],
        [x - w / 2 + slant, y - lidDeep],
        [x + w / 2 + slant * 0.2, y - lidDeep],
        [x + w / 2, y],
      ]),
    { x: x - w / 2, y: y - lidDeep, w: w + slant, h: lidDeep },
    HEIGHTS.woodLit,
    light,
    { line: 2.4, round: 0.4, grain: 0.8, seed: 31, wood: 0 },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.rect(x - w / 2, y, w, h);
    },
    { x: x - w / 2, y, w, h },
    HEIGHTS.wood,
    light,
    {
      line: 2.8,
      round: 0.8,
      grain: 0.9,
      seed: 33,
      wood: 0,
      pattern: (p) => {
        for (let k = 1; k < 4; k++) {
          p.beginPath();
          p.moveTo(x - w / 2, y + (h * k) / 4);
          p.lineTo(x + w / 2, y + (h * k) / 4);
          ink(p, 2, 0.6);
        }
      },
    },
  );
  const board = (pts: [number, number][], seed: number, upright = false) =>
    form(c, (p) => trace(p, pts), boxOf(pts), HEIGHTS.woodLit, light, {
      line: 2.2,
      round: 0.4,
      grain: 0.8,
      seed,
      wood: upright ? "upright" : 0,
    });
  const e = 26;
  board(
    [
      [x - w / 2, y],
      [x + w / 2, y],
      [x + w / 2, y + e],
      [x - w / 2, y + e],
    ],
    41,
  );
  board(
    [
      [x - w / 2, y + h - e],
      [x + w / 2, y + h - e],
      [x + w / 2, y + h],
      [x - w / 2, y + h],
    ],
    42,
  );
  for (const s of [-1, 1]) {
    const a = x + (s * w) / 2,
      b = a - s * e;
    board(
      [
        [Math.min(a, b), y],
        [Math.max(a, b), y],
        [Math.max(a, b), y + h],
        [Math.min(a, b), y + h],
      ],
      43 + s,
      true,
    );
    for (const ny of [y + e / 2, y + h - e / 2]) {
      c.beginPath();
      c.arc((a + b) / 2, ny, 3, 0, Math.PI * 2);
      c.fillStyle = css(HEIGHTS.woodDeep);
      c.fill();
    }
  }
}
