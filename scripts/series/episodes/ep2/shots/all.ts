/** Every shot in the kitchen that is staged so far, by its number. */
import { CHASE } from "./chase";
import { SLAM } from "./slam";

export const KITCHEN_SHOTS = [...CHASE, ...SLAM] as const;
