import { line, path, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { cutTo, FRONT } from "../../nova-vanguard/kit/cuts";
import { belt } from "../../stars-stripes/props/belt";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { buckle, buttonOn } from "../kit/gold";
import { HIDE, INK, KNIT, NAVY, ROPE, SACK } from "./cloth";

const COAT = cutTo({ hem: 157, wide: [37, 36], sag: 6 }),
  BELT_AT = 148;
const at = (on: Drape, u: number, v: number): Pt => {
  const { x, y } = on.spot(Math.max(-0.99, Math.min(0.99, u)), v);
  return [x, y];
};
const f = (p: Pt) => p.map((v) => v.toFixed(1)).join(" ");
/** A broad collar turned down, as on a watch coat. */
const lapel = (k: Kit, on: Drape, c: number, way: 1 | -1) => {
  const d = `M${f(at(on, c + way * 0.12, 107))}L${f(at(on, c + way * 0.82, 108))}L${f(at(on, c + way * 0.84, 121))}L${f(at(on, c + way * 0.5, 123))}L${f(at(on, c + way * 0.08, 132))}Z`;
  return k.form(
    d,
    clothFill(k, way < 0 ? "ll" : "lr", NAVY, [76, 108, 124, 130]),
    line(d, NAVY.light, 2.2, 0.5),
  );
};
/** A little sack of sand, its neck tied: what they drop to go up. */
const sandbag = (k: Kit, name: string) =>
  k.form(
    "M-3.4 -3Q-9.6 1 -9 9Q-8.4 14.6 0 14.8Q8.4 14.6 9 9Q9.6 1 3.4 -3Z",
    clothFill(k, name, SACK, [-9, -2, 9, 14]),
    line("M-5 3Q-6.6 8 -5 12M4.6 3Q6 7 5 10", SACK.deep, 1.3, 0.7),
  ) +
  path(
    "M-5 -7.4Q0 -5.4 5 -7.4L3.2 -2.6H-3.2Z",
    SACK.base,
    ' stroke-width="1.7"',
  ) +
  line("M-3.6 -2.6H3.6", INK, 4) +
  line("M-3.4 -2.6H3.4", ROPE.mid, 2);
const bags = (k: Kit, on: Drape, dir: RedesignView, c: number) =>
  (dir === "left" ? [c + 0.72, c + 1.2] : dir === "down" ? [-0.72, 0.72] : [])
    .map((u, i) => sewn(sandbag(k, `bag${i}`), on.spot(u, BELT_AT + 7)))
    .join("");
export const peaCoat = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir],
    on = COAT.on[dir === "left" ? "side" : "front"];
  return (
    seat(k, dir, NAVY) +
    garment(k, dir, {
      cut: COAT,
      cloth: NAVY,
      ink: INK,
      folds: [
        [-0.84, 146, 5],
        [0.84, 146, 5],
      ],
      sewnOn: (kit) =>
        (dir === "up"
          ? seam(on.down(0, 146, 166), NAVY, 2)
          : line(
              smooth(
                [
                  at(on, c + 0.42, 112),
                  at(on, c + 0.4, 130),
                  at(on, c + 0.4, 166),
                ],
                false,
              ),
              NAVY.deep,
              2.4,
            ) +
            [131, 140]
              .map(
                (v) =>
                  buttonOn(on, INK, c - 0.24, v, 2.8) +
                  buttonOn(on, INK, c + 0.24, v, 2.8),
              )
              .join("") +
            lapel(kit, on, c, 1) +
            lapel(kit, on, c, -1)) +
        belt(on, dir, { v: BELT_AT, wide: 6.6, leather: HIDE, ink: INK }) +
        (dir === "up" ? "" : sewn(buckle(8, 6), on.spot(c, BELT_AT))),
    }) +
    bags(k, on, dir, c) +
    // A roll-neck jersey under it.
    standCollar(k, dir, {
      cloth: KNIT,
      lining: KNIT.deep,
      tall: 12,
      gap: 0,
    })
  );
};
