/** The arms folded into the lap of one who sits with its soles to us. The
 *  engine lays a forearm over the torso alone (engine/front-arms.ts), and the
 *  raised feet are in front of that torso's edge: they cut the mitt and what
 *  it wears off there, straight across. Here the forearm lies over both. */
import { foldsIn } from "../../../engine/front-arms";
import { layArm } from "../../../engine/lay-arm";
import { wearsCoat } from "../../../engine/on-its-torso";
import type { DrawsOn } from "../cast/roof-actors";

export const armsOverFeet: DrawsOn = ({ studio, arms, p }) => {
  const solesToUs = p.legs?.some(({ toes }) => toes === "up");
  if (!solesToUs || wearsCoat(studio, p)) return;
  if (studio.figures.facing(p.id) !== "down") return;
  for (const pose of p.arms ?? [])
    if (foldsIn(pose))
      for (const only of ["forearm", "crook"] as const)
        layArm(studio, arms, p, pose, { only, crook: true });
};
