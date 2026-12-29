/**
 * A pet on the film, moved and drawn by the game's own pet code: its
 * animator (pets/pet-rig.ts PetAnimator: gait, blinks, tricks), its painted
 * parts (pets/pet-paint.ts) and their order (partsInOrder), drawn as the
 * Lobby draws one (pets/lobby-pet-rig.ts). The animator keeps state, so a
 * frame asked for out of order is reached by stepping from the start at a
 * steady 1/120 s: every browser paints the same pet.
 */
import { PET_SKIN_BY_ID } from "../../../packages/shared/src/pets";
import {
  PetAnimator,
  partsInOrder,
  trickPose,
  type Mat,
  type PetBone,
  type PetTrick,
} from "../../../apps/client/src/pets/pet-rig";
import {
  paintPetParts,
  type PetPart,
} from "../../../apps/client/src/pets/pet-paint";
import { petStandX, type PetView } from "../../../apps/client/src/pets/pet-art";
import { drawRigParts } from "../../../apps/client/src/pets/rig-canvas";
import type { G } from "../christmas-reel/kit";

/** What the pet does at a moment of its gag. */
export type PetCue = {
  /** Pet lengths a second it moves at (its walk's speed). */
  speed: number;
  /** Faces right (the art faces left). */
  flip: boolean;
  view: PetView;
  trick: PetTrick | null;
  trickP: number;
  airborne?: boolean;
  /** A flier: how far into flight (0 ground, 1 aloft) and its pace (0 hovering). */
  air?: number;
  flight?: number;
};

const STEP = 1 / 120;
/** A curled pet's middle above its feet (units of its 100-unit box). */
export const BALL = 21;

export async function makePet(skinId: string, seed: number) {
  const skin = PET_SKIN_BY_ID[skinId];
  if (!skin) throw new Error(`no pet skin ${skinId}`);
  const parts = await paintPetParts(skin, 6.4, false);
  let anim = new PetAnimator(skin, seed);
  let clock = 0;
  let last: PetCue | null = null;
  const mats: Partial<Record<PetBone, Mat>> = {};
  const order: PetPart[] = [];
  const advance = (t: number, cue: (t: number) => PetCue) => {
    if (t < clock - 1e-6) {
      anim = new PetAnimator(skin, seed);
      clock = 0;
      anim.reset(false, cue(0).view);
    }
    if (clock === 0) anim.reset(cue(0).flip, cue(0).view);
    while (clock < t - 1e-6) {
      const dt = Math.min(STEP, t - clock);
      clock += dt;
      const c = cue(clock);
      anim.step({
        dt,
        t: clock,
        speed: c.speed,
        flip: c.flip,
        airborne: !!c.airborne,
        air: c.air,
        flight: c.flight,
        trick: c.trick,
        trickP: c.trickP,
        look: null,
        view: c.view,
      });
      last = c;
    }
  };
  return {
    skin,
    /**
     * The pet at `t`, its feet at (x, y), `size` px for its 100-unit box.
     * Returns how high it is lifted (px), for its shadow.
     */
    draw(
      g: G,
      t: number,
      cue: (t: number) => PetCue,
      x: number,
      y: number,
      size: number,
      /** Only squash, roll and turn of its own drawing (no new art of the
       * pet): a turn (radians) about its middle and a squash. */
      extra: { rot?: number; sx?: number; sy?: number; hop?: number } = {},
    ) {
      advance(t, cue);
      const c = last ?? cue(t);
      const k = size / 100;
      const pose = c.trick
        ? trickPose(c.trick, c.trickP, clock)
        : { lift: 0, tilt: 0, sx: 1, sy: 1 };
      const view = anim.view;
      g.save();
      g.translate(x, y - pose.lift * k - (extra.hop ?? 0));
      if (extra.rot) {
        // About the curled ball's middle, so its lowest quill stays on the
        // ground as it rolls (its ball is about BALL units round).
        g.translate(0, -BALL * k);
        g.rotate(extra.rot);
        g.translate(0, BALL * k);
      }
      g.scale(extra.sx ?? 1, extra.sy ?? 1);
      if (pose.tilt) g.rotate(pose.tilt);
      g.scale(k * anim.face * pose.sx, k * pose.sy);
      g.translate(-50 - petStandX(skin, view), -92);
      const m = anim.matrices(mats);
      drawRigParts(
        g as CanvasRenderingContext2D,
        partsInOrder(parts[view], anim, order),
        m,
        () => {},
      );
      g.restore();
      return pose.lift * k;
    },
  };
}
