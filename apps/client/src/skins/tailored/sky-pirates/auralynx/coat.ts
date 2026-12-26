import { flat, group, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, seam } from "../../folds";
import { lit } from "../../glow";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { cutTo, FRONT } from "../../nova-vanguard/kit/cuts";
import type { FlapPlace } from "../../nova-vanguard/kit/shoulder-flap";
import { belt } from "../../stars-stripes/props/belt";
import type { Kit, Piece } from "../../types";
import { braid, buckle, buttonOn, GOLD } from "../kit/gold";
import { openFront } from "../kit/open-front";
import { INDIGO, INK, LILAC, PRISM, SAIL, STRAP } from "./cloth";

const LONG = cutTo({ hem: 162, wide: [36, 35], sag: 6 });
/** A guiding star: four long points, four short. */
export const guidingStar = (r: number) => {
  const points = Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI * i) / 8 - Math.PI / 2,
      reach = i % 2 ? r * 0.24 : i % 4 ? r * 0.5 : r;
    return `${(Math.cos(a) * reach).toFixed(1)} ${(Math.sin(a) * reach).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
};
export const coat = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir];
  return (
    garment(k, dir, {
      cut: LONG,
      cloth: INDIGO,
      ink: INK,
      folds: [
        [-0.8, 146, 7],
        [0.8, 146, 7],
      ],
      sewnOn: (kit, on) =>
        braid(on.level(160)) +
        (dir === "up"
          ? seam(on.down(0, 150, 170), INDIGO, 2) +
            sewn(
              flat(guidingStar(12), GOLD.mid) +
                flat(guidingStar(6.4), GOLD.lit),
              on.spot(0, 134),
            )
          : openFront(kit, on, c, {
              edge: [
                [0.3, 110],
                [0.3, 128],
                [0.2, 146],
                [0.36, 166],
              ],
              under: SAIL,
              inner:
                seam(on.down(c, 112, 146), SAIL, 1.4) +
                [130, 137].map((v) => buttonOn(on, INK, c, v, 1.8)).join(""),
              trim: (d) => braid(d, 2),
              lapel: { cloth: LILAC, out: 0.3, at: 120, to: 133 },
            })) +
        belt(on, dir, { v: 148.6, wide: 5.6, leather: STRAP, ink: INK }) +
        (dir === "up" ? "" : sewn(buckle(6.6, 5.2), on.spot(c, 148.6))),
    }) +
    standCollar(k, dir, {
      cloth: SAIL,
      lining: LILAC.deep,
      edge: GOLD.mid,
      gap: 6,
    })
  );
};
/** A half cape on its left shoulder, the stars it steers by sewn on. */
export const cape =
  ({ on, top, foot }: FlapPlace): Piece =>
  (k) => {
    const pinned = on.spot(-0.1, top + 9),
      edge = on.level(foot - 1.4);
    return (
      k.form(
        on.band(top, foot),
        clothFill(k, "cape", LILAC, [
          on.spot(-1, 128).x,
          118,
          on.spot(1, 128).x,
          134,
        ]),
        [-0.5, 0.62]
          .map((u, i) =>
            fold(k, `cf${i}`, on.down(u, top + 7, foot + 5), 4.4, LILAC, {
              depth: 0.7,
            }),
          )
          .join("") +
          braid(edge, 2.6) +
          sewn(flat(guidingStar(6.6), "#fff6d2"), on.spot(0.06, foot - 9)),
      ) +
      group(
        path("M0 -5L5 0L0 5L-5 0Z", GOLD.mid, ' stroke-width="1.7"') +
          lit(flat("M0 -2.4L2.4 0L0 2.4L-2.4 0Z", PRISM), PRISM),
        `translate(${pinned.x.toFixed(1)} ${pinned.y.toFixed(1)})`,
      )
    );
  };
