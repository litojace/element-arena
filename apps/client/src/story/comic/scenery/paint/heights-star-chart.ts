/**
 * A star chart unrolled between its two rods (chapter 4, before the fifth
 * stage): the Observatory's own night blue and gold. The off-key Mystowl
 * reads it, so it is as see-through as its reader.
 */
import { css, fbm, ink, mix, pen, rng, texture, type Ctx } from "./brush";
import { form, solid } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";

export const CHART_BOX = { w: 380, h: 230 } as const;
const SHEET = { x: 34, y: 26, w: 312, h: 178 } as const;
/** Of its reader (cast/: an Echo's own). */
const SEE_THROUGH = 0.82;

/** Its figures: stars by place on the sheet, and which are joined. */
const FIGURES: readonly {
  stars: readonly (readonly [number, number, number])[];
  joined: readonly (readonly [number, number])[];
}[] = [
  {
    // A hopping figure with long ears.
    stars: [
      [0.13, 0.2, 5],
      [0.19, 0.42, 4],
      [0.25, 0.16, 5],
      [0.27, 0.5, 6],
      [0.17, 0.72, 4],
      [0.36, 0.7, 5],
    ],
    joined: [
      [0, 1],
      [2, 1],
      [1, 3],
      [3, 4],
      [3, 5],
    ],
  },
  {
    // One star, falling, with its way marked: the one it foresees.
    stars: [
      [0.86, 0.16, 4],
      [0.75, 0.32, 4],
      [0.62, 0.52, 13],
    ],
    joined: [
      [0, 1],
      [1, 2],
    ],
  },
];

export function starChart(c: Ctx, light: HeightsLight) {
  const own = c.canvas.ownerDocument.createElement("canvas");
  own.width = c.canvas.width;
  own.height = c.canvas.height;
  const g = own.getContext("2d");
  if (!g) throw new Error("heights-star-chart: no 2D context");
  g.setTransform(c.getTransform());
  opaqueChart(g, light);
  c.save();
  c.globalAlpha = SEE_THROUGH;
  c.drawImage(own, 0, 0, CHART_BOX.w, CHART_BOX.h);
  c.restore();
}

function opaqueChart(c: Ctx, light: HeightsLight) {
  const { x, y, w, h } = SHEET;
  // It hangs a little between its rods.
  const sheet = (p: Ctx, inset = 0) => {
    p.beginPath();
    p.moveTo(x + inset, y + inset);
    p.quadraticCurveTo(x + w / 2, y + 12 + inset, x + w - inset, y + inset);
    p.lineTo(x + w - inset, y + h - inset);
    p.quadraticCurveTo(x + w / 2, y + h + 12 - inset, x + inset, y + h - inset);
    p.closePath();
  };
  form(
    c,
    sheet,
    { x, y, w, h: h + 14 },
    mix(HEIGHTS.plumDeep, HEIGHTS.rockDeep, 0.45),
    light,
    { grain: 0.5, line: 2.4, round: 0.55, seed: 91 },
  );
  c.save();
  sheet(c);
  c.clip();
  // Worn where it has been rolled.
  texture(c, x, y, w, h + 12, 2, (px, py) => {
    const n = fbm(px / 40, py / 60, 93, 3);
    return [...HEIGHTS.crystal, Math.max(0, n - 0.5) * 90];
  });
  const r = rng(95);
  for (let i = 0; i < 60; i++) {
    c.beginPath();
    c.arc(x + r() * w, y + r() * h, 0.8 + r() * 1.1, 0, Math.PI * 2);
    c.fillStyle = css(HEIGHTS.cream, 0.35 + r() * 0.35);
    c.fill();
  }
  c.restore();
  // Its gold border, and the sky's rings.
  sheet(c, 10);
  c.lineWidth = pen(2.6);
  c.strokeStyle = css(HEIGHTS.gold, 0.95);
  c.stroke();
  for (const k of [54, 92]) {
    c.beginPath();
    c.ellipse(
      x + w * 0.62,
      y + h * 0.52,
      k * 1.25,
      k * 0.72,
      -0.12,
      0,
      Math.PI * 2,
    );
    c.lineWidth = pen(1.5);
    c.strokeStyle = css(HEIGHTS.gold, 0.45);
    c.stroke();
  }
  for (const { stars, joined } of FIGURES) {
    const at = ([u, v]: readonly [number, number, number]) =>
      [x + u * w, y + v * h + 5] as const;
    for (const [a, b] of joined) {
      c.beginPath();
      c.moveTo(...at(stars[a]));
      c.lineTo(...at(stars[b]));
      c.lineWidth = pen(2);
      c.strokeStyle = css(HEIGHTS.goldLit, 0.8);
      c.stroke();
    }
    for (const s of stars) goldStar(c, ...at(s), s[2]);
  }
  for (const rodX of [x, x + w]) rod(c, rodX, light);
}

function goldStar(c: Ctx, x: number, y: number, r: number) {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2,
      d = i % 2 ? r * 0.42 : r * 1.35;
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.closePath();
  c.fillStyle = css(HEIGHTS.goldLit);
  c.fill();
  ink(c, 1.3, 0.6);
}

function rod(c: Ctx, x: number, light: HeightsLight) {
  const top = SHEET.y - 8,
    foot = SHEET.y + SHEET.h + 10;
  solid(
    c,
    [
      [x - 9, top],
      [x + 9, top],
      [x + 9, foot],
      [x - 9, foot],
    ],
    HEIGHTS.wood,
    light,
    { line: 2.2, wood: "upright", grain: 0.8, seed: Math.round(x) },
  );
  for (const y of [top - 5, foot + 5])
    form(
      c,
      (p) => {
        p.beginPath();
        p.arc(x, y, 10, 0, Math.PI * 2);
      },
      { x: x - 10, y: y - 10, w: 20, h: 20 },
      HEIGHTS.gold,
      light,
      { line: 2, grain: 0.1 },
    );
}
