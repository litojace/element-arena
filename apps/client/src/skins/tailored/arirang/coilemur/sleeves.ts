import { alongSpine, line, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import {
  endingAt,
  pairOfSleeves,
  RAISED,
  type SleevedArm,
} from "../../pair-of-sleeves";
import { otherArm, type SleeveCut } from "../../sleeve";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";
import { GREEN, INK, RED, WHITE, YELLOW } from "./cloth";

/**
 * A dancer's sleeves: bright silk to the wrist, then the hansam, a length of
 * white cloth sewn on past the paws. It hangs at rest and flies in a dance.
 */
const SLEEVE: SleeveCut = {
  fabric: GREEN,
  ink: INK,
  ease: [2.6, 4.6, 4.4],
  cuff: { fabric: RED, share: 0.24, line: YELLOW.base },
  bow: 2.6,
  crush: 0.55,
};
const LONG = 0.6;
const { front, left, side, far } = ARM_POSES.coilemur;
const ARMS = { front, left, near: side, far } as const;
const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, LONG),
  left: endingAt(left, LONG),
  near: endingAt(side, LONG),
  far: endingAt(far, LONG),
});
/** How far past the paw it goes. */
const PAST = 11;
const hansam =
  (name: string, { spine }: Pick<SleevedArm, "spine">, long = LONG): Piece =>
  (k: Kit) => {
    const [from, , to] = alongSpine(spine, 3, [long - 0.05, 1]),
      length = Math.hypot(to.x - from.x, to.y - from.y) || 1,
      [dx, dy] = [(to.x - from.x) / length, (to.y - from.y) / length],
      reach = length + PAST;
    /** Down the arm, and out to the viewer's right of it. */
    const at = (down: number, out: number): Pt => [
      +(from.x + dx * down + dy * out).toFixed(1),
      +(from.y + dy * down - dx * out).toFixed(1),
    ];
    const p = (down: number, out: number) => at(down, out).join(" ");
    const root = from.half + 3.4,
      end = root + 2.4;
    return k.form(
      `M${p(0, -root)}Q${p(reach * 0.5, -root - 1.6)} ${p(reach - 1, -end)}Q${p(reach + 3.4, -end * 0.5)} ${p(reach, 0)}Q${p(reach - 2.6, end * 0.5)} ${p(reach + 1.6, end)}Q${p(reach * 0.5, root + 1.6)} ${p(0, root)}Q${p(2.4, 0)} ${p(0, -root)}Z`,
      clothFill(k, `${name}h`, WHITE, [...at(6, -root), ...at(6, root)] as [
        number,
        number,
        number,
        number,
      ]),
      fold(
        k,
        `${name}h0`,
        [at(1, -2), at(reach * 0.5, -3), at(reach + 3, -2.4)],
        4,
        WHITE,
        { depth: 0.6 },
      ) +
        fold(
          k,
          `${name}h1`,
          [at(3, 4), at(reach * 0.5, 4.6), at(reach + 3, 5.4)],
          3,
          WHITE,
          { depth: 0.45 },
        ) +
        line(
          `M${p(1.6, -root)}Q${p(4, 0)} ${p(1.6, root)}`,
          WHITE.deep,
          2.6,
          0.45,
        ),
    );
  };
/** The white comes out from under the silk, over the paw it hides. */
const withHansam = (
  layers: TailoredLayers,
  part: "armL" | "armR",
  white: Piece,
): TailoredLayers => {
  const worn = layers[part];
  return {
    [part]: {
      ...worn,
      keep: "",
      over: (k: Kit) => white(k) + (worn?.over?.(k) ?? ""),
    },
  };
};
export const arms = (view: TailorView): TailoredLayers => {
  const worn = sleeves(view),
    raised = view.arms === "raised";
  if (view.dir === "left")
    return {
      ...worn,
      ...withHansam(
        worn,
        "armR",
        hansam("near", raised ? RAISED.near : ARMS.near),
      ),
      ...(worn.armL && withHansam(worn, "armL", hansam("far", ARMS.far))),
    };
  return {
    ...worn,
    ...withHansam(
      worn,
      "armR",
      hansam("r", raised ? RAISED.front : ARMS.front),
    ),
    ...withHansam(
      worn,
      "armL",
      hansam("l", otherArm(raised ? RAISED.front : ARMS.left)),
    ),
  };
};
