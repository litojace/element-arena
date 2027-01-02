/**
 * The achievements' medals as sticker characters (docs/story-stickers.md,
 * "Medal Moods"): the wooden disc on twine, the steel hexagon, the violet
 * star and the gold sunburst, each big and plain in the middle so a face
 * fits (medal-faces.ts). Light from the top left. Each is drawn round its own
 * middle, (0, 0); what it hangs on goes up from there.
 */
import { inked, inkedLine } from "./marks";

type Ctx = CanvasRenderingContext2D;
type Point = readonly [number, number];

/** The direction the light comes from, for the edges' facets. */
const LIGHT: Point = [-0.5, -0.86];

/** A ring of `n` corners from the top, every second one `inner` away. */
const corners = (n: number, outer: number, inner = outer): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n,
      r = i % 2 ? inner : outer;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });

function trace(c: Ctx, points: readonly Point[]) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.closePath();
}

function disc(c: Ctx, r: number) {
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
}

/** The bevel between two rings of corners, each side lit as it faces. */
function bevel(
  c: Ctx,
  outer: readonly Point[],
  inner: readonly Point[],
  light: string,
  dark: string,
) {
  outer.forEach((a, i) => {
    const j = (i + 1) % outer.length,
      b = outer[j];
    const mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2;
    const lit = (mx * LIGHT[0] + my * LIGHT[1]) / Math.hypot(mx, my);
    trace(c, [a, b, inner[j], inner[i]]);
    c.save();
    c.globalAlpha = Math.min(0.85, Math.abs(lit) * 0.9);
    c.fillStyle = lit > 0 ? light : dark;
    c.fill();
    c.restore();
  });
}

/** The middle a face sits on: three tones, lit from the top left. */
function enamel(c: Ctx, r: number, tones: readonly [string, string, string]) {
  const fill = c.createRadialGradient(-r * 0.3, -r * 0.45, 0, 0, 0, r * 1.15);
  tones.forEach((tone, i) => fill.addColorStop([0, 0.55, 1][i], tone));
  c.fillStyle = fill;
  c.fill();
}

/** The shine on the middle's upper left: a long glint and a short one. */
function shine(c: Ctx, r: number, alpha = 0.75) {
  c.save();
  c.globalAlpha = alpha;
  c.strokeStyle = "#ffffff";
  c.lineCap = "round";
  c.lineWidth = r * 0.09;
  for (const [from, to] of [
    [1.12, 1.34],
    [1.42, 1.46],
  ]) {
    c.beginPath();
    c.arc(0, 0, r * 0.84, Math.PI * from, Math.PI * to);
    c.stroke();
  }
  c.restore();
}

/** Two bands of ribbon up from a medal's ring at `top`, `lean` to a side. */
export function ribbon(
  c: Ctx,
  top: number,
  [front, back, stripe]: readonly [string, string, string],
  lean = 0,
) {
  const y = top - 52;
  trace(c, [
    [-56 + lean, y],
    [-16 + lean, y],
    [17, top + 6],
    [-12, top + 18],
  ]);
  inked(c, back);
  const band: Point[] = [
    [56 + lean, y],
    [14 + lean, y],
    [-17, top + 6],
    [12, top + 18],
  ];
  trace(c, band);
  inked(c, front);
  c.save();
  trace(c, band);
  c.clip();
  trace(c, [
    [43 + lean, y],
    [28 + lean, y],
    [-6, top + 12],
    [4, top + 16],
  ]);
  c.fillStyle = stripe;
  c.fill();
  // The fold's shadow, just over the ring.
  c.fillStyle = "rgba(20, 10, 40, 0.28)";
  c.fillRect(-60, top - 12, 120, 40);
  c.restore();
}

/** The ring that holds a medal to its ribbon. */
export function ring(c: Ctx, y: number, metal: string, glint: string) {
  c.beginPath();
  c.arc(0, y, 11, 0, Math.PI * 2);
  inkedLine(c, metal, 7);
  c.beginPath();
  c.arc(0, y, 11, Math.PI * 1.05, Math.PI * 1.6);
  c.strokeStyle = glint;
  c.lineWidth = 3.5;
  c.stroke();
}

