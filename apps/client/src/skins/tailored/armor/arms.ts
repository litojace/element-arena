import { alongSpine } from "../../../champion-redesign/kit";
import type { Spine } from "../../../champion-redesign/plush/materials";
import type { ArmRest } from "../../../champion-redesign/plush/arm-rest";
import { armsIn, type PlacedArm } from "../arms-in";
import { sleeved, type SleeveCut } from "../sleeve";
import type { TailoredLayer, TailoredLayers, TailorView } from "../types";
import { gauntlet, type FistSeen, type Weapon } from "./gauntlet";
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
  /** In the paw that holds (arms-in.ts). */
  weapon: Weapon;
}
/** Where an empty fist closes: over the paw, across the arm. */
const fistAt = (spine: Spine) => {
  const [{ x, y, half, dx, dy }] = alongSpine(spine, 1, [0.84, 0.84]),
    turn = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${((half + 2) / 9.6).toFixed(2)})`;
};
/** Which side of its fist an arm shows in a view. */
const fistSeen = ({ dir }: TailorView, name: PlacedArm["name"]): FistSeen => ({
  shows: dir === "up" || name === "near" ? "back" : "fingers",
  knuckles: name === "r" ? 1 : -1,
});
/** Both arms in plate, at rest and raised, for a body whose arms hang under it. */
export const armoredArms = (
  view: TailorView,
  { poses, sleeve, steel, weapon }: ArmoredArms,
): TailoredLayers => {
  const { free, holding } = armsIn(view, poses);
  /** One arm in plate, and the glove its fist is closed in. */
  const armored = (
    { name, arm, sewn }: PlacedArm,
    grip: string,
  ): TailoredLayer => {
    const coat = sleeved(name, arm, sleeve, sewn),
      glove = gauntlet(steel, grip, fistSeen(view, name));
    return {
      ...coat,
      over: (k) =>
        coat.over!(k) +
        lames(k, `${name}p`, arm.spine, PLATES, steel) +
        glove(k),
    };
  };
  return {
    // The free hand wears the same glove, closed along its own arm.
    ...(free && {
      [free.part]: armored(free, fistAt(free.arm.spine)),
    }),
    ...(holding && {
      [holding.part]: {
        ...armored(holding, weapon.grip),
        under: weapon.held,
      },
    }),
  };
};
