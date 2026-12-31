/**
 * `gardens-note` (the gardener, after T2): the old gardener's note, opened
 * again to be read in Duskveil's hands. Two folds across it, a corner that
 * curls, lines of a hand nobody can read at this size, and the sprout drawn
 * beside them. No words: a picture has none. Lit as whoever holds it is, not
 * by the moon.
 */
import { bloom, css, mix, pen, rng, type Ctx } from "./brush";
import { GARDEN } from "./gardens-palette";

export const NOTE = { w: 320, h: 380 } as const;

/** The sheet's corners, a little askew; its lower right one curls up. */
const LEFT = 24,
  RIGHT = 296,
  TOP = 20,
  BOTTOM = 356,
  CURL = 58;
/** Where it was folded in three. */
const FOLDS = [132, 246];

/** Its pen, thick here: the note is drawn at a quarter of this size. */
const LINE = 8;
const INK = mix(GARDEN.timber, [20, 14, 44], 0.7);

function outline(c: Ctx) {
  c.beginPath();
  c.moveTo(LEFT + 5, TOP + 6);
  c.lineTo(RIGHT - 6, TOP);
  // The folds spring in and out along its sides.
  c.lineTo(RIGHT, FOLDS[0]);
  c.lineTo(RIGHT - 7, FOLDS[1]);
  c.lineTo(RIGHT, BOTTOM - CURL);
  c.quadraticCurveTo(RIGHT - 22, BOTTOM - 18, RIGHT - CURL, BOTTOM);
  c.lineTo(LEFT + 3, BOTTOM - 4);
  c.lineTo(LEFT - 4, FOLDS[1]);
  c.lineTo(LEFT + 4, FOLDS[0]);
  c.closePath();
}

/** One written line: words of up and down strokes, a gap after each. */
function written(c: Ctx, x0: number, x1: number, y: number, r: () => number) {
  c.beginPath();
  for (let x = x0; x < x1 - 12; x += 13) {
    const end = Math.min(x1, x + 34 + r() * 40);
    c.moveTo(x, y);
    for (; x < end; x += 9)
      c.quadraticCurveTo(x + 3, y - 9 - r() * 8, x + 9, y + (r() - 0.5) * 5);
  }
  c.stroke();
}

function sprout(c: Ctx, x: number, y: number) {
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x - 5, y - 28, x + 2, y - 50);
  c.stroke();
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + 2, y - 48);
    c.quadraticCurveTo(x + side * 14, y - 84, x + side * 46, y - 72);
    c.quadraticCurveTo(x + side * 34, y - 42, x + 2, y - 48);
    c.fillStyle = css(GARDEN.hedge, 0.75);
    c.fill();
    c.stroke();
  }
}

export function note(c: Ctx) {
  outline(c);
  const paper = c.createLinearGradient(LEFT, TOP, RIGHT, BOTTOM);
  paper.addColorStop(0, css(GARDEN.paper));
  paper.addColorStop(1, css(mix(GARDEN.paper, GARDEN.paperShade, 0.55)));
  c.fillStyle = paper;
  c.fill();
  c.save();
  c.clip();
  // Each third of it leans its own way: dark under a fold, light over it.
  for (const y of FOLDS) {
    const lean = c.createLinearGradient(0, y - 34, 0, y + 34);
    lean.addColorStop(0, css(GARDEN.paperShade, 0));
    lean.addColorStop(0.5, css(GARDEN.paperShade, 0.85));
    lean.addColorStop(0.5, css([255, 250, 238], 0.8));
    lean.addColorStop(1, css([255, 250, 238], 0));
    c.fillStyle = lean;
    c.fillRect(0, y - 34, NOTE.w, 68);
  }
  bloom(c, 250, 70, 46, 30, GARDEN.paperShade, 0.35);
  c.restore();
  const r = rng(31);
  c.lineCap = c.lineJoin = "round";
  c.strokeStyle = css(INK, 0.9);
  c.lineWidth = pen(LINE);
  for (const [x1, y] of [
    [262, 66],
    [236, 104],
    [268, 172],
    [164, 212],
    [150, 288],
  ])
    written(c, 52, x1, y, r);
  sprout(c, 222, 318);
  // The corner that curls: its back, in its own shade.
  c.beginPath();
  c.moveTo(RIGHT, BOTTOM - CURL);
  c.quadraticCurveTo(RIGHT - 22, BOTTOM - 18, RIGHT - CURL, BOTTOM);
  c.quadraticCurveTo(RIGHT - 44, BOTTOM - 30, RIGHT, BOTTOM - CURL);
  c.fillStyle = css(mix(GARDEN.paperShade, GARDEN.timber, 0.25));
  c.fill();
  outline(c);
  c.strokeStyle = css(INK);
  c.lineWidth = pen(LINE);
  c.stroke();
}
