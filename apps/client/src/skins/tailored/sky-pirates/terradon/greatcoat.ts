import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { cutTo, FRONT } from "../../nova-vanguard/kit/cuts";
import { belt } from "../../stars-stripes/props/belt";
import type { Kit } from "../../types";
import { braid, buckle, buttonOn, GOLD } from "../kit/gold";
import { INK, OXBLOOD, SLATE } from "./cloth";

const COAT = cutTo({ hem: 163, wide: [38, 37], sag: 6 });
const at = (on: Drape, u: number, v: number): Pt => {
  const { x, y } = on.spot(Math.max(-0.99, Math.min(0.99, u)), v);
  return [x, y];
};
/** The front buttoned across to its right: its edge, and the piping on it. */
const overlap = (on: Drape, c: number) =>
  smooth(
    [
      at(on, c + 0.46, 108),
      at(on, c + 0.44, 124),
      at(on, c + 0.36, 146),
      at(on, c + 0.4, 170),
    ],
    false,
  );
/** Its broad lapel, folded back in oxblood. */
const lapel = (k: Kit, on: Drape, c: number, way: 1 | -1) => {
  const d = `M${at(on, c + way * 0.1, 106).join(" ")}L${at(on, c + way * 0.7, 108).join(" ")}L${at(on, c + way * 0.74, 119).join(" ")}L${at(on, c + way * 0.06, 128).join(" ")}Z`;
  return k.form(
    d,
    clothFill(k, way < 0 ? "ll" : "lr", OXBLOOD, [78, 108, 122, 128]),
    line(d, GOLD.mid, 2.6),
  );
};
export const greatcoat = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir];
  return (
    garment(k, dir, {
      cut: COAT,
      cloth: SLATE,
      ink: INK,
      folds: [
        [-0.8, 150, 6],
        [0.8, 150, 6],
      ],
      sewnOn: (kit, on) =>
        braid(on.level(161)) +
        (dir === "up"
          ? seam(on.down(0, 150, 170), SLATE, 2)
          : braid(overlap(on, c), 1.8) +
            [134, 141]
              .map(
                (v) =>
                  buttonOn(on, INK, c - 0.3, v, 2.4) +
                  buttonOn(on, INK, c + 0.2, v, 2.4),
              )
              .join("") +
            buttonOn(on, INK, c - 0.3, 157.6, 2.4) +
            buttonOn(on, INK, c + 0.2, 157.6, 2.4) +
            lapel(kit, on, c, 1) +
            lapel(kit, on, c, -1)) +
        belt(on, dir, { v: 149.4, wide: 7, leather: OXBLOOD, ink: INK }) +
        (dir === "up" ? "" : sewn(buckle(8, 6.2), on.spot(c, 149.4))),
    }) +
    standCollar(k, dir, {
      cloth: SLATE,
      lining: OXBLOOD.base,
      edge: GOLD.mid,
      tall: 12,
      gap: 6,
    })
  );
};
