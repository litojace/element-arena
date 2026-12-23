// Snoozaku's own trunk, grown as long as its lane: one tube of its violet
// fur out of its face, as wide there as its muzzle and thinner all the way to
// its curled tip.
import type Phaser from "phaser";
import { isLent, lendPart, type Root, rootOfPart } from "../../boss-lent-parts";
import { SNOOZAKU_FEET } from "../../boss-snoozaku";
import { SNOOZAKU_TIP_LIGHT, SNOOZAKU_TRUNK } from "../../boss-snoozaku-rig";
import { clamp, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { trunkOf } from "./clouds";
import { DREAM } from "./palette";

export interface Lane {
  x: number;
  y: number;
  tx: number;
  ty: number;
  /** Half as wide as what it hits. */
  radius: number;
}
interface Point {
  x: number;
  y: number;
}
/** A place on its middle line, on the screen, and how thick it is there. */
export interface Node extends Point {
  r: number;
  /** How far clear of its face it is: 0 is its face still, 1 all trunk. */
  out: number;
}
const NODES = 26;
/** How long it is standing: a share of its lane. */
const STANDS = 0.66;
/** Its thickness where it is widest, its muzzle, and at the tip (px). */
const MUZZLE = 30,
  TIP = 17;
/** Its everyday trunk is as thick as this there (px): what it grows from. */
const EVERYDAY = 15;
/** Its middle is so much lower on the face than the everyday trunk's (px). */
const LOWER = 11;
/** Over so much of its length it turns from face to trunk (px). */
const LEAVES = 46;
/** Less of it than this is no longer than its everyday trunk, which it is then. */
const LENDS = 0.12;
/** From here on (a share of its length) its end curls. */
const CURLS = 0.7;
/** Where it leaves the floor for its face: the last of its length (px). */
const LIFTS = 85;
/** Where the light comes from: the upper left. */
const LIGHT = { x: -0.5, y: -0.86 };

/** Where it grows out of the face, and whether that side is turned away. */
function rootOf(stage: Stage): Root {
  const root = rootOfPart(stage.fx.scene, SNOOZAKU_TRUNK);
  if (root) return root;
  const { x, ground, up } = trunkOf(stage),
    { boss } = stage;
  return {
    x: mix(boss.x, x, 0.72),
    y: ground - up - 9,
    behind: Math.sin(boss.angle ?? 0) < -0.35,
  };
}
/**
 * Its middle line. `grown` 0 to 1 is how much of it is out, `fallen` 0 stands
 * and 1 lies along its lane, `sway` leans it a little (radians).
 */
export function trunkLine(
  root: { x: number; y: number },
  lane: Lane,
  grown: number,
  fallen: number,
  sway = 0,
): Node[] {
  const dx = lane.tx - lane.x,
    dy = lane.ty - lane.y,
    long = Math.hypot(dx, dy) || 1,
    side = dx < 0 ? -1 : 1,
    step = (long * STANDS * grown) / (NODES - 1),
    full = smooth((grown - LENDS) / 0.3),
    from = { x: root.x, y: root.y + LOWER * full };
  let { x, y } = from;
  return Array.from({ length: NODES }, (_, i) => {
    const s = i / (NODES - 1),
      curl = clamp((s - CURLS) / (1 - CURLS)),
      // Out of its face, clear of it, up, a little back, and over at the tip.
      way = mix(-0.15, 1.72, smooth(s / 0.45)) + sway * s - 3.4 * curl ** 1.4;
    if (i) {
      x += side * Math.cos(way) * step;
      y -= Math.sin(way) * step;
    }
    // Lying: down from its face to the floor, and straight out to the end.
    const along = s * long * grown,
      down = smooth(along / LIFTS),
      hook = curl ** 2 * lane.radius * 0.42,
      lies = {
        x: mix(
          from.x + (dx / long) * along,
          lane.x + (dx / long) * along,
          down,
        ),
        y: mix(
          from.y + (dy / long) * along,
          lane.y + (dy / long) * along,
          down,
        ),
      };
    return {
      x: mix(x, lies.x - (dy / long) * hook, fallen),
      y: mix(y, lies.y + (dx / long) * hook, fallen),
      r: mix(MUZZLE, TIP, s) * mix(EVERYDAY / MUZZLE, 1, full),
      out: smooth((s * step * (NODES - 1)) / LEAVES),
    };
  });
}
/**
 * The outline of a tube round `line`, round at its root and at its tip (or cut
 * off there). Each place is moved toward the light by `shift` of its size.
 */
function tube(line: readonly (Node & { shift: number })[], tipped: boolean) {
  const left: Point[] = [],
    right: Point[] = [],
    ways = line.map((_, i) => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(line.length - 1, i + 1)];
      return Math.atan2(b.y - a.y, b.x - a.x);
    }),
    at = ({ x, y, r, shift }: (typeof line)[number], way: number) => ({
      x: x + LIGHT.x * r * shift + Math.cos(way) * r,
      y: y + LIGHT.y * r * shift + Math.sin(way) * r,
    }),
    /** Half a turn round one end, from this side to the other. */
    end = (n: (typeof line)[number], way: number) =>
      Array.from({ length: 7 }, (_, i) =>
        at(n, way - Math.PI / 2 + ((i + 1) / 8) * Math.PI),
      );
  line.forEach((n, i) => {
    left.push(at(n, ways[i] - Math.PI / 2));
    right.unshift(at(n, ways[i] + Math.PI / 2));
  });
  const last = line.length - 1;
  return [
    ...left,
    ...(tipped ? end(line[last], ways[last]) : []),
    ...right,
    ...end(line[0], ways[0] + Math.PI),
  ];
}
/** A soft fold across its lit side, bowed toward the tip. */
function fold(g: Phaser.GameObjects.Graphics, a: Node, b: Node) {
  const way = Math.atan2(b.y - a.y, b.x - a.x),
    // Which of its two sides the light is on.
    lit = -Math.sin(way) * LIGHT.x + Math.cos(way) * LIGHT.y > 0 ? 1 : -1;
  g.lineStyle(2, DREAM.fur[0], 0.32 * a.out).beginPath();
  for (let i = 0; i <= 5; i++) {
    const across = lit * mix(0.9, -0.05, i / 5),
      bow = 0.3 * (1 - across ** 2),
      x = a.x + a.r * (Math.cos(way) * bow - Math.sin(way) * across),
      y = a.y + a.r * (Math.sin(way) * bow + Math.cos(way) * across);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.strokePath();
}
/** `shown` of its nodes, from the root: all of it, or the part over its face. */
function paint(
  g: Phaser.GameObjects.Graphics,
  whole: readonly Node[],
  low: boolean,
  shown = whole.length,
) {
  const line = whole.slice(0, shown),
    tipped = shown === whole.length,
    /** One color of it. On its face it is the face's own: no line, no shade. */
    body = (
      color: number,
      part: (n: Node) => { r: number; shift?: number },
      alpha = 1,
    ) =>
      g.fillStyle(color, alpha).fillPoints(
        tube(
          line.map((n) => ({ ...n, shift: 0, ...part(n) })),
          tipped,
        ),
        true,
      );
  body(DREAM.line, ({ r, out }) => ({ r: r + 2.6 * out }));
  body(DREAM.fur[0], ({ r }) => ({ r }));
  body(DREAM.fur[1], ({ r, out }) => ({
    r: r * mix(1, 0.82, out),
    shift: 0.18 * out,
  }));
  if (!low)
    body(
      DREAM.fur[2],
      ({ r, out }) => ({ r: r * 0.28 * out, shift: 0.46 * out }),
      0.5,
    );
  const last = Math.min(line.length - 1, whole.length - 4);
  for (let i = 7; i < last; i += low ? 6 : 4) fold(g, line[i], line[i + 1]);
  if (!tipped) return;
  // The rosy end of it.
  const tip = line[line.length - 1];
  g.fillStyle(DREAM.rose, 1).fillCircle(tip.x, tip.y, tip.r * 0.62);
  g.fillStyle(DREAM.line, 0.8)
    .fillCircle(tip.x - tip.r * 0.22, tip.y, tip.r * 0.13)
    .fillCircle(tip.x + tip.r * 0.22, tip.y, tip.r * 0.13);
}
/** The trunk over its lane: out of its face, `grown` so far and `fallen` so far. */
export function drawTrunk(
  stage: Stage,
  lane: Lane,
  grown: number,
  fallen: number,
) {
  const { scene } = stage.fx,
    lends = grown > LENDS;
  // The frame it gives its place back, the everyday one is still put away: it
  // is drawn that once more, so there is never a frame without a trunk.
  if (!lends && !isLent(scene, SNOOZAKU_TRUNK)) return;
  const root = rootOf(stage),
    line = trunkLine(
      root,
      lane,
      Math.max(grown, LENDS),
      fallen,
      0.05 * Math.sin(stage.sway * 9),
    ),
    // In front of its face, or behind its head when it looks away.
    ground = stage.boss.y + SNOOZAKU_FEET + (root.behind ? -14 : 6);
  // It is its own trunk that grew: there is only ever one.
  if (lends)
    for (const part of [SNOOZAKU_TRUNK, SNOOZAKU_TIP_LIGHT])
      lendPart(scene, part);
  if (fallen < 1) return stage.stand(ground, (g) => paint(g, line, stage.low));
  // Fallen, it lies on the floor, under whoever it struck, and comes up over
  // its own face at the root.
  paint(stage.fx.floorSolid, line, stage.low);
  const long = Math.hypot(lane.tx - lane.x, lane.ty - lane.y) || 1,
    over =
      Math.ceil((LIFTS / (long * Math.max(grown, LENDS))) * (NODES - 1)) + 1;
  if (!root.behind)
    stage.stand(ground, (g) =>
      paint(g, line, stage.low, Math.min(over, line.length)),
    );
}
