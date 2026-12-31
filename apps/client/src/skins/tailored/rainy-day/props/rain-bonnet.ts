import type { CharacterId } from "@arena/shared";
import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { softBow } from "../../bow";
import { clothFill, type Fabric } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import { dome } from "../../starlight-idol/props/dome";
import type { Kit } from "../../types";

/**
 * A rain bonnet: a soft crown deep over the nape, a stiff brim standing up
 * round the face, and two ribbons down the cheeks to a bow under the chin.
 */
export interface RainBonnet {
  head: CharacterId;
  cloth: Fabric;
  ribbon: Fabric;
}
const ROUND = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];

/** The brim turned up from the crown's foot, tallest over the brow. */
const brim = (
  k: Kit,
  dir: RedesignView,
  foot: readonly Pt[],
  cloth: Fabric,
) => {
  if (dir === "up") return "";
  const rim = foot.map(([x, y], i): Pt => {
    // It rises softly from the ribbon at each end.
    const u = ROUND[i],
      ahead = (1 - u) / 2;
    return dir === "left"
      ? [
          x - 5 * ahead,
          y - 3 - 9 * Math.sin(Math.PI * Math.min(1, 0.3 + ahead * 0.5)),
        ]
      : [x + 3.4 * u, y - 3.4 - 8 * Math.sqrt(1 - u * u)];
  });
  const [a, b] = [rim[0][0], rim[rim.length - 1][0]],
    lower = smooth(foot, false),
    upper = smooth(rim, false);
  return k.form(
    `${lower}L${smooth([...rim].reverse(), false).slice(1)}Z`,
    k.linear(
      "brim",
      [a, 50, b, 70],
      [
        [0, cloth.light],
        [0.5, cloth.base],
        [1, cloth.deep],
      ],
    ),
    line(upper, cloth.deep, 6, 0.4) +
      line(upper, "#ffffff", 3.4) +
      line(lower, cloth.deep, 3, 0.45),
  );
};
/** Each ribbon, from the bonnet's side along the jaw to the bow. */
const ribbons = (
  dir: RedesignView,
  head: CharacterId,
  foot: readonly Pt[],
  { base, deep, light }: Fabric,
) => {
  const run = (points: readonly Pt[]) => {
    const d = smooth(points, false);
    return line(d, deep, 5.2) + line(d, base, 3.4) + line(d, light, 0.9, 0.8);
  };
  if (dir === "up") return "";
  if (dir === "left") {
    return run([foot[6], [118, 94], [106, 113], [92, 122]]);
  }
  const jaw = (way: 0 | 1): Pt[] => {
    const at = (y: number, inside: number): Pt => [
      sides(head, dir, y)[way]! + (way ? -inside : inside),
      y,
    ];
    return [at(62, 3), at(88, 1.6), at(106, 2.6), [way ? 108 : 92, 122]];
  };
  return run(jaw(0)) + run(jaw(1));
};

export const rainBonnet = (
  k: Kit,
  dir: RedesignView,
  { head, cloth, ribbon }: RainBonnet,
) => {
  const crown = dome({ head, brow: 60, nape: 86, top: 36, past: 2.4 }, dir),
    foot = ROUND.map((u) => crown.spot(u, 0));
  const rib = (u: number) =>
    smooth(
      [0, 0.3, 0.6, 0.85, 1].map((t) => crown.spot(u, t)),
      false,
    );
  return `<g data-hat="worn">${
    // Sewn on under the brim.
    ribbons(dir, head, foot, ribbon) +
    k.form(
      crown.shape,
      clothFill(k, "crown", cloth, [foot[0][0], 36, foot[8][0], 80]),
      [-0.56, 0, 0.56]
        .map((u) => line(rib(u), cloth.deep, 1.2, 0.65))
        .join("") + line(smooth(foot, false), ribbon.base, 7),
    ) +
    brim(k, dir, foot, cloth) +
    (dir === "up"
      ? ""
      : softBow(k, {
          cloth: ribbon,
          edge: ribbon.light,
          at: dir === "left" ? [88, 122] : [100, 122],
          size: dir === "left" ? 0.72 : 0.86,
          loops: dir === "left" ? [0.7, 0.95] : [1, 1],
        }))
  }</g>`;
};
