/** The birthday hat on Voltkit's head from the front, one size in every shot. */
import type { Picture } from "../../../engine/paint";
import { onItsHead } from "./on-sheet";

const SITS = { x: 5, up: 28, size: 0.62, turn: 14 } as const;
export const hatOn = (
  hat: Picture,
  where: { x?: number; turn?: number } = {},
) => onItsHead(hat, { ...SITS, ...where });
