import { line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { seam, stitches } from "../../folds";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { frontOf, openVest } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { buttonOn } from "../kit/gold";
import { CANVAS, INK, LINEN, SCARF, VINE } from "./cloth";
import { leaf } from "./plants";

const BELT_AT = 150;
/** A leaf worked on the canvas in green thread. */
const stitched = (size: number, turn: number) =>
  `<g transform="rotate(${turn}) scale(${size})">${
    path(
      "M0 6Q-6 0 0 -8Q6 0 0 6Z",
      "none",
      ` stroke="${SCARF.base}" stroke-width="1.7" stroke-dasharray="2.4 1.4"`,
    ) + line("M0 8V-3M0 2L-2.4 -.4M0 2L2.4 -.4", SCARF.base, 1.2)
  }</g>`;
/** A living vine for a belt, a leaf wherever it wants one. */
const vineBelt = (on: Drape, dir: RedesignView) => {
  const run = on.level(BELT_AT),
    over = on.level(BELT_AT + 1.4);
  const spots =
    dir === "left" ? [-0.76, -0.2, 0.3, 0.8] : [-0.8, -0.4, 0, 0.4, 0.8];
  return (
    line(run, INK, 7.4) +
    line(run, VINE.deep, 4.8) +
    line(over, VINE.mid, 2.2) +
    spots
      .map((u, i) =>
        sewn(
          leaf(11, i % 2 ? 150 : 128) + leaf(9.4, i % 2 ? -46 : -64),
          on.spot(u, BELT_AT),
        ),
      )
      .join("")
  );
};
export const waistcoat = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  return (
    seat(k, dir, CANVAS) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: LINEN,
      ink: INK,
      sewnOn: () =>
        dir === "up"
          ? ""
          : seam(on.down(c, 118, 150), LINEN, 1.5) +
            buttonOn(on, INK, c, 127, 2) +
            buttonOn(on, INK, c, 136, 2),
    }) +
    openVest(k, dir, on, {
      cloth: CANVAS,
      hem: 157,
      gap: [0.22, 0.34],
      edge: SCARF.base,
      sewnOn: () =>
        stitches(on.level(154), CANVAS.light, 1.3, 2.4) +
        (dir === "up"
          ? sewn(stitched(1.7, 0), on.spot(0, 130))
          : [c - 0.62, c + 0.62]
              .filter((u) => Math.abs(u) < 0.95)
              .map((u) => sewn(stitched(1, u > c ? 24 : -24), on.spot(u, 131)))
              .join("")),
    }) +
    vineBelt(on, dir) +
    standCollar(k, dir, {
      cloth: LINEN,
      lining: LINEN.deep,
      edge: SCARF.base,
      tall: 10,
      gap: 7,
    })
  );
};
