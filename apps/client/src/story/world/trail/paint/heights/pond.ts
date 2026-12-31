/**
 * The pond Lotus dreamt (chapter 4, "Wide Awake"), painted for the trail's
 * higher camera and small size: a bank of bare earth, the water a little
 * lower than the turf, rings still going out from the middle, three pads.
 * Calm: its lightest line is thinner and dimmer than a stop's.
 */
import {
  css,
  ink,
  mix,
  pen,
  rng,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import {
  DUSK,
  HEIGHTS,
  lit,
} from "../../../../comic/scenery/paint/heights-light";
import type { Stand } from "../stand";
import { HEIGHTS_SHAPES } from "./shapes";

const EARTH = mix(HEIGHTS.wood, HEIGHTS.turfDeep, 0.45);
const WATER = {
  lit: mix(HEIGHTS.cloth.sky, HEIGHTS.marbleShade, 0.4),
  body: mix(HEIGHTS.cloth.sky, HEIGHTS.plum, 0.6),
  deep: mix(HEIGHTS.plumDeep, HEIGHTS.rockDeep, 0.3),
};
/** The pads: where on the pond (-1..1 each way), how wide, their notch. */
const PADS = [
  [-0.55, 0.3, 0.19, 0.4],
  [0.52, -0.3, 0.16, 2.5],
  [0.3, 0.46, 0.13, 3.6],
] as const;

export function pond(c: Ctx, s: Stand) {
  const shape = HEIGHTS_SHAPES.pond;
  const rx = (shape.w / 2) * s.k,
    ry = (shape.h / 2) * s.k;
  const x = s.x,
    y = s.y - ry;
  const oval = (r: number, down = 0) => {
    c.beginPath();
    c.ellipse(x, y + down * ry, rx * r, ry * r, 0, 0, Math.PI * 2);
  };
  const fill = (col: RGB, a = 1) => {
    c.fillStyle = css(col, a);
    c.fill();
  };
  // The bank: bare earth, worn unevenly into the turf round it.
  const r = rng(s.seed + 11);
  const worn = Array.from({ length: 4 }, (_, i) => ({
    waves: i + 2,
    turn: r() * Math.PI * 2,
    deep: 0.035 / (1 + i * 0.4),
  }));
  const bank = (from: number, to: number, inset: number) => {
    c.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = from + ((to - from) * i) / 48;
      const out = worn.reduce(
        (sum, w) => sum + Math.sin(a * w.waves + w.turn) * w.deep,
        1 - inset,
      );
      c.lineTo(x + Math.cos(a) * rx * out, y + Math.sin(a) * ry * out);
    }
  };
  bank(0, Math.PI * 2, 0.04);
  c.closePath();
  fill(lit(EARTH, -0.3, DUSK));
  ink(c, 1.8, 0.45);
  // Its lip toward the low sun, top left, lit: brightest there, gone by both
  // ends.
  const edge = c.createRadialGradient(
    x - rx * 0.62,
    y - ry * 0.7,
    0,
    x - rx * 0.62,
    y - ry * 0.7,
    rx * 0.72,
  );
  edge.addColorStop(0, css(HEIGHTS.goldLit, 0.95));
  edge.addColorStop(0.5, css(HEIGHTS.goldLit, 0.7));
  edge.addColorStop(1, css(HEIGHTS.goldLit, 0));
  bank(Math.PI * 0.9, Math.PI * 1.75, 0.075);
  c.lineCap = "round";
  c.lineWidth = pen(3.6) * s.k;
  c.strokeStyle = edge;
  c.stroke();
  // The water, lower than the turf: the bank's shade lies on its near-sun
  // side, the sky on the far one.
  c.save();
  oval(0.83, 0.05);
  c.clip();
  const water = c.createLinearGradient(x - rx, y - ry, x + rx * 0.7, y + ry);
  water.addColorStop(0, css(WATER.deep));
  water.addColorStop(0.42, css(WATER.body));
  water.addColorStop(1, css(WATER.lit));
  c.fillStyle = water;
  c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  for (const [r, a] of [
    [0.26, 0.6],
    [0.52, 0.42],
  ]) {
    oval(r, 0.05);
    c.lineWidth = pen(2.6) * s.k;
    c.strokeStyle = css(HEIGHTS.cream, a);
    c.stroke();
  }
  c.restore();
  oval(0.83, 0.05);
  ink(c, 1.8, 0.5);
  for (const [u, v, r, turn] of PADS) {
    const px = x + u * rx,
      py = y + v * ry;
    const pad = (down: number) => {
      c.beginPath();
      c.moveTo(px, py + down);
      c.ellipse(
        px,
        py + down,
        r * rx,
        r * rx * 0.44,
        0,
        turn,
        turn + Math.PI * 1.8,
      );
      c.closePath();
    };
    pad(1.6 * s.k);
    fill(WATER.deep, 0.7);
    pad(0);
    fill(lit(HEIGHTS.cloth.mint, 0.1, DUSK));
    ink(c, 1.6, 0.7);
  }
}
