/** The Snow cabin (lobby-dens/dens/cabin.ts). */
import { HANG } from "./hang";
import type { DenPlaces } from "./types";

const BASKET = {
  bare: true,
  behind: ["cabin-basket"],
  front: ["cabin-blanket", "cabin-basket-front"],
} as const;

export const CABIN: DenPlaces = {
  alone: {
    // Warm by the fire, on the hearth's stone.
    grumblecrag: { x: 497, y: 474, behind: ["contact"] },
    // One in each stocking, by the chimney.
    "storm-twins": {
      x: 614,
      y: 302,
      floats: true,
      behind: ["cabin-pegs"],
      front: ["cabin-stockings"],
    },
    // A lantern on the mittens' last nail.
    emberwing: {
      x: 1000,
      y: 112 + HANG["cabin-lamp-cord"],
      hang: HANG["cabin-lamp-cord"],
      behind: ["cabin-lamp-cord"],
    },
    // Up on the curtain rod.
    gloomshade: { x: 1072, y: 119 },
    // Along the window sill, in from the cold.
    prismatail: { x: 1270, y: 372, behind: ["cabin-sill", "contact"] },
    // Dozed off in the wicker basket under the window, tucked in.
    somnara: { x: 1226, y: 487, ...BASKET },
    // Its bath on the floor by the table.
    tidewyrm: { x: 1326, y: 566, behind: ["contact"] },
  },
  party: {
    // Leaning, so its moon stays under the screen's top edge.
    gloomshade: { x: 1072, y: 120, turn: -9 },
    // The fighters stand before the hearth: a half log on the wall.
    grumblecrag: { x: 880, y: 326, behind: ["cabin-log", "contact"] },
    // Clear of the fighters and the invite: by the side table.
    somnara: { x: 1372, y: 494, ...BASKET },
    tidewyrm: { x: 1372, y: 608, behind: ["contact"] },
  },
  full: {
    somnara: { x: 1442, y: 500, ...BASKET },
    tidewyrm: { x: 1456, y: 612, behind: ["contact"] },
  },
};
