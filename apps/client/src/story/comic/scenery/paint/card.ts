/**
 * The get-well card the children of Pillarfoot made (chapter 1): Cragmuff
 * in crayon on a folded sheet, his broken pillar for a crown, a bandage on one
 * horn, the horns too small.
 * No words on it. A thing someone holds out, stood against a snapped
 * column (`acorn-card-propped`), and later pinned on a wall.
 */
import {
  castShade,
  css,
  fbm,
  grain,
  pen,
  rng,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { LATE_WASH, washThing } from "./light-wash";
import type { ScenerySet } from "./scene-picture";
import { column } from "./stonework";

const CARD = { w: 640, h: 520 } as const;

/** Crayon wax: laid down unevenly, the paper's tooth showing through. */
function wax(c: Ctx, col: RGB, a = 0.92) {
  const { w, h } = CARD;
  grain(c, { x: 0, y: 0, w, h }, 1.4, (x, y) => {
    const tooth = fbm(x / 3.2, y / 3.2, 5, 2);
    const strokes = Math.sin(
      (x * 0.8 + y) / 4.6 + fbm(x / 60, y / 60, 6, 2) * 6,
    );
    return [
      ...col,
      255 * a * (tooth > 0.36 ? 1 : 0.45) * (0.82 + strokes * 0.18),
    ];
  });
}

/** A crayon line along a path, pressed hard. */
function line(c: Ctx, col: RGB, w: number, a = 0.95) {
  c.lineWidth = pen(w);
  c.strokeStyle = css(col, a);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke();
}

const BROWN: RGB = [120, 84, 60],
  WOOL: RGB = [206, 170, 126],
  FACE: RGB = [158, 116, 88],
  STONE: RGB = [186, 178, 164],
  AMBER: RGB = [240, 160, 40],
  PINK: RGB = [232, 128, 140],
  GREEN: RGB = [112, 164, 84],
  SUN: RGB = [250, 196, 60];

function card(c: Ctx) {
  const { w, h } = CARD;
  const sheet: [number, number][] = [
    [34, 30],
    [w - 40, 22],
    [w - 28, h - 44],
    [26, h - 34],
  ];
  castShade(c, (g) => {
    trace(
      g,
      sheet.map(([x, y]): [number, number] => [x + 8, y + 12]),
    );
    g.fill();
  });
  trace(c, sheet);
  grain(c, { x: 0, y: 0, w, h }, 1.4, (x, y) => {
    const n = (fbm(x / 70, y / 60, 8, 3) - 0.5) * 16;
    return [252 + n * 0.4, 246 + n, 230 + n, 255];
  });
  // The fold down its middle.
  c.beginPath();
  c.moveTo(w * 0.5, 27);
  c.quadraticCurveTo(w * 0.507, h * 0.5, w * 0.5, h - 39);
  c.lineWidth = pen(4);
  c.strokeStyle = css([176, 156, 128], 0.5);
  c.stroke();
  sun(c, 112, 104);
  meadow(c);
  ram(c, w * 0.52, h * 0.56);
  flower(c, 104, h - 128, PINK);
  flower(c, w - 104, h - 140, SUN);
  heart(c, w - 122, 110, 34);
  trace(c, sheet);
  c.lineWidth = pen(3.4);
  c.strokeStyle = css([72, 48, 34], 0.85);
  c.lineJoin = "round";
  c.stroke();
}

function sun(c: Ctx, x: number, y: number) {
  c.beginPath();
  c.arc(x, y, 34, 0, Math.PI * 2);
  c.save();
  wax(c, SUN);
  c.restore();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.2;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * 44, y + Math.sin(a) * 44);
    c.lineTo(x + Math.cos(a) * 66, y + Math.sin(a) * 62);
    line(c, SUN, 9);
  }
}

/** Grass in one long scribble. */
function meadow(c: Ctx) {
  const r = rng(12);
  const { w, h } = CARD;
  c.beginPath();
  c.moveTo(56, h - 66);
  for (let x = 56; x < w - 60; x += 15)
    (c.lineTo(x + 8, h - 66 - (x % 2 ? 6 : 26) - r() * 12),
      c.lineTo(x + 15, h - 64));
  line(c, GREEN, 8);
}

function flower(c: Ctx, x: number, y: number, col: RGB) {
  c.beginPath();
  c.moveTo(x, y + 14);
  c.quadraticCurveTo(x + 8, y + 40, x + 2, y + 66);
  line(c, GREEN, 8);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - 0.3;
    c.beginPath();
    c.arc(x + Math.cos(a) * 17, y + Math.sin(a) * 17, 12, 0, Math.PI * 2);
    wax(c, col);
  }
  c.beginPath();
  c.arc(x, y, 9, 0, Math.PI * 2);
  wax(c, AMBER);
}

function heart(c: Ctx, x: number, y: number, s: number) {
  c.beginPath();
  c.moveTo(x, y + s);
  c.bezierCurveTo(
    x - s * 1.7,
    y - s * 0.1,
    x - s * 0.8,
    y - s * 1.2,
    x,
    y - s * 0.4,
  );
  c.bezierCurveTo(x + s * 0.8, y - s * 1.2, x + s * 1.7, y - s * 0.1, x, y + s);
  c.closePath();
  wax(c, [214, 74, 74]);
}

