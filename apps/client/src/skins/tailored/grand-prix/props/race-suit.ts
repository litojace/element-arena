import { flat, line, path, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, type Cut, type Garment } from "../../alma-mexicana/garment";
import { drape, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";

/**
 * A fireproof one-piece: its body runs into its trousers with no hem between
 * them, a zip under a flap down the front, and a low stand-up collar.
 */
export interface RaceSuit extends Pick<
  Garment,
  "cloth" | "ink" | "woven" | "sewnOn" | "backSeam" | "folds"
> {
  collar?: Fabric;
}
/** In one piece down over the seat, where the two legs come out of it. */
export const SUIT: Cut = {
  shape: {
    front:
      "M85 107Q78 112 74 120.6Q70 132 69 145Q68.4 153 70 159Q83 168 100 168Q117 168 130 159Q131.6 153 131 145Q130 132 126 120.6Q122 112 115 107Z",
    side: "M88 107Q81 112 77 121.6Q73 134 72 145Q71.4 153 73 159Q86 168 102 168Q119 168 130 159Q131.4 153 130.6 145Q129.6 130 123 120.6Q119 112 112 107Z",
  },
  on: {
    front: drape([
      [110, 80, 120, 4],
      [121, 74, 126, 5],
      [145, 69, 131, 6],
      [159, 70, 130, 8.4],
    ]),
    side: drape([
      [110, 82, 116, 4],
      [121, 77, 123.2, 5],
      [145, 72, 130.6, 6],
      [159, 73, 130, 8.4],
    ]),
  },
  hem: 159,
};
/** The low collar round the neck, closed by a tab in front. */
export const standCollar = (
  k: Kit,
  dir: RedesignView,
  cloth: Fabric,
  tab = true,
) => {
  const d = {
    down: "M73 108Q100 122 127 108L128 115.4Q100 131 72 115.4Z",
    left: "M75 109Q99 122 124 107L125 114.6Q99 131 73.6 116.6Z",
    up: "M73 111Q100 121 127 111L128 118.4Q100 129 72 118.4Z",
  }[dir];
  const x = dir === "left" ? 82 : 100;
  return (
    k.form(
      d,
      clothFill(k, "collar", cloth, [74, 110, 126, 126]),
      flat("M60 100H140V112H60Z", cloth.deep, 0.45),
    ) +
    (dir === "up" || !tab
      ? ""
      : path(
          `M${x - 2} 117.4L${x + 9} 116.4Q${x + 11.6} 119 ${x + 9.4} 121.6L${x - 2} 123.4Z`,
          cloth.light,
          ' stroke-width="1.5"',
        ))
  );
};
/** The zip's flap: a double line of stitching down the front. */
export const zipFlap = (
  on: Drape,
  dir: RedesignView,
  cloth: Fabric,
  [from, to]: readonly [number, number] = [118, 164],
) => {
  if (dir === "up") return "";
  const u = frontOf(dir);
  const run = (du: number) => smooth(on.down(u + du, from, to), false);
  return (
    line(run(0.05), cloth.deep, 1.7) +
    `<path d="${run(-0.05)}" fill="none" stroke="${cloth.light}" stroke-width="1" stroke-dasharray="2 1.6" opacity=".8"/>`
  );
};
export const raceSuit = (
  k: Kit,
  dir: RedesignView,
  { cloth, collar = cloth, ...worn }: RaceSuit,
) =>
  garment(k, dir, { cut: SUIT, cloth, ...worn }) + standCollar(k, dir, collar);
