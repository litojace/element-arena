/**
 * How an acting body turns its tail (acting.ts): up is away from the ground
 * in every view, and down it goes only as far as the ground it stands on. A
 * tail that lies on the ground at rest stays there as its body leans back,
 * sinks or sulks.
 */
import type { CharacterId } from "@arena/shared";
import type { AnimationPose, Facing } from "./controller";

/** Which way a tail turns to go up: it grows to the viewer's right from the
 *  front and facing left, to the left from behind and facing right. */
const UP: Record<Facing, 1 | -1> = { down: -1, left: -1, right: 1, up: 1 };

/**
 * Degrees each tail can come down before it touches the ground, of those
 * that end clear of it (scripts/story-poses/ground-lines.ts measures it); the
 * others lie on it already.
 */
const ROOM: Partial<Record<CharacterId, number>> = {
  astrabun: 8,
  // In the air.
  auralynx: 12,
  duskveil: 14,
  shadopus: 14,
};

/** Radians a tail turns on the screen, where its body's lean alone turns it
 *  `turned` and its acting lifts it `lifts` (under 0: lets it down). */
export function tailTurn(
  who: CharacterId,
  dir: Facing,
  turned: number,
  lifts: number,
) {
  const room = ((ROOM[who] ?? 0) * Math.PI) / 180;
  return UP[dir] * Math.max(-room, UP[dir] * turned + lifts);
}
/** The same of a fin or a cape on its back, which ends just over the ground
 *  behind it: no lower than it hangs at rest. */
export const backTurn = (dir: Facing, turned: number) =>
  UP[dir] * Math.max(0, UP[dir] * turned);

/** Drawn out behind it so far (radians), a tail is taut. */
const TAUT = 0.35;
/** How much of its own bending (tail-bend.ts) a tail keeps, 1 to 0: none where
 *  something holds it, draws it out or has it at work as a magnet. */
export function ownSway({
  tailHeld,
  tailCharge = 0,
  acting,
}: Pick<AnimationPose, "tailHeld" | "tailCharge" | "acting">) {
  if (tailHeld !== undefined) return 0;
  const drawn = Math.min(1, Math.abs(acting?.trails ?? 0) / TAUT);
  return (1 - drawn) * (1 - tailCharge);
}