/** First Steps' medal: a slice of wood, its bark left on, hung on twine. */
export function woodMedal(c: Ctx) {
  disc(c, 88);
  inked(c, "#7a4d28");
  // The bark's lit upper rim and its notches.
  c.lineCap = "round";
  c.strokeStyle = "#b57f4b";
  c.lineWidth = 6;
  c.beginPath();
  c.arc(0, 0, 82, Math.PI * 1.03, Math.PI * 1.72);
  c.stroke();
  c.strokeStyle = "#4f2f16";
  c.lineWidth = 3;
  for (const turn of [0.1, 0.34, 0.52, 0.71, 0.93, 1.88]) {
    const a = turn * Math.PI;
    c.beginPath();
    c.moveTo(Math.cos(a) * 77, Math.sin(a) * 77);
    c.lineTo(Math.cos(a + 0.05) * 86, Math.sin(a + 0.05) * 86);
    c.stroke();
  }
  disc(c, 72);
  enamel(c, 72, ["#f7d3a0", "#e0a868", "#b87a42"]);
  // Its year rings.
  c.save();
  c.globalAlpha = 0.45;
  c.strokeStyle = "#9a6434";
  c.lineWidth = 2.6;
  for (const [r, from, to] of [
    [64, 0.1, 0.9],
    [64, 1.1, 1.42],
    [64, 1.58, 1.94],
    [54, 1.2, 1.44],
    [54, 1.56, 1.84],
    [54, 0.22, 0.78],
  ]) {
    c.beginPath();
    c.arc(1, 2, r, from * Math.PI, to * Math.PI);
    c.stroke();
  }
  c.restore();
  c.beginPath();
  c.arc(0, -64, 11, 0, Math.PI * 2);
  c.fillStyle = "#1b1420";
  c.fill();
  // Both ends of the twine go down into it.
  const loop = () => {
    c.beginPath();
    c.moveTo(-1, -66);
    c.bezierCurveTo(-34, -84, -76, -118, -40, -130);
    c.bezierCurveTo(-4, -140, 26, -104, 2, -66);
  };
  loop();
  inkedLine(c, "#d8c39a", 9);
  loop();
  c.save();
  c.setLineDash([3, 8]);
  c.lineCap = "butt";
  c.strokeStyle = "#8d7447";
  c.lineWidth = 9;
  c.stroke();
  c.restore();
}

/** The rare medal: a riveted steel hexagon round sky-blue enamel. */
export function steelMedal(c: Ctx) {
  const outer = corners(6, 98),
    inner = corners(6, 78);
  trace(c, outer);
  inked(c, "#b4c2d2");
  bevel(c, outer, inner, "#ffffff", "#4c5d72");
  trace(c, inner);
  enamel(c, 78, ["#b5e0ff", "#62b0f4", "#2f78c8"]);
  c.strokeStyle = "#1d4a80";
  c.lineWidth = 3;
  c.stroke();
  for (const [x, y] of corners(6, 88)) {
    c.beginPath();
    c.arc(x, y, 4.4, 0, Math.PI * 2);
    c.fillStyle = "#39485a";
    c.fill();
    c.beginPath();
    c.arc(x - 1.2, y - 1.4, 1.6, 0, Math.PI * 2);
    c.fillStyle = "#ffffff";
    c.fill();
  }
  shine(c, 74);
}

/** The epic medal: an eight-pointed silver star, a gem on four points. */
export function starMedal(c: Ctx) {
  const outer = corners(16, 104, 82),
    inner = corners(16, 78, 70);
  trace(c, outer);
  inked(c, "#cfc6e4");
  bevel(c, outer, inner, "#ffffff", "#54437a");
  disc(c, 70);
  c.fillStyle = "#4a1d86";
  c.fill();
  disc(c, 65);
  enamel(c, 65, ["#ecd2ff", "#bd84f5", "#8440cf"]);
  for (const [x, y] of corners(4, 88)) {
    c.save();
    c.translate(x, y);
    trace(c, [
      [0, -10],
      [8, 0],
      [0, 10],
      [-8, 0],
    ]);
    c.fillStyle = "#a552f5";
    c.strokeStyle = "#38146b";
    c.lineWidth = 3;
    c.stroke();
    c.fill();
    trace(c, [
      [0, -7],
      [0, 0],
      [-5, 0],
    ]);
    c.fillStyle = "#f2e2ff";
    c.fill();
    c.restore();
  }
  shine(c, 65);
}

/** The legendary medal: a gold sunburst with a beaded rim. */
export function goldMedal(c: Ctx) {
  const outer = corners(32, 101, 86),
    inner = corners(32, 76, 74);
  trace(c, outer);
  inked(c, "#f0ab22");
  bevel(c, outer, inner, "#fff3c0", "#8a4d05");
  disc(c, 75);
  c.fillStyle = "#8a4d05";
  c.fill();
  c.save();
  c.setLineDash([6.4, 5.38]);
  disc(c, 70);
  c.strokeStyle = "#ffe79a";
  c.lineWidth = 6;
  c.stroke();
  c.restore();
  disc(c, 65);
  enamel(c, 65, ["#fff6cf", "#ffd257", "#dc9214"]);
  shine(c, 65, 0.9);
}
