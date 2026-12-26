import type { RedesignView } from "../../../../champion-redesign/registry";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";
import { roundHelm, type RoundHelm } from "../props/round-helm";
import { STONE } from "./stone";

const HELM: RoundHelm = {
  head: "terradon",
  shell: fabric("cotton", STONE.base, STONE),
  rim: fabric("cotton", "#8b8177", STONE),
  brow: 66,
  nape: 74,
  top: 40,
  ridge: true,
};
/** Two short horns at its sides, curving up. */
const HORNS: Record<RedesignView, readonly string[]> = {
  down: [
    "M78 63Q54 62 48 42Q46 34 50 31Q54 44 78 47Z",
    "M122 63Q146 62 152 42Q154 34 150 31Q146 44 122 47Z",
  ],
  up: [
    "M78 65Q54 64 48 42Q46 34 50 31Q54 44 78 49Z",
    "M122 65Q146 64 152 42Q154 34 150 31Q146 44 122 49Z",
  ],
  left: ["M98 60Q94 44 106 30Q112 24 116 26Q110 38 116 58Q107 65 98 60Z"],
};
const horn = (k: Kit, name: string, d: string) =>
  k.form(
    d,
    k.linear(
      name,
      [0, 28, 0, 62],
      [
        [0, "#fffaf0"],
        [0.5, "#ecdcc0"],
        [1, "#a88c6a"],
      ],
    ),
    "",
  );
/** A helm of worn stone with a ridge down the middle. */
export const helm = (k: Kit, dir: RedesignView) => {
  const horns = HORNS[dir].map((d, i) => horn(k, `horn${i}`, d)).join("");
  return dir === "left"
    ? roundHelm(k, dir, HELM) + horns
    : horns + roundHelm(k, dir, HELM);
};
