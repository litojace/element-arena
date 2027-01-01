import {
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import { bagSleeves, UP, UP_NEAR, type Bags } from "../../bag-sleeves";
import { clothFill } from "../../fabric";
import { holding } from "../../holding";
import { hugged } from "../../hugged";
import type { SleevedArm } from "../../pair-of-sleeves";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";
import { cabbage } from "../props/cabbage";
import { INK, RUBBER, SHADE, YELLOW } from "./cloth";

/**
 * A knitted shirt's sleeves pushed up, long red rubber gloves over them, and
 * in the gloves the cabbage that is being filled leaf by leaf.
 */
const PUSHED_UP: Bags = {
  front: {
    shape:
      "M118 110Q143 112 149.4 129Q151.8 141 148 150Q143 157 137.4 156.4Q134 146 124 139Q124 128 118 110Z",
    outline:
      "M118 110Q143 112 149.4 129Q151.8 141 148 150Q143 157 137.4 156.4Q134 146 124 139",
    ends: [
      [
        [123, 138.4],
        [124, 139],
        [124.6, 135],
        [124, 130],
      ],
    ],
    mouth: [],
    folds: [
      [
        [132, 134],
        [139, 142],
        [143, 156],
      ],
    ],
    paw: "M0 0Z",
  },
  near: {
    shape:
      "M103 110H122Q128 125 124.6 138Q121 147 113.6 151.6Q108 143 98 138Q104 134 103 110Z",
    outline: "M126 128Q126 140 113.6 151.6Q108 143 98 138",
    ends: [
      [
        [126, 130],
        [126, 128],
        [125.6, 124],
        [124.6, 120],
      ],
      [
        [97, 138.4],
        [98, 138],
        [101, 135.6],
        [102.4, 131],
      ],
    ],
    mouth: [],
    folds: [
      [
        [111, 130],
        [113, 139],
        [111, 151],
      ],
    ],
    paw: "M0 0Z",
  },
  far: {
    shape: "M88 122Q74 126 70 137Q69 143 66 147Q74 152 88 150Z",
    outline: "M88 122Q74 126 70 137Q69 143 66 147Q74 152 88 150",
    ends: [],
    mouth: [],
    folds: [],
    paw: "M0 0Z",
  },
  behind: {
    shape: "M120 110Q144 112 152 127Q157 139 153.6 150Q144 157 126 153Z",
    outline: "M120 110Q144 112 152 127Q157 139 153.6 150Q144 157 126 153",
    ends: [],
    mouth: [],
    folds: [
      [
        [142, 134],
        [147, 143],
        [147, 156],
      ],
    ],
    paw: "M0 0Z",
  },
};
const sleeves = bagSleeves({
  bags: PUSHED_UP,
  raised: {
    fabric: YELLOW,
    ink: INK,
    ease: [2.6, 4.4, 4.6],
    crush: 0.9,
  },
  raisedWrist: 0.52,
  shade: SHADE,
  openEnd: () => "",
});

/** A glove round a folded paw: the hand, its flared end, and its fingers. */
interface Glove {
  hand: string;
  end: string;
  fingers: string;
  shine: string;
  span: readonly [number, number, number, number];
}
const FOLDED: Record<"front" | "near" | "far", Glove> = {
  front: {
    hand: "M125.6 138.6Q123 141.4 118.6 141.8Q109.6 143 109.4 149.8Q110 157.8 125 158.6Q133 158.8 138 157Z",
    end: "M125.4 137.6Q134 144.6 138.8 157.6",
    fingers: "M111.6 147.6h5.4M112.6 152.8h5.4",
    shine: "M120 144.4Q126 145.4 129.6 149",
    span: [112, 142, 134, 158],
  },
  near: {
    hand: "M99.6 138.2Q96 144 90.6 146.4Q84 149 85 154.4Q90 160 101.6 157.6Q109 155.6 113.6 151.2Z",
    end: "M99 137.2Q108.4 142 114.2 152.2",
    fingers: "M86.8 150h5M88.4 155h5",
    shine: "M95 147.4Q101 146.8 104.6 149.4",
    span: [86, 142, 112, 158],
  },
  far: {
    hand: "M70.4 139Q65 143.4 60.6 146.6Q56.6 150.6 59.4 154.6Q65 158 72.4 154.6L76 150Z",
    end: "M69.6 138.6Q74.4 143 76.6 151",
    fingers: "M60.4 149.8h4.4M61.6 154h4.2",
    shine: "M66 146.6Q69.6 146 72 148.4",
    span: [58, 142, 76, 158],
  },
};
const glove =
  (name: string, { hand, end, fingers, shine, span }: Glove): Piece =>
  (k) =>
    k.form(
      hand,
      clothFill(k, `glove${name}`, RUBBER, [...span]),
      line(shine, "#ffffff", 2.2, 0.6) + line(fingers, INK, 1.7, 0.75),
    ) +
    line(end, INK, 6) +
    line(end, RUBBER.base, 3.6) +
    line(end, RUBBER.light, 1.2, 0.9);
/** On a raised arm the glove is round the open paw: the hand hangs from (0, 0). */
const OPEN = {
  hand: "M-10 -17Q-13.4 -8 -13 -1Q-16.4 4 -12.4 8.6Q-8.4 12.6 -4.4 11Q0 15 4.4 11Q8.4 12.6 12.4 8.6Q16.4 4 13 -1Q13.4 -8 10 -17Z",
  fingers: "M-5 10.6L-4 5M5 10.6L4 5",
  end: "M-11.4 -16.6Q0 -12.6 11.4 -16.6",
  shine: "M-8 -9Q-9.6 -3 -7.6 2",
  span: [-10, -10, 10, 8],
} as const;
const raisedGlove = (
  name: string,
  { spine }: SleevedArm,
  way: 1 | -1 = 1,
): Piece => {
  const [[fromX, fromY], [x, y]] = spine.slice(-2),
    turn = (Math.atan2(fromX - x, y - fromY) * 180) / Math.PI;
  return (k) =>
    group(
      glove(name, { ...OPEN, span: [...OPEN.span] })(k),
      `translate(${way === 1 ? x : 200 - x} ${y}) rotate(${(way * turn).toFixed(1)})`,
    );
};
const gloves = (view: TailorView): TailoredLayers => {
  if (view.arms === "raised")
    return view.dir === "left"
      ? { armR: { over: raisedGlove("near", UP_NEAR) } }
      : {
          armR: { over: raisedGlove("r", UP) },
          armL: { over: raisedGlove("l", UP, -1) },
        };
  if (view.dir === "left")
    return {
      armR: { over: glove("near", FOLDED.near) },
      armL: { over: glove("far", FOLDED.far) },
    };
  if (view.dir === "up") return {};
  const right = glove("r", FOLDED.front);
  return {
    armR: { over: right },
    armL: { over: (k) => mirrored(glove("l", FOLDED.front)(k)) },
  };
};

/** Between both gloves from the front; from the side, past the near one. */
const HELD: Record<"down" | "left", { at: Pt; size: number; turn: number }> = {
  down: { at: [100, 136], size: 1.06, turn: 0 },
  left: { at: [75, 138], size: 1, turn: -10 },
};
const inGloves =
  (from: keyof typeof HELD): Piece =>
  (k: Kit) =>
    slungProp("cabbage", cabbage(k, { ...HELD[from], ink: INK }));
export const arms = (view: TailorView): TailoredLayers => {
  const worn = sleeves(view),
    hands = gloves(view);
  const layer = (part: "armL" | "armR") => {
    const sleeve = worn[part],
      hand = hands[part];
    return {
      ...sleeve,
      over: (k: Kit) => (sleeve?.over?.(k) ?? "") + (hand?.over?.(k) ?? ""),
    };
  };
  return holding(
    { armL: layer("armL"), armR: layer("armR") },
    hugged(view, { down: inGloves("down"), left: inGloves("left") }, 20),
  );
};
