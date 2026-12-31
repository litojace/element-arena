import { smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { seam } from "../../folds";
import { cutTo, FRONT } from "../../nova-vanguard/kit/cuts";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { belt } from "../../stars-stripes/props/belt";
import type { Kit } from "../../types";
import { braid, buckle, buttonOn } from "../kit/gold";
import { openFront } from "../kit/open-front";
import { CREAM, INK, LEATHER, LINING, NAVY } from "./cloth";

/** Down to the boots, its skirts wide for the wind. */
const LONG = cutTo({ hem: 163, wide: [39, 38], sag: 6 });
const EDGE = [
  [0.2, 110],
  [0.24, 126],
  [0.26, 142],
  [0.44, 166],
] as const;
/** Loops of braid out from each edge, a button at the end of each. */
const frogs = (on: Drape, c: number) =>
  [138, 145.6]
    .map((v) =>
      ([-1, 1] as const)
        .map((way) => {
          const from = c + way * 0.3,
            to = c + way * 0.62;
          if (Math.abs(to) > 0.98) return "";
          const at = (u: number, dy: number): Pt => {
            const { x, y } = on.spot(u, v + dy);
            return [x, y];
          };
          return (
            braid(
              smooth(
                [at(from, 0), at((from + to) / 2, -0.4), at(to, 0)],
                false,
              ),
              1.8,
            ) + buttonOn(on, INK, to, v, 2)
          );
        })
        .join(""),
    )
    .join("");
export const corsairCoat = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir];
  return (
    garment(k, dir, {
      cut: LONG,
      cloth: NAVY,
      ink: INK,
      folds: [
        [-0.84, 146, 7],
        [0.84, 146, 7],
        [dir === "up" ? -0.36 : 0.56, 150, 6],
        ...(dir === "up" ? ([[0.36, 150, 6]] as const) : []),
      ],
      sewnOn: (kit, on) =>
        braid(on.level(161)) +
        (dir === "up"
          ? seam(on.down(0, 146, 170), NAVY, 2) +
            braid(smooth(on.down(-0.3, 118, 146), false), 1.6) +
            braid(smooth(on.down(0.3, 118, 146), false), 1.6)
          : openFront(kit, on, c, {
              edge: EDGE,
              under: CREAM,
              inner: [131, 138]
                .map((v) => buttonOn(on, INK, c, v, 1.7))
                .join(""),
              trim: (d) => braid(d, 2),
              lapel: { cloth: LINING, out: 0.34, at: 121, to: 132 },
            }) + frogs(on, c)) +
        belt(on, dir, { v: 150.6, wide: 6, leather: LEATHER, ink: INK }) +
        (dir === "up"
          ? buttonOn(on, INK, -0.22, 150.6, 2.6) +
            buttonOn(on, INK, 0.22, 150.6, 2.6)
          : sewn(buckle(), on.spot(c, 150.6))),
    }) +
    standCollar(k, dir, {
      cloth: NAVY,
      lining: CREAM.base,
      edge: "#eeb23f",
      tall: 11,
      gap: 7,
    })
  );
};
