import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { openFront } from "../../neon-campus/props/open-front";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import type { Kit, TailoredCostume } from "../../types";
import { BROCADE, FLOWER, INK, LINEN, RED } from "./cloth";
import { slungCrackers } from "./crackers";

const VEST = cutTo({ hem: 153, wide: [32.4, 31.6] });
/** A small four-petaled flower woven in the silk, by rows set apart. */
const PETALS =
  "M0 -.8Q-2.6 -3 0 -5.2Q2.6 -3 0 -.8ZM.8 0Q3 -2.6 5.2 0Q3 2.6 .8 0ZM0 .8Q2.6 3 0 5.2Q-2.6 3 0 .8ZM-.8 0Q-3 2.6 -5.2 0Q-3 -2.6 -.8 0Z";
const flowers = (on: Drape) =>
  [118, 129, 140, 151]
    .flatMap((v, row) =>
      (row % 2 ? [-0.75, -0.25, 0.25, 0.75] : [-0.5, 0, 0.5]).map((u) =>
        sewn(flat(PETALS, FLOWER, 0.85), on.spot(u, v), 0.9),
      ),
    )
    .join("");
const vest = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: VEST,
    cloth: BROCADE,
    ink: INK,
    woven: (_, on) => flowers(on),
    sewnOn: (kit, on) =>
      line(on.level(151.8), RED.deep, 6) +
      line(on.level(152), RED.base, 4.4) +
      (dir === "up"
        ? ""
        : openFront(kit, on, dir, {
            cloth: BROCADE,
            inside: LINEN,
            gap: [
              [104, 0.3],
              [124, 0.16],
              [160, 0.14],
            ],
            edge: RED.base,
          })),
  });

/**
 * Coilemur "Firecracker": a vest of gold brocade bound in red, and a string of
 * firecrackers slung across it, none of them lit.
 */
export const COILEMUR: TailoredCostume = {
  overTail: { hem: [152.4, 158], longer: 7 },
  dress: ({ dir }) => ({
    body: { over: (k) => vest(k, dir) + slungCrackers(k, dir) },
  }),
};
