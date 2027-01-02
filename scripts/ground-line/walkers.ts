/** Who is measured or pictured here: a look, standing and then walking. */
import type { CharacterId } from "@arena/shared";
import type { Walker } from "../walk-clip/lab";

export type Way = "left" | "right" | "down" | "up";
export const WAYS: readonly Way[] = ["left", "right", "down", "up"];
/** A champion, in a skin or in its own look. */
export interface Look {
  id: CharacterId;
  skin?: string;
}
const ANGLE: Record<Way, number> = {
  left: Math.PI,
  right: 0,
  down: Math.PI / 2,
  up: -Math.PI / 2,
};
const WALK = 60;

/** A look that stands for so long, and then walks for so long (seconds). */
export function walker(
  look: Look,
  way: Way,
  stands: number,
  walks: number,
): Walker {
  const angle = ANGLE[way],
    vx = Math.round(Math.cos(angle)) * WALK,
    vy = Math.round(Math.sin(angle)) * WALK;
  return {
    ...look,
    legs: [
      ...(stands ? [{ seconds: stands, vx: 0, vy: 0, angle }] : []),
      ...(walks ? [{ seconds: walks, vx, vy }] : []),
    ],
  } as Walker;
}
