// Snoozaku's anger, chapter by chapter: dozing, then one eye open, then wide
// awake and bristling, its dream clouds turned to storm. Looks only: an
// attack's own pose takes over from the moment it winds up.
import { smooth } from "../kit/color";
import { grown, roaring } from "../kit/ladder";
import type { SnoozakuCue, SnoozakuPose } from "../../boss-snoozaku";
import type { SnoozakuCloud } from "./skeleton";

export interface SnoozakuTemper {
  /** Brings a calm pose to the chapter's temper. */
  settle(pose: SnoozakuPose, cue: SnoozakuCue & { gilded?: boolean }): void;
  /** Where a storm cloud hovers, or null while it is a dream cloud. */
  hover(
    cloud: number,
    phase: number,
    turned: number,
    clock: number,
  ): (Hover & { gathered: number }) | null;
  /** The light that flickers in a dream cloud once it turns to storm. */
  charge(cloud: number, phase: number, clock: number): SnoozakuCloud | null;
}

/** A place, from the floor under its middle. */
export interface Hover {
  x: number;
  y: number;
}

/** Its resting looks in each chapter, by the calm one they replace. */
const FACES: Record<
  number,
  Partial<Record<SnoozakuPose["expr"], SnoozakuPose["expr"]>>
> = {
  2: { idle: "annoyed" },
  3: { idle: "furious", glare: "furious" },
};
const MOUTHS: Record<
  number,
  Partial<Record<SnoozakuPose["mouth"], SnoozakuPose["mouth"]>>
> = { 2: { smile: "pout" }, 3: { smile: "snarl" } };
/** Its eyes as it roars into each chapter, and how long that takes. */
const ROARS: Record<number, SnoozakuPose["expr"]> = {
  2: "annoyed",
  3: "furious",
};
const ROAR = 1.3;
/** Ears back (radians), the cap slipped and askew, the head low, the tail's beat. */
const POSTURE: Record<
  number,
  { ears: number; slip: number; askew: number; low: number; beat: number }
> = {
  2: { ears: 0.32, slip: 2, askew: 0.1, low: 2, beat: 2.4 },
  3: { ears: 0.75, slip: 5, askew: 0.2, low: 5, beat: 4 },
};

/** Is it only dozing off, as it does now and then when nothing is on? */
const dozing = (P: SnoozakuPose, c: SnoozakuCue) =>
  P.expr === "closed" && P.mouth === "sleep" && !c.windKind && !c.dead;

function settle(P: SnoozakuPose, c: SnoozakuCue & { gilded?: boolean }) {
  P.gilt = c.gilded;
  const phase = Math.round(c.phase),
    at = POSTURE[phase],
    live = !c.reduced && !c.dead;
  P.turned = c.reduced ? 1 : smooth(0.05, 0.7, c.roarAge);
  P.stir = live && !!c.lavish;
  // The pompom swings after the cap, and the tail keeps time.
  P.swing = live ? 0.13 * Math.sin(c.time * 1.3 - 0.9) + P.cap * 0.6 : 0;
  P.wag = live ? 0.5 * Math.sin(c.time * 1.1) : 0;
  if (!at || c.dead) return;
  if (dozing(P, c)) {
    // Too cross to nod off.
    P.expr = "idle";
    P.mouth = "smile";
    P.zz = 0;
    P.nod -= 0.08;
  }
  P.expr = FACES[phase]?.[P.expr] ?? P.expr;
  P.mouth = MOUTHS[phase]?.[P.mouth] ?? P.mouth;
  const roar = roaring(ROARS, phase, c.roarAge, P.mouth === "open", ROAR);
  if (roar && !c.stagger) [P.expr, P.mouth] = [roar, "roar"];
  if (c.stagger) return;
  const has = (of: (rung: typeof at) => number) =>
    grown(POSTURE, phase, P.turned!, of);
  P.ears = has((at) => at.ears);
  P.slip = has((at) => at.slip);
  P.cap += has((at) => at.askew);
  const rest =
    (1 - smooth(0, 0.25, Math.max(c.windup, c.hurt))) *
    smooth(0.5, 0.9, c.castAge) *
    (c.exposed ? 0 : 1);
  P.headUp -= has((at) => at.low) * rest;
  if (live)
    P.wag =
      (phase === 2 ? 1 - P.turned : 0) * P.wag +
      has((at) => Math.tanh(2 * Math.sin(c.time * at.beat))) * rest;
}

/** Where the storm gathers: at its sides, clear of its legs and its face. */
const STORM: Hover[] = [
  { x: -142, y: -44 },
  { x: 132, y: -186 },
  { x: -134, y: -168 },
  { x: 142, y: -36 },
  // Level with its trunk, and well out past it.
  { x: 172, y: -112 },
];
const stormy = (cloud: number, phase: number) =>
  phase === 3 || (phase === 2 && cloud === 0);

/** Seconds from one spark in a cloud to its next, and how long one lasts. */
const EVERY = 2.6,
  LASTS = 0.6;
export const TEMPER = {
  settle,
  hover(cloud, phase, turned, clock) {
    if (!stormy(cloud, phase)) return null;
    const { x, y } = STORM[cloud],
      drift = clock * 0.7 + cloud * 1.9;
    return {
      x: x + Math.sin(drift) * 9,
      y: y + Math.sin(drift * 1.6) * 6,
      // The first has been there since the chapter before.
      gathered: phase === 3 && cloud === 0 ? 1 : turned,
    };
  },
  charge(cloud: number, phase: number, clock: number) {
    if (phase < 2 || (phase === 2 && cloud > 0)) return null;
    const u = ((clock / EVERY + cloud * 0.37) % 1) * EVERY;
    if (u > LASTS) return null;
    const alpha = smooth(0, 0.16, u) * (1 - smooth(0.22, LASTS, u));
    return { piece: "spark", alpha };
  },
  /** A cloud as the chapter has it, crossing over from the one before. */
  clouds(i: number, phase: number, turned: number): SnoozakuCloud[] {
    const calm = `cloud_${i % 2}`,
      storm = `storm_${i % 2}`;
    if (!stormy(i, phase)) return [{ piece: calm, alpha: 1 }];
    const was = phase === 3 && i === 0;
    if (was || turned >= 1) return [{ piece: storm, alpha: 1 }];
    return [
      { piece: calm, alpha: 1 - turned },
      { piece: storm, alpha: turned },
    ];
  },
} satisfies SnoozakuTemper & {
  clouds(i: number, phase: number, turned: number): SnoozakuCloud[];
};
