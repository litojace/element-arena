/**
 * The ground shaking (owner, 31 Dec: "những lúc động đất thấy có đất cát
 * rung rinh mà tiếng nghe ko giống động đất"): a growl that swells up to the
 * picture's jolt and dies with its dust, and the pebbles and sand it shakes
 * loose. One size a place: far off, underfoot, or the whole mountain. A blow
 * that lands, a wave or a shout shakes the camera too, and has its own sound.
 */
import type { NoiseLayer } from "../../../sfx";
import { fromDb } from "../../../sfx-recipes";
import type { CueSpec } from "./cue";

/** How long each takes to swell up to its full strength (ms): where the
 *  picture's jolt goes, so a cue starts this much before it. */
export const QUAKE_JOLT_MS = {
  quakeFar: 600,
  quake: 350,
  quakeBig: 400,
} as const;

/** The growl alone, in and out of `hz`. */
const growl = (hz: number, level: number): CueSpec["recipe"] => ({
  gain: fromDb(0),
  layers: [
    {
      noise: true,
      length: 1.6,
      attack: 0.4,
      hold: 0.3,
      level,
      flutter: { rate: 9, depth: 0.5 },
      filter: { type: "bandpass", from: hz, to: hz * 0.7, q: 0.8 },
    } satisfies NoiseLayer,
  ],
});

export const QUAKE_CUES = {
  // The mountain grumbles, a long way off.
  quakeFar: { recording: "story-quake-far", recipe: growl(280, 0.3) },
  // Underfoot: pebbles hop.
  quake: { recording: "story-quake", recipe: growl(320, 0.4) },
  // The mountain shakes.
  quakeBig: { recording: "story-quake-big", recipe: growl(380, 0.5) },
} satisfies Record<string, CueSpec>;
