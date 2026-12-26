import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { redesignOf, type ShoulderSeat } from "../champion-redesign/registry";
import type { Kit } from "./modern-designs";

/**
 * Where a skin's shoulder pads go. Today's sit on the head's own top layer, at
 * the chest's upper corners. A redesigned champion's head hangs lower and its
 * arms slope out from under it, so its pads lie on the arms: behind the head,
 * along the sleeve, and they move with the arm.
 */

/** Marks a pad, so a raised arm takes it on its shoulder, not in its paw. */
const PAD = 'data-piece="shoulder-pad"';

/** Is `arm` drawn as the right one's mirror image in this view? */
const mirrored = (dir: Facing, arm: "armL" | "armR") =>
  dir === "right" || (arm === "armL" && dir !== "left");
/** The right arm's seat in this view, as a redesign gives it. */
const rightSeat = (id: CharacterId, dir: Facing, pose: "rest" | "raised") =>
  redesignOf(id)?.shoulders?.[dir === "right" ? "left" : dir]?.[pose];
/** The seat of `arm` on its own side of the picture. */
function seatOf(
  id: CharacterId,
  dir: Facing,
  arm: "armL" | "armR",
  pose: "rest" | "raised",
): ShoulderSeat | undefined {
  const seat = rightSeat(id, dir, pose);
  return seat && mirrored(dir, arm)
    ? { at: [200 - seat.at[0], seat.at[1]], turn: -seat.turn }
    : seat;
}

/** Today's place for a pad: in from the chest's corners, down from its top. */
export interface PadPlace {
  in: number;
  down: number;
}

/**
 * Shoulder pads drawn by `pad` round (x, y). A redesigned champion's are put
 * on its arms, and nothing is left to draw; for today's bodies it gives back
 * their picture, for the layer the design keeps it on (none from behind).
 */
export function shoulderPads(
  k: Kit,
  place: PadPlace,
  pad: (x: number, y: number) => string,
): string {
  const dir = k.back ? "up" : k.side < 0 ? "left" : k.side ? "right" : "down";
  const arms = k.side ? (["armR"] as const) : (["armL", "armR"] as const);
  if (redesignOf(k.id)?.shoulders) {
    for (const arm of arms) {
      const seat = rightSeat(k.id, dir, "rest");
      if (!seat) continue;
      const [x, y] = seat.at,
        turned = `rotate(${seat.turn} ${x} ${y})`;
      // A pair: the left pad is the right one mirrored.
      const placed = mirrored(dir, arm)
        ? `translate(200 0) scale(-1 1) ${turned}`
        : turned;
      k.put(arm, `<g ${PAD} transform="${placed}">${pad(x, y)}</g>`);
    }
    return "";
  }
  if (k.back) return "";
  const y = k.T + place.down;
  return k.side
    ? pad(k.C - k.side * 2, y)
    : pad(k.L + place.in, y) + pad(k.R - place.in, y);
}

/** The pad of a resting arm, on the shoulder of the raised one; or null. */
export function onRaisedShoulder(
  id: CharacterId,
  dir: Facing,
  part: CreaturePart,
  svg: string,
): string | null {
  if (!svg.includes(`<g ${PAD} `) || (part !== "armL" && part !== "armR"))
    return null;
  const rest = seatOf(id, dir, part, "rest"),
    raised = seatOf(id, dir, part, "raised");
  if (!rest || !raised) return svg;
  return `<g transform="translate(${raised.at.join(" ")}) rotate(${raised.turn - rest.turn}) translate(${-rest.at[0]} ${-rest.at[1]})">${svg}</g>`;
}
