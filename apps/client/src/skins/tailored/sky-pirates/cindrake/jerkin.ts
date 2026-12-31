import { group, line, path, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { seam, stitches } from "../../folds";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { FRONT } from "../../nova-vanguard/kit/cuts";
import { openVest } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { buttonOn } from "../kit/gold";
import { HIDE, INK, LINEN, SASH, SOOT } from "./cloth";

const SASH_AT = 149;
/** A wide sash wound twice, its fringed end hanging at the hip. */
const sash = (k: Kit, on: Drape, dir: RedesignView) => {
  const band = k.form(
    on.band(SASH_AT - 6.6, SASH_AT + 6),
    clothFill(k, "sash", SASH, [70, 146, 132, 154]),
    line(on.level(SASH_AT - 2.4), SASH.deep, 1.5, 0.8) +
      line(on.level(SASH_AT + 2), SASH.deep, 1.3, 0.6) +
      line(on.level(SASH_AT - 4.4), SASH.light, 1.2, 0.8),
  );
  if (dir === "up") return band;
  const end = (long: number, lean: number) =>
    group(
      k.form(
        `M-4.6 0Q-5.6 ${long * 0.5} -6 ${long}H5.6Q5 ${long * 0.5} 4 0Z`,
        clothFill(k, `end${long}`, SASH, [-6, 2, 6, long]),
        line(`M-1 2Q-1.6 ${long * 0.6} -1.4 ${long - 4}`, SASH.deep, 1.3, 0.7) +
          line(`M-7 ${long - 4}H7`, "#ffd48a", 2),
      ) +
        line(
          [-4.4, -1.5, 1.4, 4.3].map((x) => `M${x} ${long}v3.4`).join(""),
          SASH.deep,
          1.7,
        ),
      `rotate(${lean})`,
    );
  return (
    band +
    sewn(
      end(16, 7) +
        end(12.6, -10) +
        path(
          "M-5.4 -5.6Q0 -8 5.4 -5.6Q7.6 0 5.4 4.6Q0 7 -5.4 4.6Q-7.6 0 -5.4 -5.6Z",
          SASH.base,
          "",
        ) +
        line("M-2 -4.4Q-3.4 0 -1.6 3.6M2.6 -4.4Q3.6 0 2.2 3.6", SASH.deep, 1.2),
      on.spot(dir === "left" ? -0.1 : 0.5, SASH_AT),
    )
  );
};
/** The jerkin's quilted shoulder and a row of stitches down its front. */
const worked = (on: Drape) => (_: Kit, u0: number, u1: number) => {
  const left = u0 <= -0.99 ? -1 : u0,
    right = u1 >= 0.99 ? 1 : u1;
  return (
    [122, 126.6]
      .map((v) => stitches(on.level(v, left, right), HIDE.light, 1.3, 2.4))
      .join("") + line(on.level(119, left, right), HIDE.deep, 1.5, 0.7)
  );
};
export const jerkin = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = FRONT[dir];
  return (
    seat(k, dir, SOOT) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: LINEN,
      ink: INK,
      sewnOn: () =>
        dir === "up"
          ? ""
          : seam(on.down(c, 116, 146), LINEN, 1.5) +
            line(
              [122, 129, 136]
                .map((v) => {
                  const a = on.spot(c - 0.12, v),
                    b = on.spot(c + 0.12, v + 4),
                    d = on.spot(c + 0.12, v),
                    e = on.spot(c - 0.12, v + 4);
                  return `M${a.x} ${a.y}L${b.x} ${b.y}M${d.x} ${d.y}L${e.x} ${e.y}`;
                })
                .join(""),
              HIDE.base,
              1.5,
            ),
    }) +
    openVest(k, dir, on, {
      cloth: HIDE,
      hem: 155,
      gap: [0.3, 0.42],
      edge: "#8a5332",
      sewnOn: worked(on),
    }) +
    (dir === "up"
      ? line(smooth(on.down(0, 128, 143), false), HIDE.deep, 1.8, 0.8)
      : [129, 137]
          .map(
            (v) =>
              buttonOn(on, INK, c - 0.46, v, 1.9) +
              buttonOn(on, INK, c + 0.46, v, 1.9),
          )
          .join("")) +
    sash(k, on, dir) +
    standCollar(k, dir, {
      cloth: LINEN,
      lining: "#d9b993",
      tall: 9,
      gap: 8,
    })
  );
};
