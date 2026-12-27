import {
  group,
  line,
  mirrored,
  ribbon,
} from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { plate } from "../../armor/steel";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { BARK, bracket, grain, INK, mushroom } from "./deadwood";

/**
 * Stage III: what is left of the wood it watches grows from its back, two dead
 * boughs, and on every twig a mushroom that lights the way.
 */
const BOUGH: Spine = [
  [108, 142, 9],
  [146, 126, 8.4],
  [168, 92, 7.4],
  [172, 52, 6],
  [160, 16, 4],
];
const TWIGS =
  "M160 107Q176 106 187 98M170 74Q184 68 191 54M172 48Q188 36 187 18M168 34Q156 22 142 22M160 16Q158 6 162 -2";
const LIGHTS = [
  { x: 188, y: 92, turn: 14, size: 0.9 },
  { x: 193, y: 48, turn: 12, size: 1 },
  { x: 188, y: 10, turn: 10, size: 1.06 },
  { x: 137, y: 14, turn: -16, size: 0.9 },
  { x: 162, y: -7, turn: 2, size: 1.14 },
] as const;
const bough = (k: Kit, name: string) =>
  line(TWIGS, INK, 8) +
  line(TWIGS, BARK.base, 4.8) +
  line(TWIGS, BARK.light, 1.3, 0.7) +
  LIGHTS.map(({ x, y, turn, size }, i) =>
    group(
      mushroom(k, `${name}m${i}`),
      `translate(${x} ${y}) rotate(${turn}) scale(${size})`,
    ),
  ).join("") +
  plate(k, name, ribbon(BOUGH), BARK, {
    span: [134, 60, 178, 84],
    rim: 1.4,
    inner: grain("M130 132Q156 120 166 86M171 78Q171 54 164 32"),
  }) +
  group(bracket(k, `${name}s`), "translate(158 116) rotate(-8) scale(.66)");
export const boughs =
  ({ dir }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? group(
          bough(k, "bn"),
          "translate(124 142) scale(.84 .94) translate(-112 -142)",
        )
      : fromBehindToo(dir, bough(k, "br") + mirrored(bough(k, "bl")));
