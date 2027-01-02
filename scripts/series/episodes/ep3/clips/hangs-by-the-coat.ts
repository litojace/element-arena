/**
 * Voltkit hanging on Coilemur's upright tail by the back of its coat, hugging a
 * box as big as itself: the tail gives, the legs come late, and the box sinks a
 * little more with every swing, till it is squeezed and hitched up again.
 * Everything here follows from one swing, so that nothing moves by itself.
 */
import { arm } from "../../../engine/arm-poses";
import { HIPS, type LegPose } from "../../../engine/legs";
import { lagsBehind, type Spring } from "../../../engine/spring-lag";
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { bump, ease, mix, swings } from "../../../engine/time";
import type { Bones } from "../../../engine/skeleton";
import { bows } from "../../ep2/cast/leaning";
import { CM } from "../../ep2/kitchen/surfaces";
import type { Actor } from "../cast/roof-actors";
import type { HeldBox } from "../cast/the-box";
import { pulledCloth, type PulledCloth } from "../props/pulled-cloth";
import { slidingGoggles } from "../props/sliding-goggles";
import { toAndFro, together, weighs, type Swing } from "./swinging";

export const HEIGHTS = BODY_ART_IN_RIG / RIG_TALL;
/** Its middle from Coilemur's, in heights to the right; and off the floor. */
const POST_IS = 207 * HEIGHTS;
export const ON_THE_POST = {
  /** So far the post itself is from its owner. */
  ...{ beside: POST_IS, x: -POST_IS - 0.21, up: 0.36 },
} as const;

/** The back of its coat, drawn out to the tail. */
const COAT: PulledCloth = {
  from: [
    { x: 9, up: 29 },
    { x: 14, up: 15 },
  ],
  to: { x: 24, up: 24.5 },
};
/** Its near end at the belly, its lid under the chin, its far end lower; when
 *  it has sunk, and when it was just hitched up. */
export const BOX = { x: -32.5, view: { turn: 4, above: 5 } } as const,
  SUNK = { up: -4, tip: -12 } as const,
  HITCHED = { up: -1, tip: -7 } as const;
/** The near arm round the box's edge, its mitt on the side below the lid. */
export const GRIPS = { upper: 58, fore: 70 } as const;

/** When it hangs still again after it has stuck there; when it gathers itself;
 *  when it hitches the box up; and how long that takes. */
const HITCH = { gathers: 1.75, at: 2.05, takes: 0.16 } as const,
  /** One sinking for each swing. */
  SINKS_AT = [0.3, 0.85, 1.4] as const,
  SINKING = 0.3;
export const HANGS_FOR = 3;

const swingAt = (t: number): Swing => {
  const past = swings(t, 0, 7, 1.7),
    jerk = swings(t, HITCH.at + HITCH.takes, 11, 3.2);
  return together(toAndFro(t, { far: 0.02, high: 0.008, turn: 2, pace: 0.9 }), {
    right: 0.05 * past - 0.03 * jerk,
    up: -0.03 * past - 0.035 * jerk,
    turn: 5 * past - 3 * jerk,
  });
};
/** From 0, just hitched up, to 1, about to slip. */
function sunkAt(t: number) {
  const sinks = SINKS_AT.reduce(
      (sum, at) => sum + ease(t, at, at + SINKING) / SINKS_AT.length,
      0,
    ),
    up = ease(t, HITCH.at, HITCH.at + HITCH.takes);
  // (Afterward it begins to sink again.)
  return mix(sinks, 0.25 * ease(t, 2.5, 2.9), up);
}
const boxAt = (t: number): HeldBox => {
  const sunk = sunkAt(t);
  return {
    ...BOX,
    up:
      mix(HITCHED.up, SUNK.up, sunk) +
      2 * bump(t, HITCH.at, HITCH.at + 2.4 * HITCH.takes),
    tip: mix(HITCHED.tip, SUNK.tip, sunk),
  };
};

