/** Every shot in the kitchen that is staged so far, by its number. */
import { AFTER_CLOSING } from "./after-closing";
import { CHASE } from "./chase";
import { LAST_DOOR } from "./last-door";
import { SHADOW } from "./shadow";
import type { KitchenShot } from "./shot";
import { SLAM } from "./slam";

export const KITCHEN_SHOTS: readonly KitchenShot[] = [
  ...AFTER_CLOSING,
  ...SHADOW,
  ...LAST_DOOR,
  ...CHASE,
  ...SLAM,
];
