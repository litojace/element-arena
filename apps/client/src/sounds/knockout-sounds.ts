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
  }, // A wet flop.
  "story-finish-splat": {
    gain: fromDb(13.6),
    layers: [
      {
        noise: true,
        length: 0.24,
        attack: 0.006,
        level: 0.3,
        filter: { type: "bandpass", from: 1400, to: 420, q: 1.1 },
      },
    ],
  },
  // One small mew, up and down, and a second.
  "story-finish-mew": {
    gain: fromDb(2.4),
    layers: [
      {
        tone: "triangle",
        from: 860,
        to: 1060,
        length: 0.24,
        attack: 0.03,
        level: 0.2,
      },
      {
        tone: "triangle",
        from: 1240,
        to: 980,
        length: 0.28,
        attack: 0.03,
        level: 0.14,
        at: 0.2,
      },
    ],
  },
  // A small bell runs up.
  "story-finish-curtain": {
    gain: fromDb(1.2),
    layers: [523, 659, 784, 1047].map((hz, i) => ({
      tone: "sine" as const,
      from: hz,
      to: hz,
      length: 0.4,
      attack: 0.004,
      level: 0.16,
      at: 0.085 * i,
    })),
  },
  // Three soft pats on boards.
  "story-finish-roses": {
    gain: fromDb(14.5),
    layers: [0, 0.07, 0.14].map((at) => ({
      noise: true as const,
      length: 0.09,
      attack: 0.004,
      level: 0.2,
      at,
      filter: { type: "lowpass" as const, from: 1500, to: 500, q: 0.7 },
    })),
  },
  // One breath of air.
  "story-finish-blow": {
    gain: fromDb(8.1),
    layers: [
      {
        noise: true,
        length: 0.42,
        attack: 0.14,
        level: 0.24,
        filter: { type: "bandpass", from: 1800, to: 900, q: 0.6 },
      },
    ],
  },
  // One small snore.
  "story-finish-snore": {
    gain: fromDb(9.7),
    layers: [
      {
        noise: true,
        length: 0.32,
        attack: 0.12,
        level: 0.24,
        filter: { type: "bandpass", from: 500, to: 900, q: 1.4 },
      },
    ],
  },
  // One crackle.
  "story-finish-zap": {
    gain: fromDb(8.3),
    layers: [
      {
        noise: true,
        length: 0.12,
        attack: 0.002,
        level: 0.26,
        filter: { type: "highpass", from: 2600, to: 1500, q: 0.7 },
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
