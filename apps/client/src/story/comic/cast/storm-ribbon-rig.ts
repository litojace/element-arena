/**
 * The Storm Twins' ribbon drawn in a comic, in the fight's own colors
 * (story/keepers/storm-twins-fx.ts): gold from Fizz's side, on the left in
 * every panel, blue from Crackle's. Taut as a rope; about to snap
 * (`focus`, storm-ribbon-fray.ts); or slack in a loose loop (`happy`).
 * `light` brightens it.
 */
import type Phaser from "phaser";
import type { Mood } from "../../../creature-design";
import { RIBBON_COLORS } from "../../keepers/storm-twins-fx";
import type { ComicRig, RigMaker } from "./guest";
import { paintFraying, type RibbonPoint } from "./storm-ribbon-fray";

/** Half its length, rig units: its cell holds it with its light. A panel
 *  draws it as wide as its twins stand apart (PanelSpot.width). */
const HALF = 92;
const POINTS = 40;
/** How low a slack ribbon hangs, and how far a taut one trembles. */
const SLACK = 46;
const TREMBLE = 1.6;
/** About to snap, each end rises this far under its twin's bell, over this
 *  part of its length: it hangs below their mouths, its ends out of sight. */
const LIFT = 12;
const LIFTED = 0.1;

/**
 * Its line, end to end, at `time` (s): hung by `slack` (0 taut, 1 loose),
 * `wide` times its own length.
 */
export function ribbonLine(
  slack: number,
  time: number,
  wide = 1,
): RibbonPoint[] {
  return Array.from({ length: POINTS + 1 }, (_, i) => {
    const u = i / POINTS;
    // Still where a twin holds it, loosest in the middle.
    const free = 4 * u * (1 - u);
    const wave =
      Math.sin(u * 9 - time * 5) * TREMBLE * (1 - slack) +
      Math.sin(u * 4 - time * 1.4) * 4 * slack;
    return {
      x: wide * HALF * (2 * u - 1),
      y: free * (SLACK * slack + wave),
    };
  });
}

/** `line` with both its ends drawn up under the bells that hold it. */
export const heldUp = (line: readonly RibbonPoint[]): RibbonPoint[] =>
  line.map(({ x, y }, i) => {
    const u = i / (line.length - 1);
    const near = Math.max(0, 1 - Math.min(u, 1 - u) / LIFTED);
    return { x, y: y - LIFT * near ** 2 };
  });

function paintRibbon(
  g: Phaser.GameObjects.Graphics,
  mood: Mood | undefined,
  light: number,
  time: number,
  wide: number,
) {
  const strained = mood === "focus";
  const hung = ribbonLine(mood === "happy" ? 1 : 0, time, wide);
  const line = strained ? heldUp(hung) : hung;
  const middle = POINTS / 2;
  const halves = [
    { part: line.slice(0, middle + 1), color: RIBBON_COLORS.fizz },
    { part: line.slice(middle), color: RIBBON_COLORS.crackle },
  ];
  g.clear();
  // Its light: wide and soft first, so it fades out toward its edge.
  if (light > 0)
    for (const [width, alpha] of [
      [26, 0.12],
      [17, 0.2],
    ])
      for (const { part, color } of halves)
        g.lineStyle(width, color, alpha * light).strokePoints(part, false);
  if (strained) {
    paintFraying(g, line, light, time);
    return;
  }
  g.lineStyle(9, RIBBON_COLORS.ink, 1).strokePoints(line, false);
  for (const { part, color } of halves)
    g.lineStyle(5, color, 1).strokePoints(part, false);
  g.lineStyle(1.8, 0xffffff, 0.35 + 0.65 * light).strokePoints(line, false);
}

export const makeRibbon: RigMaker = (scene, depth): ComicRig => {
  const layer = scene.add.graphics().setDepth(depth);
  return {
    trigger: () => {},
    render({ order, mood, wide = 1 }, x, y, now, scale, alpha) {
      layer.setPosition(x, y).setScale(scale).setAlpha(alpha);
      paintRibbon(layer, mood, order.light ?? 0, now / 1000, wide);
    },
    destroy: () => layer.destroy(),
  };
};
