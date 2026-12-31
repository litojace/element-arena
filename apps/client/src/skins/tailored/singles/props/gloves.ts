import {
  alongSpine,
  group,
  line,
  mirrored,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { UNDER_SHOULDER } from "../../../../champion-redesign/plush/joints";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { clothFill, type Fabric } from "../../fabric";
import type { SleevedArm } from "../../pair-of-sleeves";
import { otherArm } from "../../sleeve";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";

/** A glove's hand on a paw that hangs empty, or is raised. */
export interface Gloves {
  cloth: Fabric;
  /** The arms the sleeves are sewn for (SleevedArms), whole. */
  front: SleevedArm;
  left?: SleevedArm;
  near: SleevedArm;
  far?: SleevedArm;
}
/** Its hand, from under the cuff to past the toes, as thick as leather over the paw. */
const hanging =
  (name: string, cloth: Fabric, { spine, wrist }: SleevedArm): Piece =>
  (k) => {
    const spots = alongSpine(spine as Spine, 5, [wrist * 0.86, 0.97]).map(
      (s) => ({ ...s, half: s.half + 1.2 }),
    );
    const side = (way: 1 | -1) =>
      spots.map(({ x, y, dx, dy, half }): Pt => [
        x - dy * half * way,
        y + dx * half * way,
      ]);
    const { x, y, dx, dy, half } = spots[4]!;
    const at = (out: number, on: number): Pt => [
      x - dy * half * out + dx * half * on,
      y + dx * half * out + dy * half * on,
    ];
    const toe = (out: number) => {
      const [a, b] = [at(out, 0.95), at(out, 0.45)];
      return `M${a.map((v) => v.toFixed(1)).join(" ")}L${b.map((v) => v.toFixed(1)).join(" ")}`;
    };
    const [ax, ay] = at(1, 0),
      [bx, by] = at(-1, 0);
    return k.form(
      smooth([
        ...side(1),
        at(0.72, 0.78),
        at(0, 1.08),
        at(-0.72, 0.78),
        ...side(-1).reverse(),
      ]),
      clothFill(k, name, cloth, ax < bx ? [ax, ay, bx, by] : [bx, by, ax, ay]),
      line(toe(0.34) + toe(-0.34), cloth.deep, 1.7, 0.85),
    );
  };
/** The same on a paw raised open (plush/raised-arm.ts), from the shoulder at (0, 0). */
const raised = (name: string, cloth: Fabric, k: Kit) =>
  k.form(
    "M-9.8 12Q-14.8 21 -13.6 28.4Q-11.6 35.2 -6.6 33.2Q-4 38.6 0 38.4Q4 38.6 6.6 33.2Q11.6 35.2 13.6 28.4Q14.8 21 9.8 12Z",
    clothFill(k, name, cloth, [-13, 18, 13, 34]),
    line("M-5.2 33V28.6M5.2 33V28.6", cloth.deep, 1.7, 0.85),
  );
const RAISED_AT = {
  front: `translate(${UNDER_SHOULDER.join(" ")})`,
  near: "translate(105 126) rotate(38)",
};
/** Puts gloves on both paws, under the sleeves' cuffs; `bare` names an arm that is left as it is. */
export const gloved = (
  sleeves: TailoredLayers,
  { dir, arms }: TailorView,
  { cloth, front, left = front, near, far }: Gloves,
  bare: readonly ("armL" | "armR")[] = [],
): TailoredLayers => {
  const up = arms === "raised";
  const hands: Partial<Record<"armL" | "armR", Piece>> =
    dir === "left"
      ? {
          armR: up
            ? (k) => group(raised("glover", cloth, k), RAISED_AT.near)
            : hanging("glover", cloth, near),
          ...(far && !up && { armL: hanging("glovel", cloth, far) }),
        }
      : up
        ? {
            armR: (k) => group(raised("glover", cloth, k), RAISED_AT.front),
            armL: (k) =>
              mirrored(group(raised("glovel", cloth, k), RAISED_AT.front)),
          }
        : {
            armR: hanging("glover", cloth, front),
            armL: hanging("glovel", cloth, otherArm(left)),
          };
  const worn = { ...sleeves };
  for (const arm of ["armL", "armR"] as const) {
    const hand = hands[arm],
      sleeve = sleeves[arm];
    if (!hand || !sleeve || bare.includes(arm)) continue;
    worn[arm] = {
      ...sleeve,
      keep: "",
      over: (k) => hand(k) + (sleeve.over?.(k) ?? ""),
    };
  }
  return worn;
};
