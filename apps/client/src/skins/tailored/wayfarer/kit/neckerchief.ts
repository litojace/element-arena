import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { RUST } from "./cloth";
import { compassPin } from "./pin";

/** Rolled round the neck, under the head. */
const ROLL: Record<RedesignView, string> = {
  down: "M73 111Q100 121 127 111Q131.4 116.4 127.6 122.4Q100 133.6 72.4 122.4Q68.6 116.4 73 111Z",
  left: "M76 111.6Q98 121 123 110.6Q126.8 115.6 123.4 121.4Q97 132.6 74.6 122.4Q71.6 116.6 76 111.6Z",
  up: "M73 109Q100 118 127 109Q131 114 127.6 119Q100 128 72.4 119Q69 114 73 109Z",
};
const CREASE: Record<RedesignView, string> = {
  down: "M74 118.4Q100 129 126 118.4",
  left: "M76.4 118.6Q98 128 122 117.4",
  up: "M74 115Q100 123.6 126 115",
};
/** Where the pin closes the garment, below the roll. */
const PINNED = {
  down: [100, 130],
  left: [83, 128.4],
} as const satisfies Record<"down" | "left", Pt>;

/**
 * In profile, where what the near arm wears comes out from under the roll,
 * front to back: the arm is drawn over the body, and would cover the roll.
 */
export const UNDER_ROLL: readonly Pt[] = [
  [76, 123],
  [86, 125.8],
  [100, 126.2],
  [112, 124.2],
  [122, 120.4],
  [128, 114],
];

/** The two short ends that come out from under the pin, `long` of their length. */
const ends = (k: Kit, [x, y]: Pt, half: number, long: number) =>
  ([-1, 1] as const)
    .map((way) => {
      const at = (dx: number, dy: number) =>
        `${(x + way * dx * half).toFixed(1)} ${y + dy * long}`;
      return k.form(
        `M${at(-1, 0)}Q${at(3, 8)} ${at(4, 15.6)}Q${at(8, 15.4)} ${at(12.4, 12)}Q${at(10, 4)} ${at(5, -1)}Z`,
        clothFill(k, way < 0 ? "endl" : "endr", RUST, [
          x - 9,
          y,
          x + 10,
          y + 14,
        ]),
        line(`M${at(3.4, 4)}Q${at(6, 9)} ${at(7, 14)}`, RUST.deep, 1.1, 0.7),
      );
    })
    .join("");

/**
 * The neckerchief, and the pin that holds its ends and the garment together.
 * From behind, the point of the folded square lies between the shoulders.
 * Its ends are cut short (`long` under 1) over a thing held on the chest.
 */
export const neckerchief = (
  k: Kit,
  dir: RedesignView,
  ink: string,
  long = 1,
) => {
  const roll = k.form(
    ROLL[dir],
    clothFill(k, "roll", RUST, [74, 112, 128, 126]),
    line(CREASE[dir], RUST.deep, 1.5, 0.7) +
      line(CREASE[dir], RUST.light, 1, 0.6).replace(
        "<path",
        '<path transform="translate(0 1.5)"',
      ) +
      flat("M60 100H140V114H60Z", RUST.deep, 0.45),
  );
  if (dir === "up")
    return (
      k.form(
        "M80 118Q100 125 120 118Q113 131 100 138Q87 131 80 118Z",
        clothFill(k, "point", RUST, [84, 118, 116, 134]),
        line(
          "M90 123Q95 130 100 134M109 123Q105 129 101 132",
          RUST.deep,
          1.1,
          0.6,
        ),
      ) + roll
    );
  const at = PINNED[dir];
  return (
    ends(k, at, dir === "left" ? 0.72 : 1, long) +
    roll +
    compassPin(dir, at, ink)
  );
};
