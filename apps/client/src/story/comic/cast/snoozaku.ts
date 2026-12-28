/** Snoozaku, chapter 4's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { Guest } from "./guest";

export const SNOOZAKU_GUEST = {
  snoozaku: {
    name: "Snoozaku",
    element: "psychic",
    keeper: true,
    // Under its nightcap: what a tail goes to, never the bobble. From the
    // front as far as its cheek's edge, or a tail from there ends at its eye.
    face: {
      front: { left: 0.2, right: 0.98, top: 0.3, bottom: 0.76 },
      side: { left: 0, right: 0.58, top: 0.3, bottom: 0.7 },
    },
    crown: {
      front: { left: 0, right: 0.95, top: 0, bottom: 0.3 },
      side: { left: 0.2, right: 0.6, top: 0, bottom: 0.3 },
    },
    prepare: async () =>
      (
        await withKeeperArt("snoozaku", import("./snoozaku-rig"))
      ).prepareSnoozaku(),
  },
} satisfies Record<string, Guest>;
