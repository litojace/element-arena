/**
 * The camp's champions' board (chapter 1, the side stage "The Undefeated
 * Rump"): planks on two posts, three places marked by a gold, a silver and
 * a bronze shield, a drawing pinned beside each. First place is a drawing
 * of a rump. No words, no numerals. A thing a panel places.
 */
import {
  castShade,
  css,
  ink,
  mix,
  pen,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { timber } from "./camp-props";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const BOARD = { w: 620, h: 860 } as const;
const PAPER: RGB = [250, 242, 222];

function board(c: Ctx) {
  const { w, h } = BOARD;
  const foot = h - 34;
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(w * 0.58, foot, w * 0.4, 16, 0, 0, Math.PI * 2);
    g.fill();
  });
  for (const x of [78, w - 78])
    timber(
      c,
      [
        [x - 19, foot],
        [x - 17, 70],
        [x, 54],
        [x + 17, 70],
        [x + 19, foot],
      ],
      x,
      [0, 1],
    );
  for (let i = 0; i < 6; i++) {
    const y = 96 + i * 94,
      r = (i % 2 ? 1 : -1) * 4;
    timber(
      c,
      [
        [34 - r, y],
        [w - 34 + r, y + r],
        [w - 34 - r, y + 92 + r],
        [34 + r, y + 92],
      ],
      30 + i,
      [1, 0],
    );
  }
  // A little gable over it.
  timber(
    c,
    [
      [14, 104],
      [w / 2, 20],
      [w - 14, 104],
      [w - 24, 128],
      [w / 2, 50],
      [24, 128],
    ],
    44,
    [1, 0],
  );
  sheet(c, w * 0.6, 250, 270, 214, -0.03, rump);
  sheet(c, w * 0.6, 440, 214, 136, 0.04, scribbledFace);
  sheet(c, w * 0.6, 588, 200, 128, -0.05, scribbledHedgehog);
  shield(c, 128, 250, 50, VALE.amber);
  shield(c, 128, 440, 40, [206, 208, 216]);
  shield(c, 128, 588, 38, [204, 138, 92]);
}

/** A sheet of paper pinned at (x, y), with `draw` on it in chalk colours. */
function sheet(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  turn: number,
  draw: (c: Ctx, k: number) => void,
) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  castShade(c, (g) => {
    g.beginPath();
    g.rect(-w / 2 + 7, -h / 2 + 9, w, h);
    g.fill();
  });
  c.beginPath();
  c.rect(-w / 2, -h / 2, w, h);
  c.fillStyle = css(PAPER);
  c.fill();
  ink(c, 2.4, 0.85);
  draw(c, h / 214);
  for (const d of [-1, 1]) {
    c.beginPath();
    c.arc(d * (w / 2 - 15), -h / 2 + 14, 6, 0, Math.PI * 2);
    c.fillStyle = css([186, 72, 62]);
    c.fill();
    ink(c, 1.6, 0.85);
  }
  c.restore();
}

function crayon(c: Ctx, col: RGB, w: number) {
  c.lineWidth = pen(w);
  c.strokeStyle = css(col);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke();
}

/** Wombolder from behind: two round halves, a stub of a tail, two feet. */
function rump(c: Ctx, k: number) {
  const fur: RGB = [168, 122, 84],
    line: RGB = [84, 56, 40];
  c.save();
  c.scale(k, k);
  for (const d of [-1, 1]) {
    c.beginPath();
    c.ellipse(d * 38, 74, 25, 15, 0, 0, Math.PI * 2);
    c.fillStyle = css(tone(fur, -0.24));
    c.fill();
    crayon(c, line, 6);
  }
  c.beginPath();
  c.moveTo(-64, -34);
  c.bezierCurveTo(-128, -10, -112, 74, -40, 74);
  c.bezierCurveTo(-18, 74, -4, 66, 0, 52);
  c.bezierCurveTo(4, 66, 18, 74, 40, 74);
  c.bezierCurveTo(112, 74, 128, -10, 64, -34);
  c.bezierCurveTo(40, -66, -40, -66, -64, -34);
  c.closePath();
  c.fillStyle = css(fur);
  c.fill();
  crayon(c, line, 7);
  c.beginPath();
  c.moveTo(0, 52);
  c.quadraticCurveTo(5, 24, 0, 2);
  crayon(c, line, 6);
  c.beginPath();
  c.ellipse(0, -10, 20, 15, 0, 0, Math.PI * 2);
  c.fillStyle = css(tone(fur, 0.3));
  c.fill();
  crayon(c, line, 6);
  // How it shines.
  for (const [x, y, s] of [
    [-104, -62, 15],
    [106, -52, 12],
    [98, 54, 10],
  ] as const) {
    c.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      c.moveTo(x + Math.cos(a) * s * 0.4, y + Math.sin(a) * s * 0.4);
      c.lineTo(x + Math.cos(a) * s * 1.3, y + Math.sin(a) * s * 1.3);
    }
    crayon(c, [226, 164, 48], 6);
  }
  c.restore();
}

