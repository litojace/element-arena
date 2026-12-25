import type { BackWeapon } from "../back-weapon";

/**
 * Tidefin's fin-blade, big enough to show on both sides from the front: the
 * hilt over the shoulder by the paw that draws it, the tip past the other hip,
 * clear of the tail.
 */
export const TIDEFIN_WEAPON: BackWeapon = {
  worn: {
    down: { grip: [143.8, 124.9], tip: [59.8, 173.3] },
    left: { grip: [123.9, 119.3], tip: [161, 173.4] },
    up: { grip: [56.2, 124.9], tip: [140.2, 173.3] },
  },
  // The head of a pole shows between the low gill and the tail.
  pole: {
    down: { grip: [112, 152], tip: [168, 132] },
    left: { grip: [126, 150], tip: [158, 124] },
    up: { grip: [88, 152], tip: [32, 132] },
  },
  raise: { down: 80, left: -16, up: 80 },
};
