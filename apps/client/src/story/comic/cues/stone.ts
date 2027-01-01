/**
 * Terradon's stone coming off it (owner, 31 Dec: "lúc rùa rả đá xuống hiện ra
 * có âm thanh rã đất đá nữa"): one short sound for each thing seen, which
 * stone-sounds.ts plays on the picture's own times. Many go at once, so none
 * keeps the next away (`gap: 0`).
 */
import type { NoiseLayer } from "../../../sfx";
import { fromDb } from "../../../sfx-recipes";
import type { CueSpec } from "./cue";

/** Stone or earth: a burst of noise whose top falls `from` to `to` Hz. */
const stone = (
  db: number,
  from: number,
  to: number,
  length: number,
  attack = 0.002,
): CueSpec["recipe"] => ({
  gain: fromDb(db),
  layers: [
    {
      noise: true,
      length,
      attack,
      level: 0.3,
      filter: { type: "bandpass", from, to, q: 0.9 },
    } satisfies NoiseLayer,
  ],
});

export const STONE_CUES = {
  // A pebble taps on the road.
  stonePebble: {
    recording: "story-stone-pebble-1",
    takes: ["story-stone-pebble-2", "story-stone-pebble-3"],
    recipe: stone(0, 2200, 1500, 0.06),
    gap: 0,
  },
  // The stone splits: one dry crack.
  stoneCrack: {
    recording: "story-stone-crack-1",
    takes: ["story-stone-crack-2", "story-stone-crack-3"],
    recipe: stone(3, 1800, 800, 0.1),
    gap: 0,
  },
  // A piece lets go: earth and stone crumble.
  stoneLoose: {
    recording: "story-stone-loose-1",
    takes: ["story-stone-loose-2", "story-stone-loose-3"],
    recipe: stone(-3, 1400, 800, 0.4, 0.03),
    gap: 0,
  },
  // A piece lands: a heavy knock, its grit running after.
  stoneKnock: {
    recording: "story-stone-knock-1",
    takes: ["story-stone-knock-2", "story-stone-knock-3"],
    recipe: stone(3, 900, 300, 0.25),
    gap: 0,
  },
  // The dust after the last of them.
  stoneDust: {
    recording: "story-stone-dust",
    recipe: stone(-6, 900, 500, 0.6, 0.08),
  },
} satisfies Record<string, CueSpec>;