/** Second place: a turtle someone drew in a hurry. */
function scribbledFace(c: Ctx, k: number) {
  const green: RGB = [104, 148, 92];
  c.save();
  c.scale(k, k);
  c.beginPath();
  c.arc(-18, 22, 58, Math.PI, 0);
  c.closePath();
  c.fillStyle = css(mix(green, PAPER, 0.35));
  c.fill();
  crayon(c, green, 8);
  c.beginPath();
  c.arc(62, 4, 25, 0, Math.PI * 2);
  c.fillStyle = css(mix(green, PAPER, 0.55));
  c.fill();
  crayon(c, green, 8);
  c.beginPath();
  c.arc(68, -2, 4, 0, Math.PI * 2);
  c.moveTo(60, 14);
  c.quadraticCurveTo(68, 20, 78, 13);
  crayon(c, [70, 50, 40], 6);
  c.beginPath();
  for (const x of [-56, -20, 16]) {
    c.moveTo(x, 26);
    c.lineTo(x - 3, 50);
  }
  crayon(c, green, 14);
  c.restore();
}

/** Third: a hedgehog, mostly lines. */
function scribbledHedgehog(c: Ctx, k: number) {
  const brown: RGB = [138, 98, 70];
  const r = rng(5);
  c.save();
  c.scale(k, k);
  c.beginPath();
  for (let i = 0; i <= 15; i++) {
    const a = Math.PI + (i / 15) * Math.PI;
    c.moveTo(-10 + Math.cos(a) * 40, 34 + Math.sin(a) * 36);
    c.lineTo(
      -10 + Math.cos(a) * (72 + r() * 10),
      34 + Math.sin(a) * (66 + r() * 10),
    );
  }
  crayon(c, brown, 7);
  c.beginPath();
  c.arc(-10, 34, 40, Math.PI, 0);
  c.lineTo(66, 34);
  c.lineTo(-50, 34);
  c.closePath();
  c.fillStyle = css(mix(brown, PAPER, 0.5));
  c.fill();
  crayon(c, brown, 7);
  c.beginPath();
  c.arc(34, 18, 4, 0, Math.PI * 2);
  c.arc(68, 32, 6, 0, Math.PI * 2);
  crayon(c, [70, 50, 40], 6);
  c.restore();
}

/** A place's shield, in its metal. */
function shield(c: Ctx, x: number, y: number, s: number, col: RGB) {
  const shape = () => {
    c.beginPath();
    c.moveTo(x - s, y - s);
    c.quadraticCurveTo(x, y - s * 1.3, x + s, y - s);
    c.bezierCurveTo(
      x + s * 1.05,
      y + s * 0.3,
      x + s * 0.5,
      y + s,
      x,
      y + s * 1.3,
    );
    c.bezierCurveTo(
      x - s * 0.5,
      y + s,
      x - s * 1.05,
      y + s * 0.3,
      x - s,
      y - s,
    );
    c.closePath();
  };
  shape();
  const g = c.createLinearGradient(x - s, y - s, x + s, y + s);
  g.addColorStop(0, css(tone(col, 0.35)));
  g.addColorStop(0.5, css(col));
  g.addColorStop(1, css(tone(col, -0.3)));
  c.fillStyle = g;
  c.fill();
  ink(c, 3, 0.9);
  // A star beaten into it.
  trace(
    c,
    Array.from({ length: 10 }, (_, i): [number, number] => {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = s * (i % 2 ? 0.26 : 0.58);
      return [x + Math.cos(a) * r, y - s * 0.05 + Math.sin(a) * r];
    }),
  );
  c.fillStyle = css(tone(col, 0.55));
  c.fill();
  ink(c, 1.8, 0.7);
}

export const BOARD_SET = {
  id: "board",
  pictures: { "camp-board": { ...BOARD, scale: DEN_SCALE, paint: board } },
} satisfies ScenerySet;
