/** On the shore: lamp posts, the snowman, pines and drifts, painted flat in cm
 *  about their foot. Light from the upper left. */
import { fbm } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Picture } from "../../../engine/paint";
import {
  EDGE,
  INK,
  SEAM,
  grain,
  shade,
  type Area,
  type Pen,
} from "../../ep2/kitchen/materials";
import { painted } from "../../ep2/kitchen/surfaces";
import { LAMP } from "./map";
import { snowyPine } from "./pine";
import { heapAt, snowOn } from "./snow";

/** A drawing with room `area` about its foot at (0, 0). */
export function drawnAt(
  area: Area,
  dense: number,
  paint: (c: Pen) => void,
): Picture {
  const canvas = painted(area.w, area.h, dense, (c) => {
    c.translate(-area.x, -area.y);
    c.lineJoin = c.lineCap = "round";
    paint(c);
  });
  return { canvas, ...area };
}
export const across = (
  c: Pen,
  [x0, x1]: readonly [number, number],
  stops: readonly (readonly [number, string])[],
) => {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
};
export const inked = (c: Pen, path: Path2D, wide: number = EDGE) => {
  c.strokeStyle = INK;
  c.lineWidth = wide;
  c.stroke(path);
};
const shape = (d: string) => new Path2D(d);

const IRON = [
  [0, "#6f7890"],
  [0.3, "#4a5268"],
  [1, "#20253a"],
] as const;
const LIGHT_UP = LAMP.light * 100,
  TOP = LAMP.tall * 100;
const LANTERN = shape(
  `M-11 ${-LIGHT_UP + 15}L-15 ${-LIGHT_UP - 13}L15 ${-LIGHT_UP - 13}L11 ${-LIGHT_UP + 15}Z`,
);
const LAMP_AREA: Area = { x: -46, y: -TOP - 14, w: 92, h: TOP + 26 };
function paintPost(c: Pen) {
  const pole = shape(`M-4 -6L-3 ${-LIGHT_UP + 22}L3 ${-LIGHT_UP + 22}L4 -6Z`);
  c.fillStyle = across(c, [-4, 4], IRON);
  c.fill(pole);
  inked(c, pole);
  // The foot, its rings, and the arms a ladder leans on.
  for (const [y, half, tall] of [
    [-12, 9, 12],
    [-26, 6.5, 9],
    [-LIGHT_UP + 46, 5.5, 5],
    [-LIGHT_UP + 22, 9, 6],
  ] as const) {
    const ring = new Path2D();
    ring.roundRect(-half, y - tall, half * 2, tall, 2);
    c.fillStyle = across(c, [-half, half], IRON);
    c.fill(ring);
    inked(c, ring, SEAM);
  }
  const bar = shape(`M-17 ${-LIGHT_UP + 36}H17`);
  c.strokeStyle = INK;
  c.lineWidth = 5;
  c.stroke(bar);
  c.strokeStyle = "#5a6480";
  c.lineWidth = 3.2;
  c.stroke(bar);
  snowOn(c, [-16, -6], -LIGHT_UP + 34.5, 3);
  snowOn(c, [6, 16], -LIGHT_UP + 34.5, 3);
  heapAt(c, 0, 2, 34, 11);
  // The glass unlit, then its frame over it.
  c.fillStyle = "#8f9fbe";
  c.fill(LANTERN);
}
function paintFrame(c: Pen) {
  inked(c, LANTERN, 5);
  c.strokeStyle = "#3c445c";
  c.lineWidth = 3.3;
  c.stroke(LANTERN);
  for (const k of [-0.32, 0.32]) {
    const rib = shape(
      `M${k * 22} ${-LIGHT_UP + 15}L${k * 30} ${-LIGHT_UP - 13}`,
    );
    c.strokeStyle = "#39415a";
    c.lineWidth = 1.7;
    c.stroke(rib);
  }
  const roof = shape(
    `M-19 ${-LIGHT_UP - 12}L-7 ${-TOP + 9}H7L19 ${-LIGHT_UP - 12}Z`,
  );
  c.fillStyle = across(c, [-19, 19], IRON);
  c.fill(roof);
  inked(c, roof);
  snowOn(c, [-15, 15], -LIGHT_UP - 17, 13, { hangs: 5, sag: 3 });
  c.fillStyle = "#343b52";
  c.beginPath();
  c.arc(0, -TOP + 0.5, 3.4, 0, 7);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = SEAM;
  c.stroke();
}
export interface LampArt {
  body: Picture;
  light: Picture;
}
export const paintLamp = (): LampArt => ({
  body: drawnAt(LAMP_AREA, 6, (c) => {
    paintPost(c);
    paintFrame(c);
  }),
  light: drawnAt(LAMP_AREA, 6, (c) => {
    const g = c.createRadialGradient(0, -LIGHT_UP + 4, 1, 0, -LIGHT_UP, 20);
    g.addColorStop(0, "#fffbe2");
    g.addColorStop(0.4, "#ffdf8e");
    g.addColorStop(1, "#f49a3a");
    c.fillStyle = g;
    c.fill(LANTERN);
    // A small upright flame in it.
    c.fillStyle = "#fffdf0";
    c.beginPath();
    c.ellipse(0, -LIGHT_UP + 3, 3.2, 7.5, 0, 0, 7);
    c.fill();
    paintFrame(c);
  }),
});

