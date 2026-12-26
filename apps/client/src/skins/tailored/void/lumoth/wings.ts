import { group, line } from "../../../../champion-redesign/kit";
import { opening, plate, rivets, type Steel } from "../../armor/steel";
import { paired } from "../../pair";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { INK, STEEL, TARNISH } from "./steel";

/**
 * Its own moth wings, beaten in steel on ribs of gold: whole edges at Stage I,
 * notched at II, great and torn through at III with its light in the tears.
 */
const UPPER = {
  whole: "M112 130Q126 84 156 64Q174 54 180 68Q184 89 175 107Q160 125 112 133Z",
  torn: "M112 130Q124 88 152 60L150 48L163 55Q176 50 182 62Q186 76 183 88L171 89L180 97Q176 108 168 114L159 106L159 121Q138 130 112 133Z",
};
const LOWER = {
  whole:
    "M112 131Q144 116 169 126Q183 137 175 150Q169 158 162 160Q160 164 163 170Q152 171.6 145 164Q124 160 112 140Z",
  torn: "M112 131Q144 116 169 126Q181 134 178 145L165 144L171 153L160 158Q159 165 164 174Q152 174 146 165L146 152L136 161Q121 156 112 140Z",
};
const RIBS = {
  upper:
    "M116 126Q138 88 168 62M118 128Q150 112 180 82M118 130Q144 124 168 111",
  lower: "M116 134Q144 131 175 138M116 138Q140 146 158 166",
};
/** The moons of its wings, gone dark but for a sliver. */
const moon = (k: Kit, name: string, x: number, y: number, r: number) =>
  group(
    plate(
      k,
      name,
      `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`,
      TARNISH,
      {
        span: [-r, -r, r, r],
        rim: 1,
      },
    ) +
      opening(
        k,
        `${name}o`,
        STEEL,
        `M${-r * 0.5} ${-r * 0.5}Q${r * 0.7} 0 ${-r * 0.5} ${r * 0.5}Q0 0 ${-r * 0.5} ${-r * 0.5}Z`,
        [0, 0, r],
      ),
    `translate(${x} ${y})`,
  );
const TEARS = {
  upper: [
    [
      "M130 118Q141 107 146 98L148 102L157 93Q152 108 145 111L143 108Q138 115 130 118Z",
      [144, 107, 15],
    ],
    [
      "M144 86Q150 76 160 70Q158 77 153 79L154 82Q149 86 144 86Z",
      [152, 78, 10],
    ],
  ],
  lower: [
    [
      "M128 139Q140 136 152 139L149 142L156 146Q144 147 138 143L137 141Z",
      [142, 141, 14],
    ],
  ],
} as const;
const sheet = (
  k: Kit,
  name: string,
  s: Steel,
  d: string,
  ribs: string,
  span: readonly [number, number, number, number],
  tears: readonly (readonly [string, readonly [number, number, number]])[],
) =>
  plate(k, name, d, s, {
    span,
    rim: 1.8,
    inner:
      line(ribs, INK, 5.4, 0.9) +
      line(ribs, TARNISH.base, 3.2) +
      line(ribs, TARNISH.edge, 1, 0.8),
  }) +
  tears
    .map(([tear, light], i) => opening(k, `${name}t${i}`, STEEL, tear, light))
    .join("");
const upper = (k: Kit, name: string, stage: number) =>
  sheet(
    k,
    `${name}u`,
    STEEL,
    UPPER[stage < 2 ? "whole" : "torn"],
    RIBS.upper,
    [128, 70, 172, 128],
    TEARS.upper.slice(0, stage - 1),
  ) +
  moon(
    k,
    `${name}um`,
    stage < 2 ? 166 : 170,
    stage < 2 ? 84 : 75,
    stage < 2 ? 9.6 : 7.4,
  );
const lower = (k: Kit, name: string, stage: number) =>
  sheet(
    k,
    `${name}l`,
    STEEL,
    LOWER[stage < 2 ? "whole" : "torn"],
    RIBS.lower,
    [120, 124, 172, 162],
    stage < 3 ? [] : TEARS.lower,
  ) +
  rivets(
    STEEL,
    [
      [122, 131],
      [132, 128],
    ],
    1.8,
  );
const SIZE = [1, 1.08, 1.3] as const,
  /** In profile a wing reaches further out of the picture. */
  SIDE = [1, 1.08, 1.23] as const;
const grown = (art: string, size: number) =>
  group(art, `translate(112 131) scale(${size}) translate(-112 -131)`);
export const wings = ({ dir, stage }: TailorView): TailoredLayer => ({
  keep: "",
  over: (k) => {
    if (dir === "left")
      return grown(
        group(lower(k, "n", stage), "translate(-5 1) rotate(-3 112 130)") +
          group(upper(k, "n", stage), "translate(-4 2) rotate(17 112 130)"),
        SIDE[stage - 1]!,
      );
    const one = (name: string) =>
      grown(lower(k, name, stage) + upper(k, name, stage), SIZE[stage - 1]!);
    return paired(dir, one("r"), one("l"));
  },
});
