import { line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { frontOf, openVest } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { played } from "../props/played";
import { CYAN, INK, MAGENTA, NIGHT, PAW, SLACKS, TOP } from "./cloth";
import { keytar, strap } from "./keytar";
import { visor } from "./visor";

const playing = played({
  name: "keytar",
  cut: {
    fabric: NIGHT,
    ink: INK,
    ease: [2.6, 3, 3],
    cuff: { fabric: NIGHT, share: 0.16, line: CYAN },
  },
  paw: PAW,
  art: keytar,
  strap,
});
/** How high each bar of the equalizer jumps, from the viewer's left. */
const LEVELS = [2, 4, 3, 5, 2, 4, 6, 3, 5, 2, 4, 3, 5, 2];
const equalizer = (on: Drape) => {
  const lit = { [CYAN]: "", [MAGENTA]: "" };
  LEVELS.forEach((level, i) => {
    const u = -0.92 + (1.84 * i) / (LEVELS.length - 1);
    for (let step = 0; step < level; step++) {
      const v = 147 - step * 3,
        half = 0.045;
      lit[step > 2 ? MAGENTA : CYAN] += on.level(v, u - half, u + half);
    }
  });
  return Object.entries(lit)
    .map(
      ([color, d]) =>
        `<path d="${d}" fill="none" stroke="${color}" stroke-width="2"/>`,
    )
    .join("");
};
const HEM = 150;
const jacket = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  return (
    seat(k, dir, SLACKS) +
    garment(k, dir, { cut: SHIRT, cloth: TOP, ink: INK }) +
    openVest(k, dir, on, {
      cloth: NIGHT,
      hem: HEM,
      gap: [0.2, 0.26],
      edge: CYAN,
      sewnOn: () =>
        equalizer(on) +
        (dir === "up"
          ? line(on.level(121), CYAN, 1.5)
          : [-0.62, 0.62]
              .map((u) =>
                line(smooth(on.down(c + u, 106, 126), false), CYAN, 1.5),
              )
              .join("")),
    })
  );
};

/**
 * Coilemur "Synth Looper": a one-animal band under the lasers, playing a white
 * keytar in a jacket whose hem jumps like an equalizer.
 */
export const COILEMUR: TailoredCostume = {
  overTail: { hem: [157, 162], longer: 4 },
  bareWrists: true,
  dress: (view) => {
    const { dir } = view,
      { arms, body } = playing(view);
    return {
      ...trousersOf(dir, SLACKS),
      ...arms,
      flame: { keep: "", over: (k) => visor(k, dir) },
      body: body((k) => jacket(k, dir)),
    };
  },
};
