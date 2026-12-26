import type { BackWeapon } from "../back-weapon";

/**
 * Tidefin's fin-blade, big enough to show on both sides from the front: the
 * hilt over the shoulder by the paw that draws it, the tip past the other hip,
 * clear of the tail.
 */
export const TIDEFIN_WEAPON: BackWeapon = {
  worn: {
    down: { grip: [133.5, 128.1], tip: [40.9, 156.5] },
    left: { grip: [109.7, 125.1], tip: [179.7, 170.5] },
    up: { grip: [66.5, 128.1], tip: [159.1, 156.5] },
  },
  // The head of a pole shows between the low gill and the tail.
  pole: {
    down: { grip: [112, 152], tip: [168, 132] },
    left: { grip: [126, 150], tip: [158, 124] },
    up: { grip: [88, 152], tip: [32, 132] },
  },
  raise: { down: 80, left: -16, up: 80 },
};
