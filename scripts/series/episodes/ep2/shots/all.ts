/** Every shot in the kitchen that is staged so far, by its number. */
import { AFTER_CLOSING } from "./after-closing";
import { CHASE } from "./chase";
import { LAST_DOOR } from "./last-door";
import { SHADOW } from "./shadow";
import type { KitchenShot } from "./shot";
import { BUTTER } from "./butter";
import { INK_SHOTS } from "./ink";
import { STILL_COUNTS } from "./still-counts";
import { SLAM } from "./slam";
import { TOWARD_OVEN } from "./toward-oven";

export const KITCHEN_SHOTS: readonly KitchenShot[] = [
  ...AFTER_CLOSING,
  ...SHADOW,
  ...LAST_DOOR,
  ...CHASE,
  ...TOWARD_OVEN,
  ...SLAM,
  ...STILL_COUNTS,
  ...BUTTER,
  ...INK_SHOTS,
];
