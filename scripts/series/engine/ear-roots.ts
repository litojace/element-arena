import type { CharacterId } from "@arena/shared";

/** Where the ears bend from the front, from the neck, in rig units, and how far
 *  out they lean. */
export const EAR_ROOTS: Partial<
  Record<CharacterId, { x: number; y: number; leans: number }>
> = {
  voltkit: { x: 21.4, y: -13.7, leans: 0 },
  pyranda: { x: 22, y: -36, leans: 0.42 },
  coilemur: { x: 22, y: -36, leans: 0.45 },
};
