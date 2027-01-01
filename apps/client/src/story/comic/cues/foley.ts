/**
 * Sounds of what a panel shows, small and close: steps, somebody sitting
 * down, a card turned over. Any comic may play them. Each has several takes
 * and plays a little different every time, so a walk is not a machine. Their
 * recipes' gains set their level: about the words' pops, clear of the place
 * behind them.
 */
import type { NoiseLayer, SfxRecipe } from "../../../sfx";
import { fromDb } from "../../../sfx-recipes";
import type { CueSpec } from "./cue";

/** Something soft or gritty touched: a short burst of noise. */
const touch = (
  from: number,
  to: number,
  length: number,
  more: Partial<NoiseLayer> = {},
): NoiseLayer => ({
  noise: true,
  length,
  attack: 0.006,
  level: 0.2,
  filter: { type: "bandpass", from, to, q: 0.9 },
  ...more,
});
const recipe = (db: number, ...layers: SfxRecipe["layers"]): SfxRecipe => ({
  gain: fromDb(db),
  layers,
});

export const FOLEY_CUES = {
  // A paw on soft ground.
  stepGround: {
    recording: "story-step-ground-1",
    takes: ["story-step-ground-2", "story-step-ground-3"],
    recipe: recipe(10, touch(900, 500, 0.12)),
    vary: true,
  },
  // A paw on stone.
  stepStone: {
    recording: "story-step-stone-1",
    takes: ["story-step-stone-2", "story-step-stone-3"],
    recipe: recipe(9, touch(1900, 1100, 0.09)),
    vary: true,
  },
  // A paw on planks.
  stepPlanks: {
    recording: "story-step-planks-1",
    takes: ["story-step-planks-2", "story-step-planks-3"],
    recipe: recipe(11, touch(700, 400, 0.1)),
    vary: true,
  },
  // Somebody sits down: the ground gives, fur settles.
  sitDown: {
    recording: "story-sit-1",
    takes: ["story-sit-2"],
    recipe: recipe(9, touch(600, 350, 0.3, { attack: 0.03 })),
    vary: true,
  },
  // Lands from a leap.
  touchDown: {
    recording: "story-land-1",
    takes: ["story-land-2"],
    recipe: recipe(11, touch(700, 350, 0.2)),
    vary: true,
  },
  // One stone comes down on stone.
  stoneLands: {
    recording: "story-stone-lands-1",
    takes: ["story-stone-lands-2"],
    recipe: recipe(10, touch(1300, 600, 0.18)),
    vary: true,
  },
  // A paw set on wood.
  pawOnWood: {
    recording: "story-paw-on-wood-1",
    takes: ["story-paw-on-wood-2"],
    recipe: recipe(11.5, touch(800, 500, 0.08)),
    vary: true,
  },
  // A card or a letter turned over.
  cardTurn: {
    recording: "story-card-1",
    takes: ["story-card-2"],
    recipe: recipe(3, touch(2600, 3400, 0.3, { attack: 0.08 })),
    vary: true,
  },
  // Cloth, or a body turning round.
  clothStir: {
    recording: "story-cloth-1",
    takes: ["story-cloth-2"],
    recipe: recipe(3.5, touch(1200, 900, 0.35, { attack: 0.1 })),
    vary: true,
  },
  // Feet into shallow water.
  paddle: {
    recording: "story-paddle-1",
    takes: ["story-paddle-2"],
    recipe: recipe(5.5, touch(1500, 2400, 0.22, { attack: 0.02 })),
    vary: true,
  },
  // A few leaves stir.
  leavesStir: {
    recording: "story-rustle-1",
    takes: ["story-rustle-2"],
    recipe: recipe(1, touch(3200, 4200, 0.35, { attack: 0.1 })),
    vary: true,
  },
} satisfies Record<string, CueSpec>;
