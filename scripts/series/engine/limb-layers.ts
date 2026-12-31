/**
 * What each limb a scene bends lies over and under in a frame, and the same
 * frame with one of them laid another way: for check-layers.mts. A limb may go
 * from behind a thing to before it only where nobody sees it.
 */
import type { ArmPart, ArmPose } from "./arms";
import type { LegPart } from "./limb-roots";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

export type LimbLayer =
  | "behind its body"
  | "as its body"
  | "over the table, under the bag"
  | "over everything"
  | "past an edge"
  | "over its body";
export interface LaidLimb {
  who: string;
  limb: ArmPart | LegPart;
  layer: LimbLayer;
}

const ARM_LAYERS = {
  behind: "behind its body",
  own: "as its body",
  round: "over the table, under the bag",
  over: "over everything",
} as const satisfies Record<NonNullable<ArmPose["layer"]>, LimbLayer>;
export const layerOfArm = (pose: ArmPose): LimbLayer =>
  pose.overEdge || pose.overAhead !== undefined
    ? "past an edge"
    : ARM_LAYERS[pose.layer ?? "own"];
/** Whether a pose that lies some other way can be laid so: not past an edge,
 *  which only the scene knows. */
export const canBeLaid = (layer: LimbLayer) => layer !== "past an edge";

/** That arm laid as asked, all else as it is. */
function armLaid(pose: ArmPose, asked: LimbLayer): ArmPose {
  const layer = (Object.keys(ARM_LAYERS) as (keyof typeof ARM_LAYERS)[]).find(
    (it) => ARM_LAYERS[it] === asked,
  );
  if (!layer) throw new Error(`An arm can't be laid "${asked}"`);
  return { ...pose, layer, overEdge: undefined, overAhead: undefined };
}
/** Whoever stands there, with the one limb laid another way that the check asks
 *  for, if it is theirs. */
export function laidAsAsked({ laidAs }: Studio, p: Placed): Placed {
  if (laidAs?.who !== p.id) return p;
  const { limb, layer } = laidAs;
  return {
    ...p,
    arms: p.arms?.map((it) => (it.arm === limb ? armLaid(it, layer) : it)),
    legs: p.legs?.map((it) =>
      it.leg === limb ? { ...it, near: layer === "over its body" } : it,
    ),
  };
}
/** Notes how those of one figure lie. */
export function noteLayers({ limbsLaid }: Studio, p: Placed) {
  for (const pose of p.arms ?? [])
    limbsLaid.push({ who: p.id, limb: pose.arm, layer: layerOfArm(pose) });
  for (const { leg, near } of p.legs ?? [])
    limbsLaid.push({
      ...{ who: p.id, limb: leg },
      layer: near ? "over its body" : "behind its body",
    });
}

/** So far off a color must be to be seen as another, of 255. */
const ANOTHER = 24;
/** How many points of the picture change if that limb is laid as asked. */
export async function changesIfLaid(
  studio: Studio,
  asked: LaidLimb,
  draw: () => Promise<void>,
): Promise<number> {
  const { c } = studio,
    picture = () => c.getImageData(0, 0, c.canvas.width, c.canvas.height).data;
  // (Twice: come to from elsewhere in the film, its first drawing still
  // settles, and that would count as a change.)
  await draw();
  await draw();
  const now = picture();
  studio.laidAs = asked;
  try {
    await draw();
  } finally {
    studio.laidAs = undefined;
  }
  const other = picture();
  let changed = 0;
  for (let i = 0; i < now.length; i += 4)
    if (
      Math.abs(now[i] - other[i]) > ANOTHER ||
      Math.abs(now[i + 1] - other[i + 1]) > ANOTHER ||
      Math.abs(now[i + 2] - other[i + 2]) > ANOTHER
    )
      changed++;
  return changed;
}
