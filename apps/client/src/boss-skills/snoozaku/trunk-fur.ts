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
/** How much light each tone of its coat takes. */
const TONES = [0.12, 0.3, 0.52, 0.74, 0.96];
/** How far its line reaches past its fur (px). */
const LINE = 2.4;

/**
 * It starts this far back inside the face (shares of its thickness there), and
 * comes up out of the face's own shade from there to the crease at its root.
 */
const INSIDE = [0.8, 0.55, 0.3];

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
      // Rounded in, so that none of it shows past the face's own edge.
      r: root.r * Math.sqrt(1 - far ** 2),
      seen: smooth(1 - far / INSIDE[0]),
    }));
  return [...within, ...ribs];
};
/** The place `across` it (-1 one edge, 1 the other), `more` px further out. */
const on = ({ x, y, r, way }: Rib, across: number, more = 0): Point => {
  const far = r * across + Math.sign(across) * more;
  return { x: x - Math.sin(way) * far, y: y + Math.cos(way) * far };
};
/**
 * How much of its root is closed there. In profile it hangs past the chin, so
 * its underside has its own fur and line all round; elsewhere it melts in.
 */
const closedAt = ({ way }: Rib, across: number) =>
  smooth((across * Math.cos(way) - 0.15) / 0.55);
/** How much light falls there, 0 to 1: it turns away from us at its sides. */
function lightAt({ way }: Rib, across: number) {
  const up = Math.sqrt(Math.max(0, 1 - across ** 2));
  return clamp(
    (0.5 +
      0.5 *
        (-Math.sin(way) * across * LIGHT.x +
          Math.cos(way) * across * LIGHT.y +
          up * LIGHT.z)) *
      mix(0.78, 1, up),
  );
}
/** The fur's color there: shaded below, lit above, rosy at the tip. */
function furAt(rib: Rib, across: number) {
  const lit = lightAt(rib, across),
    above = TONES.findIndex((tone) => tone > lit),
    fur =
      above === 0
        ? DREAM.coat[0]
        : above < 0
          ? DREAM.coat[TONES.length - 1]
          : blend(
              DREAM.coat[above - 1],
              DREAM.coat[above],
              (lit - TONES[above - 1]) / (TONES[above] - TONES[above - 1]),
            );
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
/** Its fine grain: short hairs all over it, no two in a row. */
function grain(
  g: Phaser.GameObjects.Graphics,
  ribs: readonly Rib[],
  low: boolean,
) {
  const across = low ? 3 : 9;
  for (let i = 1; i < ribs.length - 2; i += low ? 2 : 1)
    for (let k = 0; k < across; k++) {
      const seed = i * 13 + k * 5,
        where = -0.88 + (1.76 * (k + hash(seed))) / across,
        [rib, next] = [ribs[i], ribs[i + 1]],
        from = on(rib, where),
        to = on(next, where + 0.16 * (hash(seed + 3) - 0.5)),
        start = 0.9 * hash(seed + 4),
        end = start + 0.3 + 0.35 * hash(seed + 2),
        base = furAt(rib, where);
      g.lineStyle(
        1,
        hash(seed + 1) < 0.5
          ? blend(base, DREAM.coat[0], 0.45)
          : blend(base, 0xffffff, 0.3),
        0.42 * rib.seen,
      ).lineBetween(
        mix(from.x, to.x, start),
        mix(from.y, to.y, start),
        mix(from.x, to.x, end),
        mix(from.y, to.y, end),
      );
    }
}
/** A line across it `from` one side `to` the other, bowed by `bow` of its width. */
function across(
  g: Phaser.GameObjects.Graphics,
  rib: Rib,
  [from, to]: readonly [number, number],
  bow: number,
  line: { wide: number; color: number; alpha: (across: number) => number },
) {
  const pieces = 8,
    at = (k: number) => {
      const u = mix(from, to, k / pieces),
        { x, y } = on(rib, u),
        far = bow * rib.r * (1 - u ** 2);
      return { x: x + Math.cos(rib.way) * far, y: y + Math.sin(rib.way) * far };
    };
  for (let k = 0; k < pieces; k++) {
    const [a, b] = [at(k), at(k + 1)];
    g.lineStyle(
      line.wide,
      line.color,
      line.alpha(mix(from, to, (k + 0.5) / pieces)),
    ).lineBetween(a.x, a.y, b.x, b.y);
  }
}
/** The soft folds of its hide: on its shaded side, gone before the lit one. */
function folds(
  g: Phaser.GameObjects.Graphics,
  ribs: readonly Rib[],
  low: boolean,
) {
  for (
    let i = INSIDE.length + 4;
    i < ribs.length - 3;
    i += low || i < ribs.length / 2 ? 3 : 2
  ) {
    const rib = ribs[i],
      shaded = lightAt(rib, 1) < lightAt(rib, -1) ? 1 : -1,
      reach = mix(0.15, 0.75, hash(i * 3)),
      deep = 0.34 + 0.2 * rib.s;
    across(g, rib, [0.94 * shaded, (0.94 - 2 * reach) * shaded], 0.26, {
      wide: 2,
      color: DREAM.coat[0],
      alpha: (u) => deep * clamp((u * shaded - 0.94 + 2 * reach) / 0.7),
    });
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
      // Its line and its edges begin at the crease: on the face they'd be seen.
      alpha: Math.max(
        Math.abs(across) === 1 && rib.seen < 1 ? 0 : rib.seen,
        closedAt(rib, across),
      ),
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
          corner(rib, side, LINE, DREAM.line),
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
  grain(g, ribs, low);
  folds(g, ribs, low);
  // The crease where it leaves the face: its outline begins at its two ends.
  across(g, ribs[INSIDE.length], [-0.96, 0.96], -0.42, {
    wide: 2.4,
    color: DREAM.line,
    alpha: (u) => mix(0.24, 0.7, u ** 2),
  });
  if (tipped) snout(g, ribs[ribs.length - 1]);
}
