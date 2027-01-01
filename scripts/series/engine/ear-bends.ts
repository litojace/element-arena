import type { CharacterId } from "@arena/shared";

/** Where the ears bend from the front, from the neck, in rig units; how far out
 *  they lean; and how much of their inside turns away with each radian. A long
 *  ear bends at the inner end of its root: turned about the root's middle, the
 *  two inner ends rise and meet over the head like a bow. */
export const EAR_BENDS: Partial<
  Record<
    CharacterId,
    { x: number; y: number; leans: number; turnsAway?: number }
  >
> = {
  voltkit: { x: 21.4, y: -13.7, leans: 0 },
  pyranda: { x: 12.5, y: -24.5, leans: 0.42, turnsAway: 0.25 },
  coilemur: { x: 22, y: -36, leans: 0.45 },
};
