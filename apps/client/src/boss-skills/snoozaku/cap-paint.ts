// Snoozaku's grown nightcap: a tube of night-blue satin lit from the upper
// left, with folds, sewn gold stars, a wool brim at its root and a wool bob at
// its tip.
import type Phaser from "phaser";
import type { CapSeat } from "../../boss-lent-parts";
import { mix, smooth, TAU } from "../kit/motion";
import { bow, dot } from "../kit/round";
import { BOB } from "./cap-line";
import { finer, type Node } from "./limb";
import { LIGHT, tube } from "./limb-tube";
import { DREAM } from "./palette";

type Pen = Phaser.GameObjects.Graphics;
/** How far its line reaches past its cloth (px). */
const LINE = 2.2;
/** A star sewn on every so many of its nodes. */
const SEWN = 5;

const wayAt = (line: readonly Node[], i: number) => {
  const a = line[Math.max(0, i - 1)],
    b = line[Math.min(line.length - 1, i + 1)];
  return Math.atan2(b.y - a.y, b.x - a.x);
};
const starShape = (x: number, y: number, r: number, turn: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = turn + (i * TAU) / 10,
      far = i % 2 ? r * 0.48 : r;
    return { x: x + Math.cos(a) * far, y: y + Math.sin(a) * far };
  });
function sewnStar(g: Pen, n: Node, way: number) {
  const r = Math.min(9.5, n.r * 0.52);
  if (r < 4) return;
  g.fillStyle(DREAM.gold[0], 1).fillPoints(
    starShape(n.x, n.y, r + 1.7, way),
    true,
  );
  g.fillStyle(DREAM.gold[1], 1).fillPoints(starShape(n.x, n.y, r, way), true);
  g.fillStyle(DREAM.gold[2], 1).fillPoints(
    starShape(n.x - r * 0.12, n.y - r * 0.16, r * 0.62, way),
    true,
  );
}
/** A fold pinched in at one edge: a shaded crease that thins out, and the cloth lit beside it. */
function fold(g: Pen, n: Node, way: number, side: number) {
  /** A place `across` it, `on` along it (of its half width), on the crease's bow. */
  const at = (across: number, on: number) => {
      const bow = 0.42 * (1 - across ** 2) + on;
      return {
        x: n.x + n.r * (Math.cos(way) * bow - Math.sin(way) * across * side),
        y: n.y + n.r * (Math.sin(way) * bow + Math.cos(way) * across * side),
      };
    },
    crease = (color: number, alpha: number, on: number, wide: number) => {
      const steps = [0, 1, 2, 3, 4, 5].map((i) => i / 5),
        edge = (more: number) =>
          steps.map((u) => at(mix(0.96, 0, u), on + more * wide * (1 - u)));
      g.fillStyle(color, alpha).fillPoints(
        [...edge(-1), ...edge(1).reverse()],
        true,
      );
    };
  crease(DREAM.satin[2], 0.45, 0.24, 0.12);
  crease(DREAM.satin[0], 0.8, 0, 0.14);
}
/** The ball of wool at its tip. */
function bob(g: Pen, { x, y }: Node, r: number, low: boolean) {
  const [shade, wool, light] = DREAM.wool;
  dot(g, DREAM.line, 1, { x, y, r: r + LINE });
  dot(g, shade, 1, { x, y, r });
  dot(g, wool, 1, {
    x: x + LIGHT.x * r * 0.16,
    y: y + LIGHT.y * r * 0.16,
    r: r * 0.84,
  });
  dot(g, light, 0.9, {
    x: x + LIGHT.x * r * 0.36,
    y: y + LIGHT.y * r * 0.36,
    r: r * 0.46,
  });
  if (low) return;
  g.lineStyle(1.3, shade, 0.7);
  for (const turn of [0.5, 1.5, 2.5])
    bow(
      g,
      x + Math.cos(turn) * r,
      y + Math.sin(turn) * r,
      r * 0.8,
      turn + 2.4,
      turn + 3.8,
    );
}
/** `shown` of its nodes, from its brim: all of it, or the part off the floor. */
export function paintCap(
  g: Pen,
  whole: readonly Node[],
  brim: number,
  low: boolean,
  shown = whole.length,
) {
  const line = whole.slice(0, shown),
    cloth = finer(line, low ? 2 : 3),
    tipped = shown === whole.length,
    body = (color: number, thin: number, more: number, shift: number, a = 1) =>
      g.fillStyle(color, a).fillPoints(
        tube(
          cloth.map((n) => ({ ...n, r: n.r * thin + more, shift })),
          tipped,
          "flat",
        ),
        true,
      );
  body(DREAM.line, 1, LINE, 0);
  body(DREAM.satin[0], 1, 0, 0);
  body(DREAM.satin[1], 0.8, 0, 0.22);
  if (!low) {
    body(DREAM.satin[2], 0.4, 0, 0.44, 0.45);
    body(DREAM.satin[2], 0.17, 0, 0.56, 0.7);
  }
  for (let i = 3; i < line.length - 1; i += low ? 6 : 3)
    fold(g, line[i], wayAt(whole, i), i % 2 ? 1 : -1);
  for (let i = 4; i < Math.min(line.length, whole.length - 3); i += SEWN)
    sewnStar(g, line[i], wayAt(whole, i) + i);
  if (tipped) bob(g, line[line.length - 1], brim * BOB, low);
}
/** The roll of wool round its horn, over the cloth's root. */
export function paintBrim(g: Pen, { x, y, brim, way }: CapSeat, alpha = 1) {
  const [shade, wool, light] = DREAM.wool,
    // Along it, and across it to its lit side.
    along = { x: -Math.sin(way), y: Math.cos(way) },
    /** A roll from one end to the other, bowed toward us. */
    roll = (r: number, long: number, up: number, color: number) => {
      for (let i = 0; i <= 12; i++) {
        const u = i / 6 - 1,
          bow = 0.16 * brim * (1 - u * u) - up,
          thick = r * mix(0.82, 1, smooth(1 - Math.abs(u)));
        dot(g, color, alpha, {
          x: x + along.x * u * long - Math.cos(way) * bow,
          y: y + along.y * u * long - Math.sin(way) * bow,
          r: thick,
        });
      }
    },
    r = brim * 0.36,
    long = brim * 0.98;
  roll(r + LINE, long, 0, DREAM.line);
  roll(r, long, 0, shade);
  roll(r * 0.82, long, r * 0.16, wool);
  roll(r * 0.4, long * 0.86, r * 0.42, light);
}
