/**
 * The knockout finishes' sounds (skins/knockout-fx.ts says when each plays):
 * recordings (sound-files.ts), each with the recipe that plays where
 * its file can't be had. They sit under the knockout's own hit.
 */
import { heardAt, type SoundCall, type SoundView } from "../battle-sounds";
import type { SfxRecipe } from "../sfx";
import { fromDb } from "../sfx-recipes";
import type { FinishSoundId } from "./sound-files";

export const FINISH_RECIPES: Record<FinishSoundId, SfxRecipe> = {
  // A dull thump with cloth over it.
  "story-finish-boulder": {
    gain: fromDb(11.4),
    layers: [
      { tone: "sine", from: 170, to: 55, length: 0.28, level: 0.4 },
      {
        noise: true,
        length: 0.22,
        attack: 0.005,
        level: 0.3,
        filter: { type: "lowpass", from: 1100, to: 260, q: 0.7 },
      },
    ],
  },
  // A round bubble coming up.
  "story-finish-bubble": {
    gain: fromDb(-1),
    layers: [
      {
        tone: "sine",
        from: 380,
        to: 760,
        length: 0.3,
        attack: 0.03,
        level: 0.2,
      },
    ],
  },
  // It pops.
  "story-finish-pop": {
    gain: fromDb(6.3),
    layers: [
      {
        tone: "sine",
        from: 900,
        to: 480,
        length: 0.09,
        attack: 0.004,
        level: 0.26,
      },
    ],
  },
};
/** While others still fight, a finish stays under their skills. */
const SMALL_VOLUME = 0.45;

/** A finish's sound at `spot`, `small` while others still fight. */
export function finishCall(
  sound: FinishSoundId,
  spot: { x: number; y: number },
  view: SoundView,
  small: boolean,
): SoundCall {
  const { pan, near } = heardAt(spot, view);
  return {
    recipe: FINISH_RECIPES[sound],
    key: `finish:${sound}`,
    gap: 0.08,
    volume: (small ? SMALL_VOLUME : 1) * near,
    pan,
    priority: small ? 1 : 2,
    // Beside the skills, not under them: an ultimate that wins the round
    // holds the small sounds down just as its knockout's finish plays.
    lane: "skills",
    vary: false,
  };
}
