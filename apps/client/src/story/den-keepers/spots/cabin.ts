/** The Snow cabin (lobby-dens/dens/cabin.ts). */
import { HANG } from "./hang";
import type { DenPlaces, KeeperPlace } from "./types";

/** Dozed off in the wicker basket on the floor, tucked in. */
const basketAt = (x: number, y: number): KeeperPlace => ({
  x,
  y,
  bare: true,
  behind: ["cabin-basket"],
  front: ["cabin-blanket", "cabin-basket-front"],
});
/** Its bath on the floor. */
const bathAt = (x: number, y: number): KeeperPlace => ({
  x,
  y,
  behind: ["contact"],
});
/** Along the window sill, in from the cold. */
const sillAt = (x: number): KeeperPlace => ({
  x,
  y: 372,
  behind: ["cabin-sill", "contact"],
});
/** A lantern on its own hook on the wall. */
const lanternAt = (x: number): KeeperPlace => ({
  x,
  y: 205 + HANG["cabin-lamp-cord"],
  hang: HANG["cabin-lamp-cord"],
  behind: ["cabin-lamp-cord"],
});
/** On a half log on the wall, where fighters stand before the hearth. */
const logAt = (x: number): KeeperPlace => ({
  x,
  y: 326,
  behind: ["cabin-log", "contact"],
});
/** Along the brass curtain rod, where the fourth fighter's head covers the sill. */
const ROD: KeeperPlace = { x: 1160, y: 121 };

export const CABIN: DenPlaces = {
  every: {
    1: {
      // Warm by the fire, on the hearth's stone.
      grumblecrag: { x: 497, y: 457, behind: ["contact"] },
      // One in each stocking, by the chimney.
      "storm-twins": {
        x: 614,
        y: 302,
        floats: true,
        // Nothing below the cuffs shows: Fizz's on the left hangs lower.
        cutBelow:
          "polygon(-80px -160px, 80px -160px, 80px -34px, 5px -34px, 5px -52px, -4px -52px, -4px -22px, -80px -22px)",
        behind: ["cabin-pegs"],
        front: ["cabin-stockings"],
      },
      // Clear of the mitten and the curtain.
      emberwing: lanternAt(984),
      // Up on the curtain rod.
      gloomshade: { x: 1072, y: 119 },
      prismatail: sillAt(1270),
      somnara: basketAt(1226, 487),
      tidewyrm: bathAt(1326, 552),
    },
    2: {
      // Leaning, so its moon stays under the screen's top edge.
      gloomshade: { x: 1072, y: 121, turn: -9 },
      // Both between the two fighters' heads.
      grumblecrag: logAt(826),
      emberwing: lanternAt(934),
      // Clear of the fighters and the invite: by the side table.
      somnara: basketAt(1372, 494),
      tidewyrm: bathAt(1372, 608),
    },
    4: {
      prismatail: ROD,
      somnara: basketAt(1442, 500),
      tidewyrm: bathAt(1456, 612),
    },
  },
  long: {
    2: { prismatail: sillAt(1292) },
    3: { somnara: basketAt(1504, 500), tidewyrm: bathAt(1474, 612) },
    4: { prismatail: ROD },
  },
  tablet: {
    1: {
      // The menu covers the hearth.
      grumblecrag: logAt(826),
      prismatail: sillAt(1190),
      somnara: basketAt(1205, 487),
      tidewyrm: bathAt(1205, 592),
    },
    2: {
      prismatail: sillAt(1250),
      somnara: basketAt(1248, 494),
      tidewyrm: bathAt(1255, 600),
    },
    3: { somnara: basketAt(1296, 494), tidewyrm: bathAt(1300, 606) },
    4: {
      prismatail: ROD,
      somnara: basketAt(1334, 500),
      tidewyrm: bathAt(1340, 610),
    },
  },
};
