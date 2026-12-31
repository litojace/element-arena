import type { CharacterId } from "@arena/shared";

/**
 * What each champion that holds something over its head in Rainy Day holds up
 * in its free paw, by its `data-prop` name.
 */
export const HELD_OVERHEAD = {
  cindrake: "umbrella",
  tidefin: "umbrella",
  lumoth: "leaf",
  terradon: "lily-pad",
  duskveil: "umbrella",
  astrabun: "umbrella",
  pangrove: "toadstool",
} as const satisfies Partial<Record<CharacterId, string>>;
export type KeepsDry = keyof typeof HELD_OVERHEAD;
export const KEEPS_DRY = Object.keys(HELD_OVERHEAD) as KeepsDry[];