/** Rolled snow: a ball lit from the upper left, flat where it is pressed. */
function ball(
  c: Pen,
  x: number,
  y: number,
  rx: number,
  ry: number,
  seed: number,
) {
  const body = new Path2D();
  body.ellipse(x, y, rx, ry, 0, 0, 7);
  c.save();
  c.clip(body);
  const g = c.createRadialGradient(
    ...([x - rx * 0.42, y - ry * 0.5, rx * 0.1] as const),
    ...([x - rx * 0.1, y - ry * 0.05, rx * 1.2] as const),
  );
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.45, "#edf3fc");
  g.addColorStop(0.8, "#b7cbe8");
  g.addColorStop(1, "#8ba5cf");
  c.fillStyle = g;
  c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  grain(
    c,
    { x: x - rx, y: y - ry, w: rx * 2, h: ry * 2 },
    0.13,
    (px, py) => fbm(px / 7, py / 5, seed, 4),
    0.6,
  );
  c.restore();
  inked(c, body, EDGE * 0.8);
}
const SNOWMAN_AREA: Area = { x: -70, y: -172, w: 140, h: 184 };
const twig = (c: Pen, d: string, wide: number) => {
  const line = shape(d);
  c.strokeStyle = INK;
  c.lineWidth = wide + 1.3;
  c.stroke(line);
  c.strokeStyle = "#7a5238";
  c.lineWidth = wide;
  c.stroke(line);
};
const coal = (c: Pen, x: number, y: number, r: number) => {
  c.fillStyle = "#23202e";
  c.beginPath();
  c.ellipse(x, y, r, r * 0.92, 0.3, 0, 7);
  c.fill();
  c.fillStyle = "rgba(210,220,255,.6)";
  c.beginPath();
  c.arc(x - r * 0.35, y - r * 0.4, r * 0.28, 0, 7);
  c.fill();
};
function paintScarf(c: Pen) {
  const red = across(
    c,
    [-26, 26],
    [
      [0, "#ef5a4c"],
      [0.5, "#cf3433"],
      [1, "#8c1f2c"],
    ],
  );
  const tail = shape(
      "M10 -91C17 -84 20 -72 18 -58L31 -56C34 -72 30 -88 20 -97Z",
    ),
    band = shape(
      "M-25 -104C-12 -94 12 -94 25 -104L27 -93C13 -81 -13 -81 -27 -93Z",
    );
  for (const part of [tail, band]) {
    c.fillStyle = red;
    c.fill(part);
    c.save();
    c.clip(part);
    c.strokeStyle = "rgba(255,236,214,.85)";
    c.lineWidth = 2.6;
    c.stroke(shape("M15 -70L36 -67M-19 -106L-20 -84M18 -106L20 -84"));
    c.restore();
    inked(c, part);
  }
  c.strokeStyle = "#a32a30";
  c.lineWidth = 1.7;
  c.stroke(shape("M19 -57V-51M23 -56.6V-50M27 -56.2V-50M30 -56V-51"));
}
function paintTopHat(c: Pen) {
  const crown = shape("M-16 -141L-18 -166Q0 -170 18 -166L16 -141Z"),
    brim = shape(
      "M-28 -140Q0 -132 28 -140Q29 -144 26 -145Q0 -138 -26 -145Q-29 -144 -28 -140Z",
    ),
    black = across(
      c,
      [-20, 20],
      [
        [0, "#5b5f7c"],
        [0.35, "#34364e"],
        [1, "#191a2b"],
      ],
    );
  c.fillStyle = black;
  c.fill(crown);
  inked(c, crown);
  c.save();
  c.clip(crown);
  c.fillStyle = "#c23a3c";
  c.fillRect(-20, -152, 40, 8);
  c.restore();
  c.fillStyle = black;
  c.fill(brim);
  inked(c, brim);
}
/** The snowman's nose, pointing to our right. (props/race-finds.ts wears it.) */
export const CARROT =
  "M-3 -121C2 -122.5 14 -119.5 21 -116C13 -114.5 1 -114 -3 -115.5Q-5 -118 -3 -121Z";
