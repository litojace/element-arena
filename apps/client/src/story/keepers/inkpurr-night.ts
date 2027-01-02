/**
 * The night over the Lantern Yard in "Lights On" (docs/story/chapter-3.md):
 * once its lanterns are out, the floor, the house and the garden go dark, and
 * the one light is the one carried. It comes and goes over the same moment,
 * from however dark it is, and a fight begun anew begins without it.
 */
import type Phaser from "phaser";
import { smoothstep } from "../../animation/fade-curves";
import { stageOn } from "../../raid-piece-stage";

type G = Phaser.GameObjects.Graphics;

const NIGHT = 0x04061a;
/** How dark the floor gets, and how long that takes (s). */
const DARK = 0.58;
export const DARK_IN = 1.2;

/** How far it has come (s, of DARK_IN), and the clocks it was last seen at. */
interface Night {
  come: number;
  clock: number;
  fight: number;
}
const nights = new WeakMap<object, Night>();

/** How much of the night is over the yard `key` draws (0 to 1). */
export const nightOver = (key: object) =>
  smoothstep(0, DARK_IN, nights.get(key)?.come ?? 0);

/** On to this frame: `clock` the drawing's own, `fight` the fight's (s). */
export function followNight(
  key: object,
  dark: boolean,
  clock: number,
  fight: number,
) {
  const last = nights.get(key),
    // The fight's own clock went back: another fight.
    same = last && fight >= last.fight ? last : undefined,
    passed = same ? Math.max(0, clock - same.clock) : 0,
    come = (same?.come ?? 0) + (dark ? passed : -passed);
  nights.set(key, {
    come: Math.min(DARK_IN, Math.max(0, come)),
    clock,
    fight,
  });
  return nightOver(key);
}

/** The house's paper screens, by their height (raid_lantern_yard/plan.py). */
const SCREENS = { top: -122, foot: -48 };
const TALL = SCREENS.foot - SCREENS.top;
/** Its pale gravel and walls take more of the dark than the slate does. */
const OUTSIDE = 1.35;
/** The screens stay lit. */
const PAPER = 0.5;
type Strip = readonly [
  x: number,
  y: number,
  wide: number,
  tall: number,
  share: number,
];
/** All a camera can show, each place in one strip and never in two. */
export const STRIPS: readonly Strip[] = [
  [0, 0, 1600, 900, 1],
  [-1000, -700, 3600, 700 + SCREENS.top, OUTSIDE],
  [-1000, SCREENS.top, 938, TALL, OUTSIDE],
  [-62, SCREENS.top, 732, TALL, PAPER],
  [670, SCREENS.top, 260, TALL, OUTSIDE],
  [930, SCREENS.top, 732, TALL, PAPER],
  [1662, SCREENS.top, 938, TALL, OUTSIDE],
  [-1000, SCREENS.foot, 3600, -SCREENS.foot, OUTSIDE],
  [-1000, 0, 1000, 900, OUTSIDE],
  [1600, 0, 1000, 900, OUTSIDE],
  [-1000, 900, 3600, 700, OUTSIDE],
];

/** This frame's night over the yard. */
export function drawNight(g: G, dark: boolean, clock: number, fight: number) {
  const over = DARK * followNight(g, dark, clock, fight);
  if (over <= 0) return;
  const lines = stageOn(g, "arena-pieces:story-night", g.depth - 0.0008)?.lines;
  for (const [x, y, wide, tall, share] of STRIPS)
    lines?.fillStyle(NIGHT, over * share).fillRect(x, y, wide, tall);
}
