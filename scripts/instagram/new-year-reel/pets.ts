/**
 * The game's pets at the square (pets/pet-rig.ts moves them): a Sproutling
 * and a Quillpup dance between the friends, hold still while the fuse burns
 * and hop at the burst; a Shellkin slides past tucked in its shell.
 */
import { clamp01, ease, ellipse, hash, type G } from "../christmas-reel/kit";
import { roundShadow } from "../christmas-reel/shadows";
import {
  PET_TRICK_SECONDS,
  type PetTrick,
} from "../../../apps/client/src/pets/pet-rig";
import { makePet, type PetCue } from "./pet";
import { BURST, FUSE, LAUNCH, LEAN, OPENS } from "./story";

/** The pets' clock starts before the opening does. */
const EARLY = Math.ceil(OPENS) + 1;
type Act = [from: number, trick: PetTrick, seconds?: number];

/** What a pet does by itself, from a list of tricks at their moments. */
const cueOf =
  (acts: Act[], flip: boolean) =>
  (clock: number): PetCue => {
    const t = clock - EARLY;
    const act = acts.find(
      ([a, trick, s]) => t >= a && t < a + (s ?? PET_TRICK_SECONDS[trick]),
    );
    return {
      speed: 0,
      flip,
      view: "down",
      trick: act ? act[1] : null,
      trickP: act ? (t - act[0]) / (act[2] ?? PET_TRICK_SECONDS[act[1]]) : 0,
    };
  };
const again = (from: number, trick: PetTrick, n: number): Act[] =>
  Array.from({ length: n }, (_, i) => [
    from + i * (PET_TRICK_SECONDS[trick] + 0.25),
    trick,
  ]);

/** The Shellkin's slide along the front: when, from where to where. */
const SLIDE = { from: 0.5, to: 2.35, x0: -120, x1: 118, foot: 1752 };

export async function makePets() {
  const [leaf, pup, shell] = await Promise.all([
    makePet("pet-sproutling-mint", 11),
    makePet("pet-quillpup-cocoa", 7),
    makePet("pet-shellkin-sandy", 5),
  ]);
  const leafCue = cueOf(
    [
      [-3.4, "dance", 3],
      [-0.4, "dance", 2.9],
      ...again(LAUNCH + 0.35, "hop", 1),
      ...again(BURST + 0.12, "cheer", 6),
    ],
    true,
  );
  const pupCue = cueOf(
    [
      [-3.4, "dance", 3],
      [-0.4, "dance", 2.9],
      [FUSE + 0.12, "shake", 0.8],
      ...again(BURST + 0.22, "hop", 5),
    ],
    false,
  );
  const shellCue = cueOf(
    [
      [SLIDE.from - 0.9, "tuck", SLIDE.to - SLIDE.from + 1.5],
      ...again(BURST + 0.3, "love", 2),
    ],
    true,
  );
  const one = (
    g: G,
    pet: typeof leaf,
    cue: (t: number) => PetCue,
    t: number,
    x: number,
    y: number,
    size: number,
    extra = {},
  ) => {
    roundShadow(g, x, y - size * 0.02, size * 0.33);
    pet.draw(g, t + EARLY, cue, x, y, size, extra);
  };
  return {
    /** Behind the rocket, between Auralynx and Cindrake. */
    back(g: G, t: number) {
      void LEAN;
      one(g, leaf, leafCue, t, 566, 1512, 168);
      one(g, pup, pupCue, t, 668, 1512, 176);
    },
    /** In front, on the left. */
    front(g: G, t: number) {
      const k = clamp01((t - SLIDE.from) / (SLIDE.to - SLIDE.from));
      if (k <= 0) return;
      // It comes in fast and glides to a stop.
      const gone = 1 - (1 - k) ** 2.4;
      const x = SLIDE.x0 + (SLIDE.x1 - SLIDE.x0) * gone;
      const fast = (1 - k) ** 1.4;
      one(g, shell, shellCue, t, x, SLIDE.foot, 210, {
        rot: 0.05 * Math.sin(t * 16) * fast,
      });
      // Snow thrown up in front of it, and the groove it leaves.
      for (let i = 0; i < 16; i++) {
        const age = (t * 3.2 + hash(i, 121)) % 1;
        const a = fast * (1 - age) * ease(t, SLIDE.from, SLIDE.from + 0.1);
        if (a <= 0.02) continue;
        ellipse(
          g,
          x + 74 + 46 * age * hash(i, 122),
          SLIDE.foot - 8 - 54 * age * hash(i, 123) + 40 * age * age,
          3 + 3 * hash(i, 124),
          3 + 3 * hash(i, 124),
          `rgba(248,251,255,${0.9 * a})`,
        );
      }
    },
  };
}