/** The pillar on his head, the way a child draws a crown: a band and five points. */
function crown(c: Ctx, x: number, foot: number) {
  const band = foot - 28,
    outline = () => {
      c.beginPath();
      c.moveTo(x - 40, foot);
      [-46, -36, -25, -13, -2, 11, 21, 33, 45].forEach((d, i) => {
        const height = i % 2 ? 18 : i === 4 ? 62 : 48;
        c.lineTo(x + d, band - height);
      });
      c.lineTo(x + 41, foot + 2);
      c.closePath();
    };
  outline();
  wax(c, STONE);
  outline();
  line(c, BROWN, 7);
  // Moss along the band, in one scribble.
  c.beginPath();
  c.moveTo(x - 32, band + 14);
  for (let i = 0; i < 7; i++) c.lineTo(x - 26 + i * 9, band + (i % 2 ? 18 : 6));
  line(c, GREEN, 8);
}

/** Cragmuff, as someone six years old sees it. */
function ram(c: Ctx, x: number, y: number) {
  // Four legs like table legs.
  for (const d of [-104, -52, 46, 98]) {
    c.beginPath();
    c.moveTo(x + d, y + 70);
    c.lineTo(x + d + (d < 0 ? -4 : 5), y + 140);
    line(c, BROWN, 24);
  }
  // The wool: one big cloud, scribbled in, its edge a row of loops.
  const puff = () => {
    c.beginPath();
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      const k = 1 + Math.abs(Math.sin(a * 6)) * 0.12;
      c.lineTo(x + Math.cos(a) * 158 * k, y + Math.sin(a) * 98 * k);
    }
    c.closePath();
  };
  puff();
  wax(c, WOOL);
  puff();
  line(c, BROWN, 7);
  // The face, round, cross and pink-cheeked.
  const fy = y - 26;
  const face = () => {
    c.beginPath();
    c.ellipse(x, fy, 74, 66, 0, 0, Math.PI * 2);
  };
  face();
  wax(c, FACE);
  face();
  line(c, BROWN, 7);
  for (const d of [-1, 1]) {
    // Its horns: two small curls, much too small.
    c.beginPath();
    for (let k = 0; k <= 26; k++) {
      const a = (k / 26) * Math.PI * 2.7;
      const r = 25 - k * 0.72;
      c.lineTo(x + d * (74 + Math.sin(a) * r), fy - 58 - Math.cos(a) * r);
    }
    line(c, AMBER, 13);
    // Eyes, brows, cheeks.
    c.beginPath();
    c.arc(x + d * 27, fy - 6, 8, 0, Math.PI * 2);
    c.fillStyle = css([54, 36, 30]);
    c.fill();
    c.beginPath();
    c.moveTo(x + d * 46, fy - 34);
    c.lineTo(x + d * 16, fy - 23);
    line(c, [54, 36, 30], 8);
    c.beginPath();
    c.arc(x + d * 48, fy + 18, 12, 0, Math.PI * 2);
    wax(c, PINK, 0.8);
  }
  // A mouth that is trying not to smile.
  c.beginPath();
  c.moveTo(x - 20, fy + 30);
  c.quadraticCurveTo(x, fy + 22, x + 20, fy + 32);
  line(c, [54, 36, 30], 7);
  crown(c, x, fy - 58);
  // The bandage on its horn: two strips across.
  const bx = x + 78,
    by = fy - 74;
  for (const a of [0.7, -0.75]) {
    c.save();
    c.translate(bx, by);
    c.rotate(a);
    c.beginPath();
    c.roundRect(-38, -11, 76, 22, 10);
    c.fillStyle = css([255, 252, 244]);
    c.fill();
    line(c, [150, 110, 96], 4);
    c.beginPath();
    c.roundRect(-10, -10, 20, 20, 3);
    c.fillStyle = css([244, 206, 190]);
    c.fill();
    c.restore();
  }
}

const PROPPED = { w: 1300, h: 640 } as const;

/** The card on the ground, leaning on a snapped column, its foot in the dust. */
function propped(c: Ctx) {
  const foot = PROPPED.h - 60;
  column(c, {
    x: 560,
    y: foot - 34,
    h: 500,
    r: 150,
    seed: 23,
    broken: true,
  });
  // It is evening where the card stands (arena-late).
  washThing(c, LATE_WASH, 0.75);
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(400, foot + 4, 330, 22, 0, 0, Math.PI * 2);
      g.fill();
    },
    10,
  );
  c.save();
  // Leaning back, it is a little lower than it is tall.
  c.translate(52, foot - (CARD.h - 44) * 0.92);
  c.rotate(-0.035);
  c.scale(1, 0.92);
  card(c);
  c.restore();
}

export const CARD_SET = {
  id: "card",
  pictures: {
    "acorn-card": { ...CARD, paint: card },
    "acorn-card-propped": { ...PROPPED, paint: propped },
  },
} satisfies ScenerySet;
