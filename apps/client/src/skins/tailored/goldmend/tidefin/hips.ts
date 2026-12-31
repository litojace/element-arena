import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, TailorView } from "../../types";
import { goldLine, goldwork } from "../../vestment/porcelain";
import { scallop } from "./scallop";
import { pearl, SEA } from "./ware";

/**
 * At its hips, a fin of sea-blue silk on each side, spread as a fish spreads
 * it to stand still, and a belt of pearls that a shell closes.
 */
const FIN =
    "M121 136Q138 133 153 139Q149 144 152 150Q144 151 145 158Q137 157 135 164Q126 158 121 150Z",
  RAYS = "M123 139L149 140M123 142L148 149M123 146L142 156M123 149L134 161",
  EDGE = "M153 139Q149 144 152 150Q144 151 145 158Q137 157 135 164";
const fin = (k: Kit, name: string) =>
  k.form(
    FIN,
    clothFill(k, name, SEA, [122, 136, 150, 160]),
    fold(
      k,
      `${name}f`,
      [
        [122, 143],
        [135, 146],
        [150, 146],
      ],
      8,
      SEA,
      { depth: 0.7 },
    ) +
      goldLine(RAYS, 1.3) +
      line(EDGE, "#f4fbff", 4.4),
  );
const BELT = {
  round: "M68 134Q100 145 132 134L133 140.6Q100 152 67 140.6Z",
  left: "M71 134Q100 145 128 134L129 140.6Q100 152 70 140.6Z",
};
/** Pearls along the belt, clear of its shell. */
const strung = (k: Kit, spots: readonly number[], middle = 100) =>
  spots
    .map((x, i) =>
      pearl(
        k,
        `belt${i}`,
        x,
        +(143.6 - ((x - middle) * (x - middle)) / 160).toFixed(1),
        2.2,
      ),
    )
    .join("");
/** Strings that hang from the shell, a pearl drop at the end of each. */
const drops = (k: Kit) =>
  goldLine("M-6 3Q-8 9 -7 13M0 4V17M6 3Q8 9 7 13", 1.3) +
  pearl(k, "d1", -7, 14, 2.3) +
  pearl(k, "d2", 0, 18, 3) +
  pearl(k, "d3", 7, 14, 2.3);
export const buckle = (k: Kit, at: string) =>
  group(
    drops(k) +
      group(
        scallop(k, "buckle", { tall: 15, wide: 12, ribs: 5, spread: 84 }),
        "translate(0 6)",
      ),
    at,
  );
/** In profile the near one, on the gown. */
export const nearFin = (k: Kit) => group(fin(k, "fn"), "translate(-4 0)");
/**
 * From the front and from behind a pair, one with each leg: there they are
 * under the paws, and the one that holds the ewer stays in sight.
 */
export const legFin = (k: Kit, leg: "legL" | "legR") =>
  leg === "legR" ? fin(k, "fr") : mirrored(fin(k, "fl"));
export const belt = (k: Kit, dir: TailorView["dir"]) =>
  goldwork(
    k,
    "belt",
    BELT[dir === "left" ? "left" : "round"],
    [68, 134, 132, 148],
  ) +
  strung(k, dir === "left" ? [98, 109, 120] : [73, 83, 117, 127]) +
  buckle(
    k,
    dir === "left" ? "translate(82 142) scale(.76 .95)" : "translate(100 143)",
  );
