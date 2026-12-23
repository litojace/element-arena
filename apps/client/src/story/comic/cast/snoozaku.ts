/** Snoozaku, chapter 4's Keeper: the raid boss's own art and rig. */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { Guest } from "./guest";

export const SNOOZAKU_GUEST = {
  snoozaku: {
    name: "Snoozaku",
    element: "psychic",
    keeper: true,
    // Under its nightcap: what a tail goes to, never the bobble.
    face: {
      front: { left: 0.2, right: 0.9, top: 0.3, bottom: 0.76 },
      side: { left: 0, right: 0.58, top: 0.3, bottom: 0.7 },
    },
    girth: 2,
    prepare: async () =>
      (
        await withKeeperArt("snoozaku", import("./snoozaku-rig"))
      ).prepareSnoozaku(),
  },
} satisfies Record<string, Guest>;