const LEGS: Spring = { swings: 8, dies: 0.28 },
  /** So far a foot goes for each degree its body turns before it. */
  TRAILS = 0.9;
/** Both down, apart, their toes drooping; the far one a little later. */
export const hangingBy = (
  swingAt: (t: number) => Swing,
  t: number,
  tucked = 0,
): LegPose[] =>
  ([true, false] as const).map((near) => {
    const late = lagsBehind(
      (at) => swingAt(at - (near ? 0 : 0.07)).turn,
      t,
      LEGS,
    );
    return {
      leg: near ? "legL" : "legR",
      hip: { x: near ? 0 : 1 - HIPS.side, y: HIPS.up },
      foot: {
        x: (near ? 2 : -5.5) - TRAILS * late,
        y: (near ? 6 : 4) - 2 * tucked,
      },
      toes: -1,
      sole: (near ? -0.95 : -0.6) - 0.05 * late,
      near,
    };
  });

const legsAt = (t: number) =>
  hangingBy(swingAt, t, bump(t, HITCH.gathers, HITCH.at + 0.3));

/** Its goggles slide toward its eyes with each sinking, and stay there. */
const GOGGLES = { slid: -0.24, bounce: 0.05 } as const;
const gogglesAt = (t: number) =>
  GOGGLES.slid * sunkAt(Math.min(t, HITCH.at)) +
  GOGGLES.bounce * swings(t, HITCH.at + HITCH.takes, 16, 5);

/** How Voltkit is on the post just now. */
export interface OnThePost {
  swing: Swing;
  /** So far its back is off the tail, in heights: its coat is drawn out to
   *  where it sticks. */
  off?: number;
  legs: readonly LegPose[];
  box: HeldBox;
  /** How far its goggles are turned round its skull, clockwise. */
  goggles: number;
  /** Its near arm's bones, if not the plain grip. */
  grips?: Bones;
}
/** Whoever hangs there by its coat, over the floor `from` stands on. */
export function onThePost(
  from: Actor["at"],
  { swing, off = 0, legs, box, goggles, grips = GRIPS }: OnThePost,
): Actor {
  const turned = (swing.turn * Math.PI) / 180;
  return {
    ...{ id: "voltkit", facing: "left", layer: 2, plain: true },
    at: {
      ...from,
      x: from.x + ON_THE_POST.x + swing.right - off,
      up: ON_THE_POST.up + swing.up,
    },
    tilt: swing.turn,
    ...{ legs, box },
    arms: [arm("armL", GRIPS), { ...arm("armR", grips), layer: "over" }],
    without: ["flame"],
    before: [
      slidingGoggles(goggles),
      pulledCloth({
        ...COAT,
        // (The spot it sticks to is the picture's; its sheet is turned.)
        to: {
          x: COAT.to.x + off * CM * Math.cos(turned),
          up: COAT.to.up + off * CM * Math.sin(turned),
        },
      }),
    ],
  };
}

/** Voltkit there at `t`, and how the tail under it gives. */
export function hangsByTheCoat(
  t: number,
  from: Actor["at"],
): { swing: Swing; voltkit: Actor } {
  const swing = swingAt(t),
    sunk = sunkAt(t),
    strains = bump(t, HITCH.gathers, HITCH.at + 0.35);
  return {
    swing,
    voltkit: {
      ...onThePost(from, {
        ...{ swing, legs: legsAt(t), box: boxAt(t), goggles: gogglesAt(t) },
        grips: {
          upper: GRIPS.upper + 5 * sunk - 6 * strains,
          fore: GRIPS.fore - 4 * sunk + 8 * strains,
        },
      }),
      mood: "worried",
      mouth: strains > 0.3 ? "flat" : "agape",
      act(s) {
        bows(s, 4 + 3 * sunk - 6 * strains);
        weighs(s, swing);
        s.shut(0.9 * strains);
        s.squash(1 + 0.02 * strains, 1 - 0.03 * strains);
      },
    },
  };
}
