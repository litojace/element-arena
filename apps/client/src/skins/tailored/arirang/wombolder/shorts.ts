import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";
import { BLUE } from "./cloth";
import { thighOf, thighRound } from "./satba";

/**
 * Wide cotton shorts that end above the knee, a white line round each leg. The
 * belly lies over the legs, so both wear them.
 */
const leg =
  (x: number): Piece =>
  (k) => {
    const hem = (y: number) =>
      `M${x - 16.4} ${y}Q${x} ${y + 4.6} ${x + 16.4} ${y}`;
    return k.form(
      `M${x - 13} 146H${x + 13}Q${x + 15.6} 154 ${x + 16.6} 164.4Q${x} 169.4 ${x - 16.6} 164.4Q${x - 15.6} 154 ${x - 13} 146Z`,
      clothFill(k, "short", BLUE, [x - 14, 150, x + 14, 164]),
      fold(
        k,
        "sf",
        [
          [x + 3, 150],
          [x + 5, 158],
          [x + 4, 167],
        ],
        6,
        BLUE,
        { depth: 0.6 },
      ) +
        line(hem(162), "#ffffff", 2) +
        flat(
          `M${x - 18} 164.6Q${x} 169 ${x + 18} 164.6V170H${x - 18}Z`,
          BLUE.deep,
          0.4,
        ),
    );
  };
const MIDDLE: Record<RedesignView, readonly [number, number]> = {
  down: [83, 117],
  left: [88, 112],
  up: [83, 117],
};
export const shorts = ({ dir, facing }: TailorView): TailoredLayers => {
  const [left, right] = MIDDLE[dir],
    bound = thighOf(facing);
  const worn = (x: number, part: typeof bound): Piece =>
    part === bound ? (k) => leg(x)(k) + thighRound(x)(k) : leg(x);
  return {
    legL: { over: worn(left, "legL") },
    legR: { over: worn(right, "legR") },
  };
};

/** The part on the belly, cut between the legs. */
const CUT: Record<"front" | "side", { seat: string; hem: string }> = {
  front: {
    seat: "M69 144H131L134 163Q118 169 102.6 165L100 158.6L97.4 165Q82 169 66 163Z",
    hem: "M67 160.4Q82 166.4 98.4 162.2M133 160.4Q118 166.4 101.6 162.2",
  },
  side: {
    seat: "M71.4 144H131L133.6 163Q118 169 102.6 165.4L100 161L97.4 165.4Q83 169 69.4 163.4Z",
    hem: "M70 160.8Q83 166.4 98.2 162.8M133 160.4Q118 166.4 101.8 162.8",
  },
};
export const seat = (k: Kit, { dir, facing }: TailorView) => {
  const { seat: cut, hem } = CUT[dir === "left" ? "side" : "front"],
    [left, right] = MIDDLE[dir];
  return k.form(
    cut,
    clothFill(k, "seat", BLUE, [70, 148, 130, 162]),
    fold(
      k,
      "seatl",
      [
        [80, 148],
        [77, 156],
        [78, 167],
      ],
      -5,
      BLUE,
      { depth: 0.6 },
    ) +
      fold(
        k,
        "seatr",
        [
          [120, 148],
          [123, 156],
          [122, 167],
        ],
        5,
        BLUE,
        { depth: 0.6 },
      ) +
      line("M100 146V160", BLUE.deep, 1.3, 0.8) +
      line(hem, "#ffffff", 2) +
      (facing === "left"
        ? ""
        : thighRound(facing === "down" ? left : right)(k)),
  );
};