export function paintCarrot(c: Pen) {
  const nose = shape(CARROT);
  c.fillStyle = across(
    c,
    [-4, 21],
    [
      [0, "#ffb055"],
      [1, "#e0701f"],
    ],
  );
  c.fill(nose);
  inked(c, nose, SEAM);
}
export const paintSnowman = (nose = true) =>
  drawnAt(SNOWMAN_AREA, 7, (c) => {
    heapAt(c, 0, 2, 58, 13);
    twig(
      c,
      "M-28 -78C-42 -86 -50 -98 -58 -108M-50 -98L-61 -97M-52 -101L-52 -112",
      3,
    );
    ball(c, 0, -32, 45, 38, 3);
    twig(c, "M27 -78C42 -80 50 -88 60 -92M51 -88L59 -80M53 -89L57 -101", 3);
    ball(c, 0, -80, 33, 28, 8);
    shade(c, { x: -26, y: -99, w: 52, h: 4 }, 0.16, 4);
    ball(c, 0, -120, 25, 23.5, 14);
    for (const [x, y] of [
      [1, -86],
      [2, -74],
      [1, -62],
    ] as const)
      coal(c, x, y, 3);
    paintScarf(c);
    coal(c, -9, -125, 3.4);
    coal(c, 8, -125, 3.4);
    for (const [x, y] of [
      [-9, -112],
      [-4.5, -109.6],
      [0.5, -109],
      [5.5, -109.8],
      [10, -112.4],
    ] as const)
      coal(c, x, y, 1.5);
    if (nose) paintCarrot(c);
    else coal(c, 3, -118, 1.8);
    paintTopHat(c);
    snowOn(c, [-15, 15], -167, 5, { hangs: 1 });
  });

/** A pine heavy with snow, `tall` in units, its foot in a drift. */
export function paintPine(tall: number, seed: number): Picture {
  const T = tall * 100;
  return drawnAt(
    { x: -T * 0.34, y: -T * 1.03, w: T * 0.68, h: T * 1.07 },
    2.4,
    (c) => {
      snowyPine(c, T, seed);
      heapAt(c, 0, T * 0.006, T * 0.2, T * 0.034);
    },
  );
}
/** A long low drift of snow, for the bank's back. */
export const DRIFT: Area = { x: -190, y: -62, w: 380, h: 68 };
export const paintDrift = (seed: number) =>
  drawnAt(DRIFT, 2.4, (c) => {
    const top = (x: number) =>
      -(Math.max(0, 1 - (x / 186) ** 2) ** 0.8) *
      (24 + 42 * fbm(x / 95, 1.5, seed, 3));
    const line = new Path2D();
    line.moveTo(-186, 2);
    for (let x = -186; x <= 186; x += 3) line.lineTo(x, top(x));
    line.lineTo(186, 2);
    line.quadraticCurveTo(0, 8, -186, 2);
    c.save();
    c.clip(line);
    const g = c.createLinearGradient(0, -52, 0, 4);
    g.addColorStop(0, "#fbfdff");
    g.addColorStop(0.5, "#e1ebf8");
    g.addColorStop(1, "#aec4e4");
    c.fillStyle = g;
    c.fillRect(-190, -62, 380, 70);
    grain(
      c,
      { x: -190, y: -62, w: 380, h: 70 },
      0.14,
      (x, y) => fbm(x / 36 + y / 30, y / 9, seed, 4),
      1.4,
    );
    c.restore();
  });
