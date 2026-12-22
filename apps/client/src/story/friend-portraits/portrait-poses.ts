/**
 * How each champion sits for its comic portrait (docs/story-server.md,
 * "Friendship"): the rig's own move held `at` seconds in, its face, and the
 * square cut from the drawing: `size` of the figure's height, from `top`
 * of it down, `x` of its width across the middle. Only this file changes
 * when one is framed again.
 */
import type { CharacterId } from "@arena/shared";
import type { AnimationState } from "../../animation/controller";
import type { Mood } from "../../creature-design";

export interface PortraitPose {
  pose: AnimationState;
  at: number;
  mood: Mood;
  /** The square's side, of the figure's height. */
  size: number;
  /** The square's top, of the figure's height (below 0: room above it). */
  top: number;
  /** The square's middle, of the figure's width. */
  x: number;
}

const bust = (over: Partial<PortraitPose> = {}): PortraitPose => ({
  pose: "wave",
  at: 0.9,
  mood: "happy",
  size: 0.8,
  top: -0.06,
  x: 0.5,
  ...over,
});

export const PORTRAIT_POSES: Record<CharacterId, PortraitPose> = {
  voltkit: bust({ size: 0.98, top: -0.12, x: 0.47 }),
  cindrake: bust({ size: 0.98, top: -0.03 }),
  tidefin: bust({ size: 0.98, top: -0.12 }),
  auralynx: bust({ size: 0.96, top: -0.1 }),
  lumoth: bust(),
  mystowl: bust({ size: 0.94, top: -0.12 }),
  terradon: bust({ size: 0.86, top: -0.08 }),
  duskveil: bust(),
  coilemur: bust({ size: 0.96, top: -0.1, x: 0.4 }),
  pyranda: bust({ size: 0.98, top: -0.1, x: 0.44 }),
  glacelle: bust(),
  halcyra: bust({ size: 0.88, top: -0.07 }),
  sunbara: bust({ size: 0.82, top: 0 }),
  astrabun: bust({ size: 0.98, top: -0.08, x: 0.44 }),
  wombolder: bust({ size: 0.98, top: -0.12, x: 0.46 }),
  shadopus: bust(),
  pangrove: bust({ size: 1.02, top: -0.1, x: 0.43 }),
  mossloth: bust(),
};
