import {
  dot,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { seam } from "../../folds";
import { belt } from "../../stars-stripes/props/belt";
import { frontOf, openVest } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { standCollar } from "../kit/collar";
import { corpsStar, lightSeam } from "../kit/light";
import { BEAM, CHANNEL, INK, SLATE, STEEL, VEST, WHITE } from "./cloth";

const HEM = 148;
/** The deck vest: bands that throw the light back, up each side and round. */
export const marshalsVest = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  const uprights = (dir === "up" ? [-0.55, 0.55] : [c - 0.62, c + 0.62]).filter(
    (u) => u > -0.96,
  );
  const bands =
    uprights.map((u) => smooth(on.down(u, 104, 139), false)).join("") +
    on.level(139);
  return (
    seat(k, dir, SLATE) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: SLATE,
      ink: INK,
      sewnOn: () =>
        (dir === "up"
          ? ""
          : seam(on.down(c, 118, 150), SLATE, 1.6) +
            line(smooth(on.down(c, 118, 148), false), STEEL.mid, 1.8)) +
        belt(on, dir, {
          v: 153.4,
          wide: 5,
          leather: SLATE,
          ink: INK,
          buckle: path("M-5 -4H5V4H-5Z", STEEL.mid, ' stroke-width="1.7"'),
        }),
    }) +
    openVest(k, dir, on, {
      cloth: VEST,
      hem: HEM,
      gap: [0.16, 0.24],
      edge: VEST.deep,
      sewnOn: () =>
        line(bands, STEEL.deep, 7.4) +
        line(bands, WHITE, 5.6) +
        lightSeam(bands, BEAM, CHANNEL, 1.1),
    }) +
    // Its catch, across the opening.
    (dir === "up"
      ? sewn(
          dot(0, 0, 9.6, 9.6, INK) + corpsStar(8.4, BEAM, CHANNEL),
          on.spot(0, 127),
        )
      : sewn(
          path("M-8.4 -2.6H8.4V2.6H-8.4Z", SLATE.deep, ' stroke-width="1.6"') +
            group(dot(0, 0, 2.6, 2.6, STEEL.mid), ""),
          on.spot(c, 131),
          dir === "left" ? 0.86 : 1,
        )) +
    standCollar(k, dir, {
      cloth: SLATE,
      lining: SLATE.deep,
      edge: VEST.base,
      tall: 10,
      gap: 5,
    })
  );
};
