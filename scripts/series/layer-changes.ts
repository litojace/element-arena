/** Where a limb goes from behind a thing to before it, or back, from one frame
 *  to the next. */
import type { LaidLimb, LimbLayer } from "./engine/limb-layers";
import { FPS } from "./engine/scene";

export interface LaidAt {
  frame: number;
  limbs: readonly LaidLimb[];
}
export interface LayerChange {
  who: string;
  limb: LaidLimb["limb"];
  /** The first frame it lies the new way in. */
  frame: number;
  was: LimbLayer;
  is: LimbLayer;
}
/** Every change in frames that follow each other, but for those at a cut: there
 *  the whole picture is new. */
export function layerChanges(
  seen: readonly LaidAt[],
  cuts: ReadonlySet<number>,
): LayerChange[] {
  const inTurn = [...seen].sort((a, b) => a.frame - b.frame);
  return inTurn.slice(1).flatMap(({ frame, limbs }, i) => {
    const before = inTurn[i];
    if (before.frame !== frame - 1 || cuts.has(frame)) return [];
    return limbs.flatMap(({ who, limb, layer }) => {
      const was = before.limbs.find(
        (it) => it.who === who && it.limb === limb,
      )?.layer;
      return was && was !== layer ? [{ who, limb, frame, was, is: layer }] : [];
    });
  });
}

/** A change that somebody has looked at and let stand: never a rule. */
export interface AcceptedChange {
  /** The first picture it lies the new way in, in seconds of the film. */
  at: number;
  who: string;
  limbs: readonly LaidLimb["limb"][];
  /** So many points may jump: with more it is a fault again. */
  most: number;
  why: string;
}
export const changeAcceptedAs = (
  { who, limb, frame }: LayerChange,
  jumps: number,
  list: readonly AcceptedChange[],
) =>
  list.find(
    (it) =>
      Math.round(it.at * FPS) === frame &&
      it.who === who &&
      it.limbs.includes(limb) &&
      jumps <= it.most,
  );
