/**
 * Fawnfare in a pose as one SVG, by the rig's own pieces and placing
 * (story/fawnfare/): for looking at a drawing quickly. What goes to the owner
 * comes from the game (pictures.spec.ts).
 */
import type { Stage } from "../../../apps/client/src/story/fawnfare/anatomy";
import {
  drawnView,
  placeFawn,
  type Facing,
} from "../../../apps/client/src/story/fawnfare/placement";
import { stageArt } from "../../../apps/client/src/story/fawnfare/pieces";
import {
  fawnPose,
  type FawnPoseInput,
} from "../../../apps/client/src/story/fawnfare/poses";

export type StillOrder = Omit<FawnPoseInput, "view" | "time"> & {
  facing: Facing;
  time?: number;
};

/** Its pieces round the ground's middle, art units. */
export function stillSvg({ facing, ...o }: StillOrder) {
  const art = stageArt(o.stage);
  const byFrame = new Map(art.pieces.map((p) => [p.frame, p.svg]));
  const view = drawnView(facing);
  const pose = fawnPose({ time: 0, ...o, view });
  return placeFawn(o.stage, facing, pose)
    .pieces.map(
      (p) =>
        `<g transform="translate(${p.x} ${p.y}) rotate(${(p.rot * 180) / Math.PI}) scale(${p.sx} ${p.sy}) translate(${-p.pivot[0]} ${-p.pivot[1]})">${byFrame.get(p.frame)}</g>`,
    )
    .join("");
}
export const stageDefs = (stage: Stage) => stageArt(stage).defs;
