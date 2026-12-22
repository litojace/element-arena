/** The Space deck (lobby-dens/dens/space.ts): nothing weighs anything. */
import { HANG } from "./hang";
import type { DenPlaces } from "./types";

export const SPACE: DenPlaces = {
  alone: {
    // At the console.
    grumblecrag: { x: 458, y: 385, behind: ["contact"] },
    // Plugged into the red cable.
    emberwing: {
      x: 620,
      y: 139 + HANG["space-lamp-tether"],
      hang: HANG["space-lamp-tether"],
      behind: ["space-lamp-tether"],
    },
    // Asleep in mid-air.
    somnara: { x: 604, y: 372, drift: true },
    // In a blob of its own bath water.
    tidewyrm: {
      x: 1006,
      y: 350,
      drift: true,
      bare: true,
      behind: ["space-water"],
      front: ["space-water-front"],
    },
    // Up is down: on the underside of the pipe.
    gloomshade: { x: 906, y: 134, turn: 180 },
    // Round the porthole's rim.
    prismatail: { x: 1106, y: 177, turn: -43 },
    // Charging.
    "storm-twins": { x: 1248, y: 520, floats: true, behind: ["space-dock"] },
  },
  party: {
    // Round the upright pipe, clear of the top bar.
    gloomshade: { x: 968, y: 252, turn: 90 },
    "storm-twins": { x: 1362, y: 536, floats: true, behind: ["space-dock"] },
    tidewyrm: {
      x: 880,
      y: 345,
      drift: true,
      bare: true,
      behind: ["space-water"],
      front: ["space-water-front"],
    },
  },
  full: {
    "storm-twins": { x: 1470, y: 536, floats: true, behind: ["space-dock"] },
  },
};
