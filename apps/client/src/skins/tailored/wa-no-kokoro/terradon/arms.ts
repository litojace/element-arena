import type { Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { closedOn, type HandOf } from "../../closed-paw";
import { drape } from "../../drape";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { warFan } from "../../props/war-fan";
import type { SleeveCut } from "../../sleeve";
import type { Piece, TailoredLayers, TailorView } from "../../types";
import { lacedPlates } from "../laced-plates";
import { CREAM, GOLD, INK, PAW, PLATES, VERMILION } from "./cloth";

/**
 * His arms: cream sleeves bound at the wrist in gold, a laced guard (sode)
 * hung over each, and the folded war fan in one paw.
 */
const SLEEVE: SleeveCut = {
  fabric: CREAM,
  ink: INK,
  ease: [2.2, 2.6, 2.4],
  cuff: { fabric: GOLD, share: 0.2, line: VERMILION.base },
  crush: 0.8,
};
const LONG = 0.76;
const { front, side, far } = ARM_POSES.terradon;
const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, LONG),
  near: endingAt(side, LONG),
  far: endingAt(far, LONG),
});

/** The edges of a guard above and below, and how high it hangs. */
type Guard = readonly [
  top: readonly [y: number, left: number, right: number],
  foot: readonly [y: number, left: number, right: number],
];
const GUARD: Record<TailorView["arms"], Record<"front" | "near", Guard>> = {
  rest: {
    front: [
      [116, 116, 135],
      [141, 124, 148.6],
    ],
    near: [
      [117, 96, 116],
      [142, 91, 115],
    ],
  },
  raised: {
    front: [
      [116, 106, 132],
      [138, 105, 133],
    ],
    near: [
      [117, 94, 116],
      [140, 88, 113],
    ],
  },
};
const FAR_GUARD: Guard = [
  [120, 77, 92],
  [141, 66, 84],
];
const guard =
  ([[y0, l0, r0], [y1, l1, r1]]: Guard): Piece =>
  (k) =>
    lacedPlates(k, "guard", PLATES, {
      on: drape([
        [y0, l0, r0, 1.6],
        [y1, l1, r1, 2.4],
      ]),
      from: y0,
      to: y1,
      rows: 4,
      laces: [-0.5, 0, 0.5],
    });
const mirrored = ([top, foot]: Guard): Guard => {
  const over = ([y, left, right]: Guard[0]) =>
    [y, 200 - right, 200 - left] as const;
  return [over(top), over(foot)];
};

interface Held {
  /** Where the paw closes, which way the fan points, and the wrist. */
  grip: Pt;
  points: number;
  wrist: Pt;
  size: number;
}
const FAN = { below: 9, above: 37 };
const FRONT: Record<TailorView["arms"], Held> = {
    rest: { grip: [142, 155], points: -52, wrist: [136.6, 145], size: 1 },
    raised: { grip: [119, 152], points: -6, wrist: [119, 138], size: 1.3 },
  },
  PROFILE: Record<TailorView["arms"], Held> = {
    rest: { grip: [90.4, 155], points: 212, wrist: [97, 146], size: 1 },
    raised: { grip: [92, 154], points: 137, wrist: [97, 138], size: 1.25 },
  };
const fanIn = (whose: HandOf, { grip: [x, y], points, wrist, size }: Held) => {
  const a = (points * Math.PI) / 180;
  const at = (along: number): Pt => [
    x + Math.cos(a) * along,
    y + Math.sin(a) * along,
  ];
  return closedOn(
    whose,
    { ...PAW, at: [x, y], lean: points + 90, wrist, size },
    (k) => slungProp("fan", warFan(k, at(-FAN.below), at(FAN.above))),
  );
};
const otherSide = ({ grip, points, wrist, size }: Held): Held => ({
  grip: [200 - grip[0], grip[1]],
  points: 180 - points,
  wrist: [200 - wrist[0], wrist[1]],
  size,
});
const fan = ({ dir, arms }: TailorView): TailoredLayers => {
  if (dir === "left")
    return { armR: fanIn({ dir, arm: "armR" }, PROFILE[arms]) };
  return dir === "up"
    ? { armL: fanIn({ dir, arm: "armL" }, otherSide(FRONT[arms])) }
    : { armR: fanIn({ dir, arm: "armR" }, FRONT[arms]) };
};
/** The guards hang over sleeve and paw alike. */
const guarded = (
  layers: TailoredLayers,
  { dir, arms }: TailorView,
): TailoredLayers => {
  const over = (layer: "armR" | "armL", place: Guard): TailoredLayers => ({
    [layer]: {
      ...layers[layer],
      over: ((k) =>
        (layers[layer]?.over?.(k) ?? "") + guard(place)(k)) as Piece,
    },
  });
  if (dir === "left")
    return {
      ...layers,
      ...over("armR", GUARD[arms].near),
      ...(arms === "rest" && over("armL", FAR_GUARD)),
    };
  const right = GUARD[arms].front;
  return {
    ...layers,
    ...over("armR", right),
    ...over("armL", mirrored(right)),
  };
};
export const arms = (view: TailorView) =>
  guarded(holding(sleeves(view), fan(view)), view);
