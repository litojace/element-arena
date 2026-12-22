/** The Space deck (lobby-dens/dens/space.ts): nothing weighs anything. */
import { HANG } from "./hang";
import type { DenPlaces, KeeperPlace } from "./types";

/** In a blob of its own bath water, in mid-air. */
const blobAt = (x: number, y: number): KeeperPlace => ({
  x,
  y,
  drift: true,
  bare: true,
  behind: ["space-water"],
  front: ["space-water-front"],
});
/** Charging on their dock. */
const dockAt = (x: number, y: number): KeeperPlace => ({
  x,
  y,
  floats: true,
  behind: ["space-dock"],
});
/** At the console. */
const consoleAt = (x: number): KeeperPlace => ({
  x,
  y: 385,
  behind: ["contact"],
});

/** The right porthole's flange (dens/space.ts `port`): 102 to 122 out. */
const RIM = { x: 1180, y: 262, sole: 103 };
/**
 * On the flange, `round` degrees from its top. Its sole curves up at both
 * ends, the tail's more: its middle sits low on the flange's face and it
 * leans back a little, so the whole sole stays on the flange.
 */
const onRim = (round: number): KeeperPlace => {
  const a = (round * Math.PI) / 180;
  return {
    x: Math.round(RIM.x + Math.sin(a) * RIM.sole),
    y: Math.round(RIM.y - Math.cos(a) * RIM.sole),
    turn: round - 9,
  };
};

export const SPACE: DenPlaces = {
  every: {
    1: {
      grumblecrag: consoleAt(458),
      // Plugged into the red cable.
      emberwing: {
        x: 620,
        y: 139 + HANG["space-lamp-tether"],
        hang: HANG["space-lamp-tether"],
        behind: ["space-lamp-tether"],
      },
      // Asleep in mid-air.
      somnara: { x: 596, y: 384, drift: true },
      tidewyrm: blobAt(1006, 350),
      // Up is down: on the underside of the pipe.
      gloomshade: { x: 906, y: 134, turn: 180 },
      prismatail: onRim(-32),
      "storm-twins": dockAt(1248, 520),
    },
    2: {
      // Round the upright pipe, clear of the top bar and the fighters.
      gloomshade: { x: 968, y: 216, turn: 90 },
      "storm-twins": dockAt(1362, 536),
      tidewyrm: blobAt(880, 345),
    },
    3: { "storm-twins": dockAt(1410, 536) },
    4: { "storm-twins": dockAt(1448, 536) },
  },
  long: {
    // Clear of the invite on the left, then back behind the third fighter.
    2: { grumblecrag: consoleAt(512) },
    3: { grumblecrag: consoleAt(458), "storm-twins": dockAt(1500, 544) },
  },
  tablet: {
    1: {
      // The menu covers the console: its hooves on the deck.
      grumblecrag: { x: 556, y: 580, behind: ["contact"] },
      "storm-twins": dockAt(1192, 524),
    },
    2: { grumblecrag: consoleAt(458), "storm-twins": dockAt(1254, 530) },
    3: { "storm-twins": dockAt(1298, 536) },
    4: { "storm-twins": dockAt(1338, 540) },
  },
};
