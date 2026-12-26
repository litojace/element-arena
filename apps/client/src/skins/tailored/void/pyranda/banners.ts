import { flat, group, line } from "../../../../champion-redesign/kit";
import { mirrored } from "../../../../champion-redesign/kit";
import { plate, rune } from "../../armor/steel";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { cape } from "./armor";
import { BANNER, BASALT, embers, INK } from "./basalt";

/**
 * Stage III: the war banners of an army long gone, flown from two spears on
 * its back. The wind has had their ends, and the fire still has the edge.
 */
const CLOTH =
  "M158 -8Q174 -16 188 -8Q202 0 216 -8L211 6L219 16L206 21L214 33L200 33L203 46L188 42Q172 34 150 42Z";
const TORN = "M216 -8L211 6L219 16L206 21L214 33L200 33L203 46L188 42";
const FLAME =
  "M187 29Q175 25 177 15Q178 9 183 5Q183 10 186 11Q186 2 194 -3Q194 4 198 8Q202 14 199 21Q196 28 187 29Z";
const banner = (k: Kit, name: string) =>
  k.form(
    CLOTH,
    clothFill(k, name, BANNER, [152, 0, 214, 26]),
    fold(
      k,
      `${name}a`,
      [
        [170, -14],
        [166, 14],
        [168, 40],
      ],
      9,
      BANNER,
      {
        depth: 0.8,
      },
    ) +
      fold(
        k,
        `${name}b`,
        [
          [200, -4],
          [196, 18],
          [198, 46],
        ],
        8,
        BANNER,
        {
          depth: 0.8,
        },
      ) +
      flat(FLAME, INK, 0.85) +
      line(TORN, INK, 9, 0.6) +
      line(TORN, BASALT.rune, 4.6) +
      line(TORN, BASALT.hot, 1.6),
  );
const spear = (k: Kit, name: string) =>
  banner(k, name) +
  line("M117.6 130.6L160 -14", INK, 8) +
  line("M117.6 130.6L160 -14", BASALT.base, 4.8) +
  line("M116.6 130.6L159 -14", BASALT.light, 1.3, 0.85) +
  plate(k, `${name}s`, "M153 -12L161 -36L168 -8L160 -12Z", BASALT, {
    span: [154, -30, 167, -10],
    rim: 1.2,
  }) +
  rune(BASALT, "M161 -26L160 -17", 1.1) +
  line("M152 13L157 14.6M148 27L153 28.6M155 1L161 2.6", INK, 4.6) +
  line("M152 13L157 14.6M148 27L153 28.6M155 1L161 2.6", BASALT.light, 2);
const flown = (k: Kit) =>
  group(spear(k, "br"), "translate(-4 0)") +
  mirrored(group(spear(k, "bl"), "translate(-4 0)")) +
  embers(
    [
      [199, 56],
      [1, 58],
      [188, 58],
    ],
    2,
  );
/** What is on its back: the banners, and in profile the cape. */
export const back =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    (stage < 3
      ? ""
      : dir === "left"
        ? group(
            spear(k, "bn"),
            "translate(114 0) scale(.66 1) translate(-116 0)",
          )
        : fromBehindToo(dir, flown(k))) +
    (dir === "left" ? cape(k, "left") : "");
