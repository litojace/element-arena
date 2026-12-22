// Prismell's anger, chapter by chapter: pleased with itself, then put out,
// its seams alight, then in a tantrum: its colors turn hot and its crystal
// stands on end. Looks only: an attack's own pose takes over as it winds up.
import type { PrismellCue, PrismellPose } from "../../boss-prismell";
import { lerp, smooth } from "../kit/color";
import { grown, roaring } from "../kit/ladder";

export interface PrismellTemper {
  /** Brings a calm pose to the chapter's temper. */
  settle(pose: PrismellPose, cue: PrismellCue & { gilded?: boolean }): void;
  /** How bright its seams burn, 0-1. */
  seams(phase: number, pose: PrismellPose): number;
}
type Look = PrismellPose["look"];
type Mouth = PrismellPose["mouth"];

/** Its resting looks in each chapter, by the calm one they replace. */
const LOOKS: Record<number, Partial<Record<Look, Look>>> = {
  2: { idle: "annoyed" },
  3: { idle: "furious", glare: "furious" },
};
const MOUTHS: Record<number, Partial<Record<Mouth, Mouth>>> = {
  2: { smile: "pout" },
  3: { smile: "snarl" },
};
/** Its eyes as it roars into each chapter, and how long that takes. */
const ROARS: Record<number, Look> = { 2: "annoyed", 3: "furious" };
const ROAR = 1.2;
/** Feelers laid back (radians), drawn up tall, the shell tipped at you, and how fast it quivers. */
const POSTURE: Record<
  number,
  { feelers: number; tall: number; tip: number; quiver: number }
> = {
  2: { feelers: 0.24, tall: 0.015, tip: 0.03, quiver: 0.05 },
  3: { feelers: 0.5, tall: 0.035, tip: 0.07, quiver: 0.11 },
};
const SEAMS: Record<number, { low: number; high: number; beat: number }> = {
  2: { low: 0.34, high: 0.6, beat: 2 },
  3: { low: 0.55, high: 0.95, beat: 4.6 },
};

/**
 * Its feelers move as a pair, one the mirror of the other. Swaying the same
 * way they looked turned to the side on a face seen straight on.
 */
function mirrorFeelers(P: PrismellPose) {
  const together = (P.antL + P.antR) / 2;
  P.antL -= together;
  P.antR -= together;
}

export const TEMPER: PrismellTemper = {
  settle(P, c) {
    P.gilt = c.gilded;
    const phase = Math.round(c.phase),
      at = POSTURE[phase];
    mirrorFeelers(P);
    if (!at || c.dead) return;
    P.turned = c.reduced ? 1 : smooth(0.05, 0.7, c.roarAge);
    P.look = LOOKS[phase]?.[P.look] ?? P.look;
    P.mouth = MOUTHS[phase]?.[P.mouth] ?? P.mouth;
    P.stir = !c.reduced && !!c.lavish;
    const roar = roaring(ROARS, phase, c.roarAge, P.mouth === "open", ROAR);
    if (roar) [P.look, P.mouth] = [roar, "roar"];
    if (c.stagger || c.exposed) return;
    const rest =
        (1 - smooth(0, 0.25, Math.max(c.windup, c.hurt))) *
        smooth(0.5, 0.9, c.castAge),
      has = (of: (rung: typeof at) => number) =>
        grown(POSTURE, phase, P.turned!, of),
      quiver = P.stir ? has((at) => at.quiver) * Math.sin(c.clock * 9) : 0;
    P.antL += (has((at) => at.feelers) + quiver) * rest;
    P.antR -= (has((at) => at.feelers) + quiver) * rest;
    P.sy += has((at) => at.tall) * rest;
    P.srot += has((at) => at.tip) * rest;
  },
  seams(phase, P) {
    return grown(SEAMS, phase, P.turned ?? 1, ({ low, high, beat }) =>
      lerp(low, high, P.stir ? 0.5 + 0.5 * Math.sin(P.t * beat) : 0.5),
    );
  },
};
