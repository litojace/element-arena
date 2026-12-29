import type { CharacterId } from "@arena/shared";

/**
 * The game's own arms at rest, in rig units: straight from the shoulder's
 * joint to the paw's far end, and how thick. Measured on the everyday
 * drawings, without the nut Pyranda holds.
 */
export const RESTING = {
  voltkit: { long: 16.3, wide: 7 },
  pyranda: { long: 15.6, wide: 7.4 },
  mossloth: { long: 19.5, wide: 7.6 },
  cindrake: { long: 16.9, wide: 7.3 },
  coilemur: { long: 18.4, wide: 6.6 },
} as const satisfies Partial<Record<CharacterId, object>>;
export type Armed = keyof typeof RESTING;
