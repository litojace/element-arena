import type { FxContext } from "./skin-fx";

/**
 * Who a frame of skin effects is drawn for, the same object every frame: what
 * an effect that plays over many frames remembers its start by. Never the
 * layer it draws on now: a stage's ring picture moves the frame on to another
 * (animation/rig-rings.ts), and a Void Knight's greatsword was forgotten as
 * the Wardrobe's rings settled (25 Dec 2026).
 */
export const wearerKey = ({ wearer, g }: FxContext): object => wearer ?? g;
