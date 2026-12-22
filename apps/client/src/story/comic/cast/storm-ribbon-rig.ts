/**
 * The Storm Twins' ribbon drawn in a comic, in the fight's own colors
 * (story/keepers/storm-twins-fx.ts): gold from Fizz's side, on the left in
 * every panel, blue from Crackle's. Taut as a rope; fraying, strands snapping and knitting again
 * (`focus`); or slack in a loose loop (`happy`). `light` brightens it.
 */
import type Phaser from "phaser";
import type { Mood } from "../../../creature-design";
import { RIBBON_COLORS } from "../../keepers/storm-twins-fx";
import type { ComicRig, RigMaker } from "./guest";

/** Half its length, rig units: its cell holds it with its light. A panel
 *  draws it as wide as its twins stand apart (PanelSpot.width). */
const HALF = 92;
const POINTS = 32;
/** How low a slack ribbon hangs, and how far a taut one trembles. */
const SLACK = 46;
const TREMBLE = 1.6;
/** Loose strands along a fraying one, and how long one snaps and knits, s. */
const STRANDS = 7;
const KNITS = 0.9;

export interface RibbonPoint {
  x: number;
  y: number;
}

/** Its line, end to end, at `time` (s): hung by `slack` (0 taut, 1 loose). */
export function ribbonLine(slack: number, time: number): RibbonPoint[] {
  return Array.from({ length: POINTS + 1 }, (_, i) => {
    const u = i / POINTS;
    // Still where a twin holds it, loosest in the middle.
    const free = 4 * u * (1 - u);
    const wave =
      Math.sin(u * 9 - time * 5) * TREMBLE * (1 - slack) +
      Math.sin(u * 4 - time * 1.4) * 4 * slack;
    return { x: -HALF + 2 * HALF * u, y: free * (SLACK * slack + wave) };
  });
}

/** How whole strand `i` is at `time`: it parts, then knits, never in a blink. */
export function strandAt(i: number, time: number): number {
  const k = (time / KNITS + i * 0.37) % 1;
  return 0.5 - 0.5 * Math.cos(k * Math.PI * 2);
}

function strands(
  g: Phaser.GameObjects.Graphics,
  line: readonly RibbonPoint[],
  time: number,
) {
  for (let i = 0; i < STRANDS; i++) {
    // Most of them about its middle, where it is pulled thinnest.
    const at = Math.round(POINTS * (0.5 + 0.34 * Math.sin(i * 2.4)));
    const { x, y } = line[at];
    const up = i % 2 ? 1 : -1;
    const off = 5 + 11 * strandAt(i, time);
    const color = x < 0 ? RIBBON_COLORS.fizz : RIBBON_COLORS.crackle;
    const curl = [
      { x: x - 9, y },
      { x: x - 3, y: y + up * off * 0.55 },
      { x: x + 4, y: y + up * off },
    ];
    g.lineStyle(4, RIBBON_COLORS.ink, 0.75).strokePoints(curl, false);
    g.lineStyle(2, color, 1).strokePoints(curl, false);
  }
}

function paintRibbon(
  g: Phaser.GameObjects.Graphics,
  mood: Mood | undefined,
  light: number,
  time: number,
) {
  const line = ribbonLine(mood === "happy" ? 1 : 0, time);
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
  g.lineStyle(9, RIBBON_COLORS.ink, 1).strokePoints(line, false);
  for (const { part, color } of halves)
    g.lineStyle(5, color, 1).strokePoints(part, false);
  g.lineStyle(1.8, 0xffffff, 0.35 + 0.65 * light).strokePoints(line, false);
  if (mood === "focus") strands(g, line, time);
}

export const makeRibbon: RigMaker = (scene, depth): ComicRig => {
  const layer = scene.add.graphics().setDepth(depth);
  return {
    trigger: () => {},
    render({ order, mood, wide = 1 }, x, y, now, scale, alpha) {
      layer
        .setPosition(x, y)
        .setScale(scale * wide, scale)
        .setAlpha(alpha);
      paintRibbon(layer, mood, order.light ?? 0, now / 1000);
    },
    destroy: () => layer.destroy(),
  };
};
