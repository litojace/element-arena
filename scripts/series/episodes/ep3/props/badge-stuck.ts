/** Coilemur's tail with the staff badge near its tip, from shot 57 on. */
import type { Picture } from "../../../engine/paint";
import { coilTail, stuckOn, type CoilTail } from "./coil-tail";

const WHERE = { along: 0.95, turn: 8 } as const;
export const badgeStuck = (badge: Picture, tail: CoilTail) => [
  coilTail(tail),
  stuckOn(tail, [{ art: badge, ...WHERE }]),
];
