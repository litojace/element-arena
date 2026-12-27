import { alongSpine, type Pt } from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import {
  CURL,
  FAR_REACH,
  NEAR_REACH,
  OUTER,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import { sleeved, type SleeveCut } from "../../sleeve";
import type { TailoredLayers, TailorView } from "../../types";
import { goldRod } from "../../vestment/porcelain";
import { firstDraft, secondThoughts } from "./brush";
import { INK, PAPER, WET } from "./ware";

/** Wide sleeves to the bend of each arm, their mouths dipped in ink. */
const SLEEVE: SleeveCut = {
  fabric: PAPER,
  ink: INK,
  ease: [2, 4, 6.4],
  cuff: { fabric: WET, share: 0.3, line: "#ffdf7e" },
};
const WRIST = 0.5;
/** A gold ring round an arm, across it at `t`. */
const bangle = (spine: Spine, t: number) => {
  const [{ x, y, half, dx, dy }] = alongSpine(spine, 1, [t, t]) as [
    { x: number; y: number; half: number; dx: number; dy: number },
  ];
  const end = (way: number): Pt => [
    +(x - dy * half * way).toFixed(1),
    +(y + dx * half * way).toFixed(1),
  ];
  const bow: Pt = [+(x + dx * 3).toFixed(1), +(y + dy * 3).toFixed(1)];
  return goldRod(
    `M${end(-1).join(" ")}Q${bow.join(" ")} ${end(1).join(" ")}`,
    INK,
    3,
  );
};
const over = (spine: Spine): Spine => spine.map(([x, y, r]) => [200 - x, y, r]);
const back = (by: number, spine: Spine): Spine =>
  spine.map(([x, y, r]) => [x + by, y, r]);
export const limbs = (view: TailorView): TailoredLayers => {
  const side = view.dir === "left",
    [r, l] = side ? [NEAR_REACH, FAR_REACH] : [REACH, over(REACH)],
    // From behind, what it holds is on the other side of the picture.
    holds = view.dir === "up" ? "armR" : "armL";
  const sleeve = (name: string, spine: Spine, near = false) => ({
    over: sleeved(
      name,
      { spine, wrist: WRIST },
      SLEEVE,
      near ? "across" : "under",
    ).over!,
  });
  const arms = { armR: sleeve("sr", r, side), armL: sleeve("sl", l) };
  const leg = (turn: (s: Spine) => Spine) => () =>
    bangle(back(side ? 2 : 0, turn(OUTER)), 0.62);
  return {
    ...arms,
    [holds]: { ...arms[holds], under: firstDraft(view) },
    legL: { over: leg(over) },
    legR: { over: leg((s) => s) },
    tail: {
      ...(view.stage > 1 && { under: secondThoughts }),
      over: () => bangle(CURL, 0.5),
    },
  };
};
