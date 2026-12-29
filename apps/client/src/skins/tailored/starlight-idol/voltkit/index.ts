import { dot, flat, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { seam } from "../../folds";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { frontOf, openVest } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { lapels, type OnFront } from "../props/lapels";
import { played } from "../props/played";
import { INK, JEANS, LEATHER, PAW, STEEL, TEE } from "./cloth";
import { boltPatch, guitar, strap } from "./guitar";
import { starClips } from "./star-clips";

const playing = played({
  name: "electric-guitar",
  cut: {
    fabric: LEATHER,
    ink: INK,
    ease: [2.6, 3, 3],
    cuff: { fabric: LEATHER, share: 0.16, line: STEEL },
  },
  paw: PAW,
  art: guitar,
  strap,
});
const HEM = 150;
const LAPEL: readonly OnFront[] = [
  [0.22, 105],
  [0.26, 131],
  [0.56, 121],
  [0.46, 117.6],
  [0.6, 112],
  [0.5, 105],
];
/** A biker's jacket, open on the tee: wide lapels, a zip down each front. */
const jacket = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  const zip = (u: number) => {
    const d = smooth(on.down(u, 112, HEM), false);
    return (
      line(d, LEATHER.deep, 3.4) +
      `<path d="${d}" fill="none" stroke="${STEEL}" stroke-width="2" stroke-dasharray="1.2 1.4"/>`
    );
  };
  return (
    openVest(k, dir, on, {
      cloth: LEATHER,
      hem: HEM,
      gap: [0.22, 0.34],
      sewnOn: () =>
        seam(on.along(144), LEATHER, 1.6) +
        (dir === "up" ? seam(on.along(121), LEATHER, 1.2) : ""),
    }) +
    (dir === "up"
      ? sewn(boltPatch, on.spot(0, 134), 0.92)
      : zip(c - 0.32) +
        zip(c + 0.32) +
        lapels(k, dir, on, LEATHER, LAPEL, (at) => {
          const [x, y] = at([0.5, 115.4]).split(" ");
          return (
            line(
              `M${at([0.3, 126])}L${at([0.5, 120.4])}`,
              LEATHER.light,
              1.2,
              0.8,
            ) + dot(+x, +y, 1.3, 1.3, STEEL)
          );
        }))
  );
};
const clothes = (k: Kit, dir: RedesignView) =>
  seat(k, dir, JEANS) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: TEE,
    ink: INK,
    sewnOn: (_, on) =>
      dir === "up" ? "" : flat(on.band(154, 170), TEE.deep, 0.3),
  }) +
  jacket(k, dir);

/**
 * Voltkit "Thunder Riff": a rock guitarist in a black biker's jacket, playing
 * a hot-pink guitar cut like a bolt of lightning.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: { hem: [157, 162.4], longer: 4.4, level: true },
  dress: (view) => {
    const { dir } = view,
      { arms, body } = playing(view);
    return {
      ...trousersOf(dir, JEANS),
      ...arms,
      body: body((k) => clothes(k, dir)),
      flame: { over: (k) => starClips(k, dir) },
    };
  },
};
