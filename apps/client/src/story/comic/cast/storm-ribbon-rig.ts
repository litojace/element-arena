/**
 * The Storm Twins' ribbon drawn in a comic, in the fight's own colors
 * (story/keepers/storm-twins-fx.ts): gold from Fizz's side, on the left in
 * every panel, blue from Crackle's. Taut as a rope; about to snap
 * (`focus`, storm-ribbon-fray.ts); or slack in a loose loop (`happy`). Each
 * end is tied to the wire nearest it at its twin's hem, and bobs with it
 * (ComicActor.tied). `light` brightens it.
 */
import type Phaser from "phaser";
import type { AnyMood } from "../../../creature-design";
import { RIBBON_COLORS } from "../../keepers/storm-twins-fx";
import { stillAt, type PoseOrder } from "../comic-actors";
import type { ComicRig, RigMaker } from "./guest";
import { paintFraying } from "./storm-ribbon-fray";
import { paintBand, type RibbonPoint } from "./storm-ribbon-stroke";
import { hemEnd } from "./storm-twins-pose";

/** Half its length, rig units: its cell holds it with its light. A panel
 *  draws it as wide as its twins stand apart (PanelSpot.width). */
const HALF = 92;
const POINTS = 40;
/** How low a slack ribbon hangs, and how far a taut one trembles. */
const SLACK = 46;
const TREMBLE = 1.6;
/** Half a whole ribbon's thickness, and the dark edge round it. */
const HELD = 2.5;
const EDGE = 2;

/** How far each end is from where a level, still ribbon has it: Fizz's, Crackle's. */
export type RibbonEnds = readonly [fizz: RibbonPoint, crackle: RibbonPoint];
const LEVEL: RibbonEnds = [
  { x: 0, y: 0 },
  { x: 0, y: 0 },
];
/** Where the two wires hold its ends at `time`, tied as `order` says. */
export function tiedEnds(
  { tied, at }: Pick<PoseOrder, "tied" | "at">,
  time: number,
): RibbonEnds {
  if (!tied) return LEVEL;
  const { falls, size } = tied;
  const end = (twin: 0 | 1): RibbonPoint => {
    const now = hemEnd(twin, time),
      still = hemEnd(twin, stillAt(at) / 1000);
    return {
      x: (now.x - still.x) / size,
      y: (now.y - still.y) / size + (twin ? falls / 2 : -falls / 2),
    };
  };
  return [end(0), end(1)];
}

/**
 * Its line, end to end, at `time` (s): hung by `slack` (0 taut, 1 loose),
 * `wide` times its own length, between its two `ends`.
 */
export function ribbonLine(
  slack: number,
  time: number,
  wide = 1,
  [fizz, crackle]: RibbonEnds = LEVEL,
): RibbonPoint[] {
  return Array.from({ length: POINTS + 1 }, (_, i) => {
    const u = i / POINTS;
    // Still where a twin holds it, loosest in the middle.
    const free = 4 * u * (1 - u);
    const wave =
      Math.sin(u * 9 - time * 5) * TREMBLE * (1 - slack) +
      Math.sin(u * 4 - time * 1.4) * 4 * slack;
    return {
      x: wide * HALF * (2 * u - 1) + fizz.x + (crackle.x - fizz.x) * u,
      y: free * (SLACK * slack + wave) + fizz.y + (crackle.y - fizz.y) * u,
    };
  });
}

/**
 * In how many steps its light comes up from each end. (Many faint strokes
 * are lost: a canvas keeps 256 shades, and rounds each away.)
 */
const GLOW_STEPS = 4;
/** How many of its points further on each step goes from gold to blue. */
const TURNS = 3;
/** How wide its light is laid, over and over: soft at its edge. */
const GLOW_WIDTHS = [27, 20, 13];
const GLOW_ALPHA = 0.14;
/**
 * What its light is laid along: each half again and again, a little shorter
 * at its outer end each time, so it fades there too, and turning from gold
 * to blue a little further on. (One stroke a half ended in a straight edge
 * across the backdrop, and met the other in one.)
 */
export function glowParts(line: readonly RibbonPoint[]) {
  const middle = (line.length - 1) / 2;
  return Array.from({ length: GLOW_STEPS }, (_, step) => {
    const turn = middle + Math.round(TURNS * (step - (GLOW_STEPS - 1) / 2));
    return [
      { part: line.slice(step, turn + 1), color: RIBBON_COLORS.fizz },
      {
        part: line.slice(turn, line.length - step),
        color: RIBBON_COLORS.crackle,
      },
    ];
  }).flat();
}

function paintRibbon(
  g: Phaser.GameObjects.Graphics,
  mood: AnyMood | undefined,
  light: number,
  time: number,
  wide: number,
  ends: RibbonEnds,
) {
  const strained = mood === "focus";
  const line = ribbonLine(mood === "happy" ? 1 : 0, time, wide, ends);
  g.clear();
  // Its light: wide and soft first, so it fades out toward its edge.
  if (light > 0)
    for (const width of GLOW_WIDTHS)
      for (const { part, color } of glowParts(line))
        g.lineStyle(
          width,
          color,
          (GLOW_ALPHA * light) / GLOW_STEPS,
        ).strokePoints(part, false);
  if (strained) paintFraying(g, line, light, time);
  else paintBand(g, line, { half: () => HELD, edge: EDGE, light });
}

export const makeRibbon: RigMaker = (scene, depth): ComicRig => {
  const layer = scene.add.graphics().setDepth(depth);
  return {
    trigger: () => {},
    render({ order, mood, wide = 1 }, x, y, now, scale, alpha) {
      layer.setPosition(x, y).setScale(scale).setAlpha(alpha);
      const time = now / 1000;
      const ends = tiedEnds(order, time);
      paintRibbon(layer, mood, order.light ?? 0, time, wide, ends);
    },
    destroy: () => layer.destroy(),
  };
};
