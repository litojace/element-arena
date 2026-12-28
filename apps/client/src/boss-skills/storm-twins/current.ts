// Current as it is drawn in the fight: a slack cord on the floor, a rope or a
// chain laid out along a line in the air, and the sparks off them.
import type Phaser from "phaser";
import { hash, mix, smooth } from "../kit/motion";
import type { Put, Stage } from "../kit/stage";
import { flight, type Throw } from "../kit/thrown";
import { dot } from "../kit/round";
import { currentOf, STORM } from "./palette";
import type { Point } from "./twins";

type Pen = Phaser.GameObjects.Graphics;

/** One strand lying on the floor, with a dark edge and a light heart. */
export function drawCord(
  g: Pen,
  points: Point[],
  blue: boolean,
  alpha = 1,
  width = 7,
) {
  if (points.length < 2) return;
  const [, body, , light] = currentOf(blue);
  g.lineStyle(width + 4.5, STORM.line, 0.9 * alpha).strokePoints(points);
  g.lineStyle(width, body, alpha).strokePoints(points);
  g.lineStyle(width * 0.42, light, alpha).strokePoints(points);
}
/** A jagged jump of current from one place to another; `beat` changes its way, `over` bows it up. */
export function drawJump(
  g: Pen,
  from: Point,
  to: Point,
  blue: boolean,
  beat: number,
  alpha: number,
  width = 6,
  over = 0,
) {
  const long = Math.hypot(to.x - from.x, to.y - from.y) || 1,
    bends = Math.max(3, Math.round(long / 34)),
    nx = -(to.y - from.y) / long,
    ny = (to.x - from.x) / long,
    points = Array.from({ length: bends + 1 }, (_, i) => {
      const off =
        i % bends ? (hash(beat * 31 + i * 7) - 0.5) * 26 + (i % 2 ? 6 : -6) : 0;
      return {
        x: mix(from.x, to.x, i / bends) + nx * off,
        y:
          mix(from.y, to.y, i / bends) +
          ny * off -
          4 * over * (i / bends) * (1 - i / bends),
      };
    });
  drawCord(g, points, blue, alpha, width);
}

/** A place on something laid out along the court: its ground, and how high. */
export interface Node extends Point {
  up: number;
}
/**
 * Lays pieces `long` px long end to end from node to node: each is turned and
 * stretched to reach the next, and stands among the raiders by its ground.
 */
export function layAlong(
  stage: Stage,
  nodes: readonly Node[],
  long: number,
  piece: (i: number) => string,
  look: Put | ((i: number) => Put),
) {
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1],
      b = nodes[i],
      dx = b.x - a.x,
      dy = b.y - b.up - (a.y - a.up),
      x = (a.x + b.x) / 2,
      y = (a.y + b.y) / 2;
    if (!stage.sees(x, y, 60)) continue;
    const scale = Math.hypot(dx, dy) / long,
      own = typeof look === "function" ? look(i - 1) : look;
    if (scale < 0.05) continue;
    stage.put(piece(i - 1), x, y, (a.up + b.up) / 2, {
      turn: Math.atan2(dy, dx),
      clear: true,
      ...own,
      scale,
      // As thick as ever, however far it is stretched.
      tall: (own.tall ?? 1) / scale,
    });
  }
}
/** Nodes about `step` px apart from `a` to `b`. */
export function nodesBetween(
  a: Point,
  b: Point,
  step: number,
  up: (k: number) => number,
): Node[] {
  const count = Math.max(
    1,
    Math.round(Math.hypot(b.x - a.x, b.y - a.y) / step),
  );
  return Array.from({ length: count + 1 }, (_, i) => ({
    x: mix(a.x, b.x, i / count),
    y: mix(a.y, b.y, i / count),
    up: up(i / count),
  }));
}

/**
 * Sparks thrown off something: short bright strokes that fall and go out. Of
 * Fizz's current, Crackle's (`true`), both, or knocked off copper.
 */
export function drawSparks(
  stage: Stage,
  thrown: readonly Throw[],
  age: number,
  life: number,
  of: boolean | "both" | "copper",
  up = 0,
) {
  if (age <= 0 || age >= life) return;
  const g = stage.fx.solid,
    k = age / life,
    show = smooth(k * 14) * smooth((1 - k) / 0.45);
  for (const [i, t] of thrown.entries()) {
    const now = flight(t, age),
      was = flight(t, Math.max(0, age - 0.035)),
      high = (up * (1 - k) ** 2 + now.up) * (now.still ? 0 : 1),
      [, , body, light] =
        of === "copper"
          ? STORM.copper
          : currentOf(of === "both" ? i % 2 > 0 : of),
      tail = { x: was.x, y: was.y - (up * (1 - k) ** 2 + was.up) },
      head = { x: now.x, y: now.y - high };
    if (Math.hypot(head.x - tail.x, head.y - tail.y) < 3) tail.x = head.x - 3;
    g.lineStyle(6, STORM.line, 0.75 * show);
    g.lineBetween(tail.x, tail.y, head.x, head.y);
    g.lineStyle(3.6, body, show).lineBetween(tail.x, tail.y, head.x, head.y);
    dot(g, light, show, { ...head, r: 1.9 });
  }
}
/** One great spark: points of light, long and short in turn. */
export function drawStar(
  g: Pen,
  x: number,
  y: number,
  reach: number,
  alpha: number,
  turn = 0,
) {
  const star = (size: number) =>
    Array.from({ length: 24 }, (_, i) => {
      const a = turn + (i / 24) * Math.PI * 2,
        r = size * (i % 2 ? 0.34 : i % 4 ? 0.62 : 1);
      return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r };
    });
  g.fillStyle(STORM.line, 0.85 * alpha).fillPoints(star(reach + 5), true);
  g.fillStyle(STORM.gold[2], alpha).fillPoints(star(reach), true);
  g.fillStyle(STORM.spark, alpha).fillPoints(star(reach * 0.66), true);
}
