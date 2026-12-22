/** The Clubhouse (lobby-dens/dens/club.ts). */
import { HANG } from "./hang";
import type { DenPlaces, KeeperPlace } from "./types";

/** On a crate of comics, down on the floor. */
const crateAt = (x: number): KeeperPlace => ({
  x,
  y: 446,
  behind: ["club-crate"],
});

export const CLUB: DenPlaces = {
  every: {
    1: {
      // Its bath on the window sill, by the mug.
      tidewyrm: { x: 468, y: 318, behind: ["club-sill", "contact"] },
      // Two hang from hooks by the bunting, either side of the clock.
      emberwing: {
        x: 709,
        y: 106 + HANG["club-lamp-cord"],
        hang: HANG["club-lamp-cord"],
        behind: ["club-lamp-cord"],
      },
      "storm-twins": {
        x: 908,
        y: 109 + HANG["club-twins-cords"],
        hang: HANG["club-twins-cords"],
        behind: ["club-twins-cords"],
      },
      // On top of the cork board, like any cat.
      gloomshade: { x: 1086, y: 166, behind: ["contact"] },
      // On the wainscot's ledge.
      grumblecrag: { x: 984, y: 341, behind: ["contact"] },
      somnara: { x: 602, y: 326, bare: true, behind: ["club-cushion"] },
      prismatail: crateAt(1242),
    },
    2: {
      grumblecrag: { x: 880, y: 341, behind: ["contact"] },
      prismatail: crateAt(1370),
    },
    4: { prismatail: crateAt(1456) },
  },
  // Beside the arcade cabinet, clear of the third seat's invite.
  long: { 2: { prismatail: crateAt(1494) } },
  tablet: {
    1: {
      // The menu covers the window: its bath on the floor.
      tidewyrm: { x: 562, y: 566, behind: ["contact"] },
      prismatail: crateAt(1205),
    },
    2: {
      tidewyrm: { x: 468, y: 318, behind: ["club-sill", "contact"] },
      prismatail: crateAt(1258),
    },
    3: { prismatail: crateAt(1304) },
    4: { prismatail: crateAt(1340) },
  },
};
