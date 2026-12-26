import { alongSpine } from "../../../champion-redesign/kit";
import type { Spine } from "../../../champion-redesign/plush/materials";
import {
  armIn,
  type ArmRest,
  type RestingArm,
} from "../../../champion-redesign/plush/arm-rest";
import { UNDER_SHOULDER } from "../../../champion-redesign/plush/joints";
import type { Sewn } from "../armhole";
import { raisedArm, sleeved, type SleeveCut } from "../sleeve";
import type { TailoredLayer, TailoredLayers, TailorView } from "../types";
import { gauntlet, type Weapon } from "./gauntlet";
import { lames, type Lame } from "./limbs";
import type { Steel } from "./steel";

/** Upper arm, elbow, and a bracer that flares over the paw. */
const PLATES: readonly Lame[] = [
  { from: 0.24, to: 0.42, ease: [2.2, 2.8] },
  { from: 0.38, to: 0.54, ease: [3, 3.6], rivet: true },
  { from: 0.5, to: 0.8, ease: [2, 3.6] },
];
interface ArmoredArms {
  poses: ArmRest;
  /** The quilted sleeve under the plate. */
  sleeve: SleeveCut;
  steel: Steel;
  /**
   * Held up in the paw it casts less with (skins/free-paw.ts): the viewer's
   * left from the front, the far one in profile.
   */
  weapon: Weapon;
}
type Arm = Pick<RestingArm, "spine" | "wrist">;
/** Where an empty fist closes: over the paw, across the arm. */
const fistAt = (spine: Spine) => {
  const [{ x, y, half, dx, dy }] = alongSpine(spine, 1, [0.84, 0.84]),
    turn = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${((half + 2) / 9.6).toFixed(2)})`;
};
/** Both arms in plate, at rest and raised, for a body whose arms hang under it. */
export const armoredArms = (
  { dir, arms }: TailorView,
  { poses, sleeve, steel, weapon }: ArmoredArms,
): TailoredLayers => {
  const armored = (name: string, arm: Arm, sewn: Sewn): TailoredLayer => {
    const coat = sleeved(name, arm, sleeve, sewn);
    return {
      ...coat,
      over: (k) =>
        coat.over!(k) + lames(k, `${name}p`, arm.spine, PLATES, steel),
    };
  };
  /** The free hand wears the same glove, closed along its own arm. */
  const gloved = (layer: TailoredLayer, { spine }: Arm): TailoredLayer => ({
    ...layer,
    over: (k) => layer.over!(k) + gauntlet(steel, fistAt(spine))(k),
  });
  const fist = gauntlet(steel, weapon.grip);
  const armed = (layer: TailoredLayer): TailoredLayer => ({
    under: weapon.held,
    over: (k) => layer.over!(k) + fist(k),
  });
  const isRaised = arms === "raised";
  if (dir === "left") {
    const near = isRaised ? raisedArm([105, 126], 38) : armIn(poses, dir);
    return {
      armR: gloved(armored("near", near, "across"), near),
      ...(!isRaised &&
        poses.far && { armL: armed(armored("far", poses.far, "under")) }),
    };
  }
  const raised = (way: 1 | -1) =>
    raisedArm(
      [100 + way * (UNDER_SHOULDER[0] - 100), UNDER_SHOULDER[1]],
      0,
      way,
      4,
    );
  const one = isRaised ? raised(1) : armIn(poses, dir),
    other = isRaised ? raised(-1) : armIn(poses, dir, true),
    right = armored("r", one, "under"),
    left = armored("l", other, "under");
  // From behind, the paw that holds is on the other side of the picture.
  return dir === "up"
    ? { armR: armed(right), armL: gloved(left, other) }
    : { armR: gloved(right, one), armL: armed(left) };
};
