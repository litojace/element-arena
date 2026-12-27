/**
 * Sounds of what a panel shows, small and close: steps, somebody sitting
 * down, a card turned over. And of what a place sounds now and then
 * (soundscapes/places.ts): a bird, a far gull, a frog. Any comic may play
 * them. Each has several takes and plays a little different every time, so
 * a walk is not a machine. Their recipes' gains set their level: under the
 * words' pops, a step or a cloth felt more than heard.
 */
import type { NoiseLayer, SfxRecipe, ToneLayer } from "../../../sfx";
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
/** A creature's note, bending. */
const call = (
  at: number,
  from: number,
  to: number,
  length: number,
  more: Partial<ToneLayer> = {},
): ToneLayer => ({
  tone: "sine",
  at,
  from,
  to,
  length,
  attack: 0.02,
  level: 0.1,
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
    recipe: recipe(5, touch(900, 500, 0.12)),
    vary: true,
  },
  // A paw on stone.
  stepStone: {
    recording: "story-step-stone-1",
    takes: ["story-step-stone-2", "story-step-stone-3"],
    recipe: recipe(4, touch(1900, 1100, 0.09)),
    vary: true,
  },
  // A paw on planks.
  stepPlanks: {
    recording: "story-step-planks-1",
    takes: ["story-step-planks-2", "story-step-planks-3"],
    recipe: recipe(6, touch(700, 400, 0.1)),
    vary: true,
  },
  // Somebody sits down: the ground gives, fur settles.
  sitDown: {
    recording: "story-sit-1",
    takes: ["story-sit-2"],
    recipe: recipe(4, touch(600, 350, 0.3, { attack: 0.03 })),
    vary: true,
  },
  // Lands from a leap.
  touchDown: {
    recording: "story-land-1",
    takes: ["story-land-2"],
    recipe: recipe(6, touch(700, 350, 0.2)),
    vary: true,
  },
  // One stone comes down on stone.
  stoneLands: {
    recording: "story-stone-lands-1",
    takes: ["story-stone-lands-2"],
    recipe: recipe(5, touch(1300, 600, 0.18)),
    vary: true,
  },
  // A paw set on wood.
  pawOnWood: {
    recording: "story-paw-on-wood-1",
    takes: ["story-paw-on-wood-2"],
    recipe: recipe(6.5, touch(800, 500, 0.08)),
    vary: true,
  },
  // A card or a letter turned over.
  cardTurn: {
    recording: "story-card-1",
    takes: ["story-card-2"],
    recipe: recipe(-2, touch(2600, 3400, 0.3, { attack: 0.08 })),
    vary: true,
  },
  // Cloth, or a body turning round.
  clothStir: {
    recording: "story-cloth-1",
    takes: ["story-cloth-2"],
    recipe: recipe(-1.5, touch(1200, 900, 0.35, { attack: 0.1 })),
    vary: true,
  },
  // Feet into shallow water.
  paddle: {
    recording: "story-paddle-1",
    takes: ["story-paddle-2"],
    recipe: recipe(0.5, touch(1500, 2400, 0.22, { attack: 0.02 })),
    vary: true,
  },
  // A few leaves stir.
  leavesStir: {
    recording: "story-rustle-1",
    takes: ["story-rustle-2"],
    recipe: recipe(-4, touch(3200, 4200, 0.35, { attack: 0.1 })),
    vary: true,
  },
  // A small bird, near enough to pick out.
  birdCall: {
    recording: "story-bird-1",
    takes: ["story-bird-2", "story-bird-3"],
    recipe: recipe(
      -10.5,
      call(0, 3400, 4200, 0.12),
      call(0.2, 3900, 3300, 0.14),
      call(0.42, 3500, 4300, 0.12),
    ),
    vary: true,
  },
  // A gull, a long way out.
  farGull: {
    recording: "story-far-gull-1",
    takes: ["story-far-gull-2", "story-far-gull-3"],
    recipe: recipe(
      -9,
      call(0, 1700, 1250, 0.35, { tone: "triangle", attack: 0.09 }),
      call(0.45, 1650, 1200, 0.35, { tone: "triangle", attack: 0.09 }),
    ),
    vary: true,
  },
  // A frog in the reeds.
  reedFrog: {
    recording: "story-reed-frog-1",
    takes: ["story-reed-frog-2", "story-reed-frog-3"],
    recipe: recipe(
      -12,
      call(0, 520, 420, 0.2, {
        tone: "triangle",
        wobble: { rate: 28, depth: 0.1 },
      }),
    ),
    vary: true,
  },
} satisfies Record<string, CueSpec>;
