// Snoozaku's grown trunk in the long fur of its redrawn body (Bosses 2.0):
// shaded round like the body, with tufts along its edges and short strokes the
// way the hair lies. It comes out of the face's own shade, with no end to see.
import type Phaser from "phaser";
import { blend, clamp, hash, mix, smooth } from "../kit/motion";
import { DREAM } from "./palette";
import type { Node, Point } from "./trunk-line";

/** Toward the light: the upper left, and us. */
const LIGHT = { x: -0.4, y: -0.68, z: 0.61 };
/** From this far along it, the fur turns to the rose of its tip. */
const ROSY = 0.72;
/** How far its line reaches past its fur (px). */
const LINE = 2.4;

/**
 * It starts this far back inside the face (shares of its thickness there), and
 * comes up out of the face's own shade from there to its root.
 */
const INSIDE = [1.1, 0.75, 0.4];

/** One place along it, with the way it runs there. */
interface Rib extends Node {
  way: number;
  /** How far along it is, 0 to 1. */
  s: number;
  /** How much of its fur is seen: none where it starts, in the face's shade. */
  seen: number;
}
const ribsOf = (line: readonly Node[]): Rib[] => {
  const ribs = line.map((n, i) => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(line.length - 1, i + 1)];
      return {
        ...n,
        seen: 1,
        way: Math.atan2(b.y - a.y, b.x - a.x),
        s: i / (line.length - 1),
      };
    }),
    [root] = ribs,
    within = INSIDE.map((far) => ({
      ...root,
      x: root.x - Math.cos(root.way) * root.r * far,
      y: root.y - Math.sin(root.way) * root.r * far,
      seen: smooth(1 - far / INSIDE[0]),
    }));
  return [...within, ...ribs];
};
/** The place `across` it (-1 one edge, 1 the other), `more` px further out. */
const on = ({ x, y, r, way }: Rib, across: number, more = 0): Point => {
  const far = r * across + Math.sign(across) * more;
  return { x: x - Math.sin(way) * far, y: y + Math.cos(way) * far };
};
/** How much light falls there, 0 to 1. */
function lightAt({ way }: Rib, across: number) {
  const up = Math.sqrt(Math.max(0, 1 - across ** 2));
  return clamp(
    0.5 +
      0.5 *
        (-Math.sin(way) * across * LIGHT.x +
          Math.cos(way) * across * LIGHT.y +
          up * LIGHT.z),
  );
}
const [SHADE, FUR, SUNLIT] = DREAM.fur;
/** The fur's color there: shaded below, lit above, rosy at the tip. */
function furAt(rib: Rib, across: number) {
  const lit = lightAt(rib, across),
    fur =
      lit < 0.55
        ? blend(SHADE, FUR, smooth(lit / 0.55))
        : blend(FUR, SUNLIT, 0.75 * smooth((lit - 0.55) / 0.45));
  return blend(fur, DREAM.rose, 0.7 * smooth((rib.s - ROSY) / (1 - ROSY)));
}
/** A four-cornered piece of it, each corner with its own color and strength. */
function piece(
  g: Phaser.GameObjects.Graphics,
  [a, b, c, d]: readonly (Point & { color: number; alpha: number })[],
) {
  for (const [p, q, r] of [
    [a, b, c],
    [b, d, c],
  ])
    g.fillGradientStyle(
      p.color,
      q.color,
      r.color,
      r.color,
      p.alpha,
      q.alpha,
      r.alpha,
      r.alpha,
    ).fillTriangle(p.x, p.y, q.x, q.y, r.x, r.y);
}
/** Tufts standing off both edges, leaning toward the tip. */
function tufts(
  g: Phaser.GameObjects.Graphics,
  ribs: readonly Rib[],
  low: boolean,
) {
  const each = low ? 1 : 2;
  for (const outlined of [true, false])
    for (let i = 1; i < ribs.length - 1; i++)
      for (let k = 0; k < each; k++)
        for (const side of [-1, 1]) {
          const rib = ribs[i],
            next = ribs[i + 1],
            seed = i * 7 + k * 3 + side,
            // Between this place and the next.
            u = k / each,
            at: Rib = {
              ...rib,
              x: mix(rib.x, next.x, u),
              y: mix(rib.y, next.y, u),
              r: mix(rib.r, next.r, u),
            },
            foot = on(at, side, -2),
            tall = (1 + 1.7 * hash(seed)) * at.out + (outlined ? LINE : 0),
            wide = 4.6 + (outlined ? LINE : 0),
            ahead = 3 + 2.5 * hash(seed + 1) + (outlined ? LINE : 0),
            tip = on(at, side, tall),
            [cos, sin] = [Math.cos(rib.way), Math.sin(rib.way)];
          if (at.out < 0.35) continue;
          g.fillStyle(
            outlined ? DREAM.line : furAt(at, side * 0.9),
            at.out,
          ).fillTriangle(
            foot.x - cos * wide,
            foot.y - sin * wide,
            foot.x + cos * wide,
            foot.y + sin * wide,
            tip.x + cos * ahead,
            tip.y + sin * ahead,
          );
        }
}
/** Short strokes over it, the way the hair lies. */
function strokes(
  g: Phaser.GameObjects.Graphics,
  ribs: readonly Rib[],
  low: boolean,
) {
  const across = low ? 3 : 6;
  for (let i = 1; i < ribs.length - 2; i += low ? 2 : 1)
    for (let k = 0; k < across; k++) {
      const seed = i * 13 + k * 5,
        where = -0.82 + (1.64 * (k + 0.2 + 0.6 * hash(seed))) / across,
        rib = ribs[i],
        from = on(rib, where),
        to = on(ribs[i + 1], where * 1.08),
        long = 0.6 + 0.5 * hash(seed + 2),
        dark = hash(seed + 1) < 0.5,
        base = furAt(rib, where);
      g.lineStyle(
        1.4,
        dark ? blend(base, DREAM.line, 0.42) : blend(base, 0xffffff, 0.34),
        0.6 * rib.seen,
      ).lineBetween(
        from.x,
        from.y,
        mix(from.x, to.x, long),
        mix(from.y, to.y, long),
      );
    }
}
/** Its round end, under the rest of it. */
function end(g: Phaser.GameObjects.Graphics, tip: Rib) {
  g.fillStyle(DREAM.line, 1).fillCircle(tip.x, tip.y, tip.r + LINE);
  g.fillStyle(furAt(tip, 0.5), 1).fillCircle(tip.x, tip.y, tip.r);
}
/** The rosy pad on it, with its two nostrils. */
function snout(g: Phaser.GameObjects.Graphics, tip: Rib) {
  g.fillStyle(DREAM.rose, 1).fillCircle(tip.x, tip.y, tip.r * 0.7);
  g.fillStyle(DREAM.line, 0.8)
    .fillEllipse(tip.x - tip.r * 0.26, tip.y, tip.r * 0.26, tip.r * 0.36)
    .fillEllipse(tip.x + tip.r * 0.26, tip.y, tip.r * 0.26, tip.r * 0.36);
}
/** `shown` of its nodes, from the root: all of it, or the part over its face. */
export function paintFurryTrunk(
  g: Phaser.GameObjects.Graphics,
  whole: readonly Node[],
  low: boolean,
  shown = whole.length,
) {
  const ribs = ribsOf(whole).slice(0, INSIDE.length + shown),
    tipped = shown === whole.length,
    sides = low ? 4 : 8,
    corner = (rib: Rib, across: number, more: number, color: number) => ({
      ...on(rib, across, more),
      color,
      // On the face its line isn't seen, and its sides melt into it.
      alpha: Math.abs(across) === 1 ? Math.min(rib.seen, rib.out) : rib.seen,
    });
  if (tipped) end(g, ribs[ribs.length - 1]);
  tufts(g, ribs, low);
  for (let i = 0; i < ribs.length - 1; i++) {
    const [a, b] = [ribs[i], ribs[i + 1]];
    for (const side of [-1, 1])
      piece(
        g,
        [a, b].flatMap((rib) => [
          corner(rib, side, 0, DREAM.line),
          corner(rib, side, LINE * rib.out, DREAM.line),
        ]),
      );
    for (let k = 0; k < sides; k++)
      piece(
        g,
        [a, b].flatMap((rib) =>
          [k, k + 1].map((at) => {
            const across = (at / sides) * 2 - 1;
            return corner(rib, across, 0, furAt(rib, across));
          }),
        ),
      );
  }
  strokes(g, ribs, low);
  if (tipped) snout(g, ribs[ribs.length - 1]);
}
