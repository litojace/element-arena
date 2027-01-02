// The drawings of Fawnfare's legs: each bone a tapered shape with round
// ends, each hoof cloven. A leg is two bones turning about one joint, so each
// bone is two pieces: its dark edge, and its color a line's width smaller. The
// rig lays both edges and then both colors, and the joint is whole at any
// bend: no line across it and no gap.
import { CHAMPION_OUTLINE } from "../../art-outline";
import type { BodyPlan } from "./body-plan";
import { line, n, path, type FawnPalette, type Fills } from "./kit";

/** A bone's half width at a share of its length, top to bottom. */
type Profile = readonly (readonly [along: number, half: number])[];

const PROFILES = {
  /** A forearm: a soft muscle over a slim, knobby knee. */
  foreUpper: [
    [0, 4.9],
    [0.3, 4.4],
    [0.72, 3.1],
    [1, 3.35],
  ],
  foreCannon: [
    [0, 3.35],
    [0.35, 2.55],
    [0.75, 2.4],
    [1, 2.75],
  ],
  /** From the stifle to the hock: full under the haunch, then slim. */
  hindUpper: [
    [0, 6.2],
    [0.3, 5.2],
    [0.72, 3.3],
    [1, 3.35],
  ],
  hindCannon: [
    [0, 3.35],
    [0.35, 2.7],
    [0.75, 2.45],
    [1, 2.75],
  ],
} satisfies Record<string, Profile>;
export type Bone = keyof typeof PROFILES;
export const BONES = Object.keys(PROFILES) as Bone[];

export const boneLength = (plan: BodyPlan, bone: Bone) =>
  ({
    foreUpper: plan.fore.upper,
    foreCannon: plan.fore.cannon,
    hindUpper: plan.hind.upper,
    hindCannon: plan.hind.cannon,
  })[bone];

function halfAt(profile: Profile, at: number) {
  let i = 1;
  while (i < profile.length - 1 && profile[i][0] < at) i++;
  const [a, from] = profile[i - 1],
    [b, to] = profile[i];
  const k = (at - a) / (b - a);
  return from + (to - from) * k * k * (3 - 2 * k);
}

/** A bone from (0, 0) down to (0, `long`), `less` narrower all round. */
function boneShape(bone: Bone, long: number, less: number) {
  const profile = PROFILES[bone];
  const half = (at: number) => halfAt(profile, at) - less;
  const STEPS = 14;
  const right: string[] = [],
    left: string[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const at = i / STEPS;
    right.push(`${n(half(at))} ${n(at * long)}`);
    left.unshift(`${n(-half(at))} ${n(at * long)}`);
  }
  const top = n(half(0)),
    foot = n(half(1));
  return `M${right.join("L")}A${foot} ${foot} 0 0 1 ${left[0]}L${left.slice(1).join("L")}A${top} ${top} 0 0 1 ${right[0]}Z`;
}

/** A bone's dark edge, and its color, which shows the edge round it. */
export const boneEdge = (bone: Bone, long: number, p: FawnPalette) =>
  path(boneShape(bone, long, 0), p.dark);
export const boneColor = (bone: Bone, long: number, f: Fills, far: boolean) =>
  path(
    boneShape(bone, long, CHAMPION_OUTLINE / 2),
    bone.endsWith("Upper")
      ? far
        ? f.farLimbTop
        : f.limbTop
      : far
        ? f.farLimb
        : f.limb,
    ' stroke="none"',
  );

/** A hoof seen from the side, toe to the left, hung from the fetlock. */
export const sideHoof = (p: FawnPalette) =>
  path(
    "M-2.5 -0.3L2.6 -0.3Q3.1 2.4 2.9 4.5L-5 4.5Q-5.6 4.4 -5.2 3.5Q-4 1.2 -2.5 -0.3Z",
    p.hoof,
  ) +
  // The cleft, and the light on its front.
  line("M-1.1 1.2Q-2 2.6 -2.4 4", "#24140a", 1, 0.75) +
  line("M-2.6 1.3L-3.8 2.9", "#ffffff", 1.1, 0.4);

/** A hoof seen from in front or behind: its two toes. */
export const frontHoof = (p: FawnPalette) =>
  path(
    "M-2.7 -0.3L2.7 -0.3Q4 2.4 3.8 4.5L0.7 4.5L0 2.6L-0.7 4.5L-3.8 4.5Q-4 2.4 -2.7 -0.3Z",
    p.hoof,
  ) +
  line("M0 0.9V2.8", "#24140a", 1, 0.75) +
  line("M-2.2 1.1Q-2.7 2 -2.7 2.9", "#ffffff", 1.1, 0.4);

/**
 * A foreleg folded under it, seen from in front: its knee on the ground at
 * (0, 0), growing out of the chest with no line over its top.
 */
export const foldedKnee = (fills: Fills) =>
  `<path d="M-6.4 -13C-8.6 -3.6 -5.6 0.4 0 0.4C5.6 0.4 8.6 -3.6 6.4 -13Z" fill="${fills.knee}" stroke="none"/>` +
  '<path d="M-7 -8.4C-7.8 -2.6 -5.2 0.4 0 0.4C5.2 0.4 7.8 -2.6 7 -8.4" fill="none"/>';
