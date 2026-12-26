import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { STEEL } from "./steel";

/**
 * A scabbard on each ear: the back of it a shell of steel that ends in a
 * point, a band across it in front. The tall ear fills its own; the other
 * flops out of the mouth of its as it always did.
 */
const SHELL = {
  tall: "M74 72Q56.6 36 65.6 11Q70 -1 75.4 -11Q83.4 -1 89.4 14Q98 38 96 70Z",
  short:
    "M105 70Q103 42 112.6 23Q116 15 122.6 9Q128 15 132.6 24Q136 44 130 70Z",
};
const RIDGE = { tall: "M80 60Q71 32 76 6", short: "M116 60Q115 40 122 21" };
const shell = (k: Kit, name: string, cut: keyof typeof SHELL, seen: boolean) =>
  plate(k, name, SHELL[cut], STEEL, {
    span: cut === "tall" ? [62, 20, 97, 34] : [103, 34, 135, 46],
    rim: 1.8,
    inner: seen
      ? line(RIDGE[cut], STEEL.deep, 3.4) + line(RIDGE[cut], STEEL.light, 1.2)
      : "",
  }) + (seen ? rune(STEEL, RIDGE[cut], 1.2) : "");
/** The band that holds it on, over the ear. */
const BAND = {
  tall: "M66 47Q80 41 95 45L96 56Q82 52 69.6 58Z",
  short: "M103.6 50Q117 45 134 49L133.6 60Q118 56 104 61Z",
};
const band = (k: Kit, name: string, cut: keyof typeof BAND) =>
  plate(k, name, BAND[cut], STEEL, {
    span: cut === "tall" ? [66, 42, 96, 56] : [104, 46, 134, 60],
    rim: 1.2,
  }) +
  rivets(
    STEEL,
    cut === "tall"
      ? [
          [72, 50.6],
          [90, 49],
        ]
      : [
          [109, 53.6],
          [128, 53.6],
        ],
    1.4,
  );
/** In profile the tall ear is the far one (plush/astrabun.ts). */
const PLACE = {
  left: { tall: "translate(11 0)", short: "translate(-1 0)" },
  round: { tall: "", short: "" },
};
export const scabbards = ({ dir }: TailorView): TailoredLayer => {
  const back = dir === "up",
    at = PLACE[dir === "left" ? "left" : "round"],
    both = (one: (cut: "tall" | "short") => string) =>
      group(one("tall"), at.tall) + group(one("short"), at.short);
  // From behind one sees the shells alone, and the end of the ear that flops.
  if (back)
    return {
      over: (k) => mirrored(both((cut) => shell(k, cut, cut, true))),
    };
  return {
    under: (k) => both((cut) => shell(k, cut, cut, false)),
    over: (k) => both((cut) => band(k, `${cut}b`, cut)),
  };
};
