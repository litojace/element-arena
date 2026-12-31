import { group, line } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { livingLight } from "../../glow";
import { plate, rivets } from "../../armor/steel";
import type { Kit, TailorView } from "../../types";
import { openEye } from "./eye";
import { INK, IRON, LEATHER, PAGE } from "./iron";

/**
 * The Book of Verdicts, chained to its gorget: old leather in iron corners, its
 * clasp an eye that reads whoever stands before it.
 */
const COVER = "M-19 -15Q0 -17.4 19 -15V15Q0 17.4 -19 15Z",
  CORNER = "M-20.4 -16.4L-8 -17.2L-9.6 -12.4Q-15 -11.4 -15.6 -5.6L-20.4 -4.4Z";
const corners = (k: Kit) =>
  ["", "scale(-1 1)", "scale(1 -1)", "scale(-1 -1)"]
    .map((turn, i) =>
      group(
        plate(k, `co${i}`, CORNER, IRON, {
          span: [-20, -16, -9, -6],
          rim: 1,
        }) + rivets(IRON, [[-15, -12]], 1.3),
        turn,
      ),
    )
    .join("");
const closed = (k: Kit) =>
  // Its pages show under the cover.
  k.form(
    "M-18 -11H18.4V18.6Q0 21.6 -18 18.6Z",
    PAGE.light,
    line("M-19 16Q0 19 19 16M-19 18.4Q0 21.4 19 18.4", PAGE.deep, 1.1, 0.9),
  ) +
  k.form(
    COVER,
    clothFill(k, "cover", LEATHER, [-16, -14, 16, 14]),
    line(
      "M-13.4 -10.4Q0 -12 13.4 -10.4V10.4Q0 12 -13.4 10.4Z",
      IRON.rune,
      1.2,
      0.8,
    ),
  ) +
  corners(k) +
  livingLight(openEye(k, "clasp", "scale(.92)"), IRON.rune);
const PLACE = {
  down: { at: "translate(100 152)", size: [0.92, 1, 1.08] },
  left: { at: "translate(67 151)", size: [0.62, 0.68, 0.72] },
} as const;
/** Two chains up to the gorget. */
const CHAINS = {
  down: "M83 141Q80 131 84 122M117 141Q120 131 116 122",
  left: "M58 142Q66 132 78 122M77 142Q86 134 92 123",
};
export const book = (k: Kit, { dir, stage }: TailorView) => {
  if (dir === "up") return "";
  const { at, size } = PLACE[dir],
    s = size[stage - 1];
  return (
    line(CHAINS[dir], INK, 5) +
    `<path d="${CHAINS[dir]}" fill="none" stroke="${IRON.light}" stroke-width="2.6" stroke-dasharray="3.4 1.6" stroke-linecap="round"/>` +
    group(
      closed(k),
      `${at} scale(${dir === "left" ? s * 0.94 : s} ${dir === "left" ? s * 1.4 : s})`,
    )
  );
};
