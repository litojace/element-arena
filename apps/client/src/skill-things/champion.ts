/**
 * A champion in a tile: the game's own drawing, part by part, so that the
 * pose may change but never the champion. Coordinates are the drawing's own
 * (creature-design.ts, a 200-unit box); a painter only, never in the client.
 */
import type { CharacterId } from "../../../../packages/shared/src/index";
import { creatureSvgRenderer, type CreaturePart } from "../creature-design";
import type { Facing } from "../animation/controller";

export interface Pose {
  /** An SVG transform for the part, in the drawing's own units. */
  part: CreaturePart;
  move?: string;
}
export const champion = (
  id: CharacterId,
  facing: Facing,
  parts: readonly Pose[],
) => {
  // Arms free, as the fight draws them in a move: nothing in the paws.
  const drawn = creatureSvgRenderer(
    id,
    facing,
    "normal",
    null,
    false,
    "raised",
  );
  return parts
    .map(({ part, move }) => {
      const art = drawn(part).replace(
        /^<svg/,
        '<svg x="0" y="-12" width="200" height="202" overflow="visible"',
      );
      return `<g${move ? ` transform="${move}"` : ""}>${art}</g>`;
    })
    .join("");
};
