// Snoozaku's own trunk, grown as long as its lane: one tube of its violet
// fur out of its face, thick at the root, ringed all along, its tip curled.
import type Phaser from "phaser";
import { lendPart, type Root, rootOfPart } from "../../boss-lent-parts";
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
/** A place on its middle line, on the screen, and how thick it is there. */
export interface Node {
  x: number;
  y: number;
  r: number;
}
const NODES = 26;
/** How long it is standing: a share of its lane. */
const STANDS = 0.66;
/** Its thickness at the root and at the tip: shares of the lane's half width. */
const ROOT = 0.56,
  TIP = 0.3;
/** On its face it is as thin as its everyday trunk, and swells this soon (px). */
const FACE = 11,
  SWELLS = 75;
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
    step = (long * STANDS * grown) / (NODES - 1);
  let { x, y } = root;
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
          root.x + (dx / long) * along,
          lane.x + (dx / long) * along,
          down,
        ),
        y: mix(
          root.y + (dy / long) * along,
          lane.y + (dy / long) * along,
          down,
        ),
      };
    return {
      x: mix(x, lies.x - (dy / long) * hook, fallen),
      y: mix(y, lies.y + (dx / long) * hook, fallen),
      r:
        mix(
          FACE,
          lane.radius * mix(ROOT, TIP, smooth(s * 1.15)) * mix(1, 1.18, fallen),
          smooth(along / SWELLS),
        ) * smooth(grown * 2),
    };
  });
}
/** The outline of a tube round `line`: its tip round, or cut off with the root. */
function tube(
  line: readonly Node[],
  thick: number,
  shift: number,
  tipped: boolean,
) {
  const left: Node[] = [],
    right: Node[] = [];
  let way = 0;
  line.forEach((n, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)];
    way = Math.atan2(b.y - a.y, b.x - a.x);
    const r = n.r * thick,
      x = n.x + LIGHT.x * n.r * shift,
      y = n.y + LIGHT.y * n.r * shift;
    left.push({ x: x + Math.sin(way) * r, y: y - Math.cos(way) * r, r });
    right.push({ x: x - Math.sin(way) * r, y: y + Math.cos(way) * r, r });
  });
  const tip = line[line.length - 1],
    r = tip.r * thick,
    cap = Array.from({ length: tipped ? 7 : 0 }, (_, i) => {
      const a = way - Math.PI / 2 + ((i + 1) / 8) * Math.PI;
      return {
        x: tip.x + LIGHT.x * tip.r * shift + Math.cos(a) * r,
        y: tip.y + LIGHT.y * tip.r * shift + Math.sin(a) * r,
      };
    });
  return [...left, ...cap, ...right.reverse()];
}
/** One soft ring across it, bowed toward the tip. */
function ring(g: Phaser.GameObjects.Graphics, a: Node, b: Node, alpha: number) {
  const way = Math.atan2(b.y - a.y, b.x - a.x);
  g.lineStyle(2.4, DREAM.fur[0], alpha).beginPath();
  for (let i = 0; i <= 6; i++) {
    const across = (i / 6) * 2 - 1,
      bow = 0.3 * (1 - across ** 2),
      x = a.x + a.r * (Math.cos(way) * bow - Math.sin(way) * across * 0.93),
      y = a.y + a.r * (Math.sin(way) * bow + Math.cos(way) * across * 0.93);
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
    inked = line.map((n) => ({ ...n, r: n.r + 2.6 })),
    body = (color: number, thick: number, shift: number, alpha = 1) =>
      g
        .fillStyle(color, alpha)
        .fillPoints(tube(line, thick, shift, tipped), true);
  g.fillStyle(DREAM.line, 1).fillPoints(tube(inked, 1, 0, tipped), true);
  body(DREAM.fur[0], 1, 0);
  body(DREAM.fur[1], 0.82, 0.18);
  if (!low) body(DREAM.fur[2], 0.3, 0.46, 0.6);
  for (
    let i = 4;
    i < Math.min(line.length - 1, whole.length - 3);
    i += low ? 4 : 2
  )
    ring(g, line[i], line[i + 1], 0.5);
  if (!tipped) return;
  // The rosy end of it.
  const tip = line[line.length - 1];
  g.fillStyle(DREAM.rose, 1).fillCircle(tip.x, tip.y, tip.r * 0.62);
  g.fillStyle(DREAM.line, 0.8)
    .fillCircle(tip.x - tip.r * 0.22, tip.y, tip.r * 0.13)
    .fillCircle(tip.x + tip.r * 0.22, tip.y, tip.r * 0.13);
}
/** Less of it than this, and its everyday trunk is there too. */
const LENDS = 0.1;
/** The trunk over its lane: out of its face, `grown` so far and `fallen` so far. */
export function drawTrunk(
  stage: Stage,
  lane: Lane,
  grown: number,
  fallen: number,
) {
  if (grown <= 0.04) return;
  const { scene } = stage.fx,
    root = rootOf(stage),
    line = trunkLine(
      root,
      lane,
      grown,
      fallen,
      0.05 * Math.sin(stage.sway * 9),
    ),
    // In front of its face, or behind its head when it looks away.
    ground = stage.boss.y + SNOOZAKU_FEET + (root.behind ? -14 : 6);
  // It is its own trunk that grew: there is only ever one.
  if (grown > LENDS)
    for (const part of [SNOOZAKU_TRUNK, SNOOZAKU_TIP_LIGHT])
      lendPart(scene, part);
  if (fallen < 1) return stage.stand(ground, (g) => paint(g, line, stage.low));
  // Fallen, it lies on the floor, under whoever it struck, and comes up over
  // its own face at the root.
  paint(stage.fx.floorSolid, line, stage.low);
  const long = Math.hypot(lane.tx - lane.x, lane.ty - lane.y) || 1,
    over = Math.ceil((LIFTS / (long * grown)) * (NODES - 1)) + 1;
  if (!root.behind)
    stage.stand(ground, (g) =>
      paint(g, line, stage.low, Math.min(over, line.length)),
    );
}
