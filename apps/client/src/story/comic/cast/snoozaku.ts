/** Snoozaku, chapter 4's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { Guest } from "./guest";

export const SNOOZAKU_GUEST = {
  snoozaku: {
    name: "Snoozaku",
    element: "psychic",
    keeper: true,
    // Low on the crescent, as wide as its cheeks: a tail stops at their
    // edge, not at its eye.
    face: {
      front: { left: 0.14, right: 0.87, top: 0.56, bottom: 0.85 },
      side: { left: 0.13, right: 0.57, top: 0.54, bottom: 0.8 },
    },
    // Its nightcap, on one horn.
    crown: {
      front: { left: 0.57, right: 0.93, top: 0, bottom: 0.32 },
      side: { left: 0.15, right: 0.53, top: 0, bottom: 0.32 },
    },
    // Its lamp hangs out to one side, and its cap stands high.
    room: { left: 130, right: 130, top: 185 },
    prepare: async () =>
      (
        await withKeeperArt("snoozaku", import("./snoozaku-rig"))
      ).prepareSnoozaku(),
  },
} satisfies Record<string, Guest>;
