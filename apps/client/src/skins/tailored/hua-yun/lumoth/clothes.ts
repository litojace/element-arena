import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { hem } from "../../folds";
import type { Kit } from "../../types";
import { middleJacket, WAIST } from "../middle-jacket";
import { plumBlossom } from "../props/plum-blossom";
import { horseFaceSkirt } from "../skirt";
import { BLOSSOM, GOLD, INK, IVORY, ROSE, VERMILION } from "./cloth";

/** Plum blossoms and their twigs: how far round, how far down, how big. */
const SPRAYS: Record<
  RedesignView,
  readonly (readonly [u: number, v: number, r: number])[]
> = {
  down: [
    [-0.52, 138, 5],
    [-0.74, 130, 3.4],
    [0.5, 130, 4.4],
    [0.7, 139, 3.4],
  ],
  left: [
    [0.3, 139, 5],
    [0.02, 130, 3.6],
  ],
  up: [
    [-0.4, 134, 5],
    [0.36, 128, 4],
    [0.5, 139, 4.4],
  ],
};
const blossoms = (on: Drape, dir: RedesignView) =>
  SPRAYS[dir]
    .map(([u, v, r]) =>
      sewn(
        line(`M${-r - 3} ${r + 1}Q${-r} 1 0 0`, GOLD, 1.3) +
          plumBlossom(r, BLOSSOM),
        on.spot(u, v),
      ),
    )
    .join("");
const jacket = middleJacket({
  cloth: VERMILION,
  collar: IVORY,
  under: IVORY,
  ink: INK,
  cut: WAIST,
  foot: 147,
  cord: GOLD,
  buttonsAt: [125, 133, 141],
  worn: (_, on, dir) =>
    blossoms(on, dir) + hem(on.level(148.6), VERMILION, GOLD, "#fff3b8", 1.7),
});
export const clothes = (dir: RedesignView) => (k: Kit) =>
  horseFaceSkirt(k, dir, {
    cloth: IVORY,
    band: VERMILION.base,
    edge: GOLD,
    worn: (on) =>
      sewn(plumBlossom(3.2, ROSE), on.spot(dir === "left" ? -0.54 : 0, 153.4)),
  }) + jacket(k, dir);
