/** The Clubhouse (lobby-dens/dens/club.ts). */
import { HANG } from "./hang";
import type { DenPlaces } from "./types";

export const CLUB: DenPlaces = {
  alone: {
    // Its bath on the window sill, by the mug.
    tidewyrm: { x: 468, y: 318, behind: ["club-sill", "contact"] },
    // Two hang from the bunting's string, either side of the clock.
    emberwing: {
      x: 642,
      y: 104 + HANG["club-lamp-cord"],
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
    grumblecrag: { x: 984, y: 339, behind: ["contact"] },
    somnara: { x: 602, y: 326, bare: true, behind: ["club-cushion"] },
    // On a crate of comics, down on the floor.
    prismatail: { x: 1242, y: 446, behind: ["club-crate"] },
  },
  party: {
    grumblecrag: { x: 880, y: 339, behind: ["contact"] },
    prismatail: { x: 1370, y: 446, behind: ["club-crate"] },
  },
  full: {
    prismatail: { x: 1470, y: 446, behind: ["club-crate"] },
  },
};
