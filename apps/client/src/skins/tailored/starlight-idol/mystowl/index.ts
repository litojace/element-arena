import { dot, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, GOWN, sideOf } from "../../alma-mexicana/garment";
import { softBow } from "../../bow";
import type { Drape } from "../../drape";
import { frill } from "../../edging";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import type { Kit, TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { INK, LILAC, MOON, VELVET } from "./cloth";
import { pointedHat } from "./hat";

/** A few small stars, thicker toward the hem, as they come out at dusk. */
const STARS: readonly (readonly [u: number, v: number, r: number])[] = [
  [-0.7, 158, 1.7],
  [-0.46, 150, 1.1],
  [-0.34, 160, 1.3],
  [-0.1, 154, 1.7],
  [0.16, 161, 1.2],
  [0.3, 150, 1.3],
  [0.5, 158, 1.8],
  [0.74, 152, 1.1],
];
const stars = (on: Drape) =>
  STARS.map(([u, v, r]) => {
    const { x, y, narrow } = on.spot(u, v);
    return dot(x, y, r * narrow, r, MOON);
  }).join("");
const CAPE = 131;
/** Round the shoulders to the elbow, with one soft frill along its hem. */
const capelet = (k: Kit, on: Drape, dir: RedesignView) => {
  const hem: Pt[] = on.along(CAPE, -0.98, 0.98);
  return (
    line(on.level(CAPE + 5, -0.94, 0.94), VELVET.deep, 5, 0.6) +
    frill(k, "capefrill", [...hem].reverse(), {
      cloth: LILAC,
      count: 11,
      deep: 5,
    }) +
    k.form(
      on.band(105, CAPE),
      clothFill(k, "cape", LILAC, [74, 112, 126, 130]),
      [-0.7, -0.36, 0.36, 0.7]
        .map((u, i) =>
          fold(k, `cape${i}`, on.down(u, 112, CAPE + 6), 5, LILAC, {
            depth: 0.6,
          }),
        )
        .join("") + headShade(k, LILAC, [110, 126]),
      { outline: "" },
    ) +
    (dir === "up"
      ? ""
      : softBow(k, {
          cloth: VELVET,
          edge: MOON,
          at: [dir === "left" ? 84 : 100, 124],
          size: dir === "left" ? 0.56 : 0.7,
          loops: dir === "left" ? [0.7, 0.95] : [1, 1],
        }))
  );
};
const gown = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: VELVET,
    ink: INK,
    folds: [
      [-0.66, 136, 7],
      [-0.24, 146, 6],
      [0.24, 144, 6],
      [0.66, 134, 7],
    ],
    sewnOn: (_, on) =>
      stars(on) +
      line(on.level(164), LILAC.deep, 4.6) +
      line(on.level(164), LILAC.base, 3),
  }) + capelet(k, GOWN.on[sideOf(dir)], dir);
const CAPS = {
  cloth: LILAC,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) =>
    line(hem, LILAC.deep, 6) + line(hem, LILAC.light, 3.4),
} as const;
/** Its two tall plumes a side; the lowest would come out under the brim. */
const PLUMES = {
  both: "M-40 -60H240V30H162L158 40L155.2 42.4Q146.9 62.4 122 76L100 90L78 76Q53.1 62.4 44.8 42.4L42 40L38 30H-40Z",
  one: "M-40 -60H240V30H156L152 40L149.2 42.4Q140.9 62.4 116 76L94 90H-40Z",
};

/**
 * Mystowl "Midnight Enchantress": a singer of slow ballads, in a gown of night
 * velvet and a lilac capelet, the moon hung from the tip of her hat.
 */
export const MYSTOWL: TailoredCostume = {
  heldOff: true,
  dress: ({ dir }) => ({
    wings: { over: wingCaps(dir, CAPS) },
    body: { over: (k) => gown(k, dir) },
    earFar: { keep: dir === "left" ? PLUMES.one : PLUMES.both },
    flame: { keep: "", over: (k) => pointedHat(k, dir) },
  }),
};
