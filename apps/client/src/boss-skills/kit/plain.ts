// Small flat shapes laid as plain triangles. Phaser fills any other shape,
// its ovals and circles too, by first cutting it up as if it could be any
// outline at all: a few hundred cracks, plates and shadows a frame is a cost a
// weak phone feels. These are all simple ones, cut where they are made.
import type Phaser from "phaser";
import { TAU } from "./motion";

type Pen = Pick<Phaser.GameObjects.Graphics, "fillTriangle">;
export interface Point {
  x: number;
  y: number;
}
const triangle = (g: Pen, a: Point, b: Point, c: Point) =>
  void g.fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);

/** A shape that bulges nowhere inward, its corners in order. */
export function fillConvex(g: Pen, corners: readonly Point[]) {
  for (let i = 2; i < corners.length; i++)
    triangle(g, corners[0], corners[i - 1], corners[i]);
}
/** A filled oval, `wide` by `tall`, with so many sides. */
export function fillOval(
  g: Pen,
  x: number,
  y: number,
  wide: number,
  tall: number,
  sides: number,
) {
  fillConvex(
    g,
    Array.from({ length: sides }, (_, i) => {
      const a = (i / sides) * TAU;
      return {
        x: x + (Math.cos(a) * wide) / 2,
        y: y + (Math.sin(a) * tall) / 2,
      };
    }),
  );
}
/** A run between two edges, each point of one across from the other's. */
export function fillRun(
  g: Pen,
  left: readonly Point[],
  right: readonly Point[],
) {
  for (let i = 1; i < left.length; i++) {
    triangle(g, left[i - 1], left[i], right[i - 1]);
    triangle(g, left[i], right[i], right[i - 1]);
  }
}
/** A piece of a ring, `wide` in the middle and drawn out to a point at each end. */
export function fillBow(
  g: Pen,
  x: number,
  y: number,
  r: number,
  from: number,
  to: number,
  wide: number,
  pieces: number,
) {
  const edge = (side: number) =>
    Array.from({ length: pieces + 1 }, (_, i) => {
      const u = i / pieces,
        a = from + (to - from) * u,
        at = r + side * (wide / 2) * Math.sin(u * Math.PI);
      return { x: x + Math.cos(a) * at, y: y + Math.sin(a) * at };
    });
  fillRun(g, edge(1), edge(-1));
}
