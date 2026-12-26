import { dot, group, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { hakama, type Hakama } from "../../hakama";
import { BRASS, toothed, windUpKey } from "../../props/clockwork";
import type { Kit, TailorView } from "../../types";
import {
  haori,
  HAKAMA_UNDER,
  hemShade,
  underKimono,
  type Haori,
} from "../haori";
import { ASH, BAMBOO, CREAM, INK, SHADE, STRIPE } from "./cloth";

/**
 * An automaton's best dress: a bamboo-green haori with wheels woven round its
 * hem, over a striped hakama; the key that winds it stands in its back.
 */
const stripes = (on: Drape) =>
  Array.from({ length: 13 }, (_, i) => {
    const u = -0.96 + i * 0.16;
    return line(
      smooth(on.down(u, 143, 172), false),
      STRIPE,
      i % 2 ? 0.8 : 1.7,
      0.7,
    );
  }).join("");
const STRIPED: Hakama = {
  ...HAKAMA_UNDER,
  cloth: ASH,
  ink: INK,
  under: CREAM.base,
  worked: stripes,
};
/** Wheels that turn one another, in gold thread. */
const wheels = (on: Drape) =>
  Array.from({ length: 9 }, (_, i) =>
    sewn(
      `<path d="${toothed(4.7, 8)}" fill="none" stroke="${BRASS.base}" stroke-width="1.3"/><circle r="1.4" fill="${BRASS.base}"/>`,
      on.spot(-0.92 + i * 0.23, i % 2 ? 147.6 : 151.4),
      i % 2 ? 0.8 : 1,
    ),
  ).join("");
const COAT: Haori = {
  cloth: BAMBOO,
  ink: INK,
  shade: SHADE,
  cord: [BRASS.base, BRASS.deep],
  worn: wheels,
};
export const dress = (view: TailorView) => (k: Kit) => {
  const { dir } = view;
  return (
    underKimono(k, view, {
      cloth: CREAM,
      neck: "#fffdf4",
      piping: BRASS.base,
      ink: INK,
      shade: SHADE,
    }) +
    hakama(k, dir, STRIPED) +
    hemShade(dir, ASH) +
    haori(k, dir, COAT) +
    (dir === "up" ? key(dir)(k) : "")
  );
};
/** Seen end on from behind; from the side it stands off the back on its stem. */
export const key = (dir: RedesignView) => (k: Kit) =>
  dir === "left"
    ? line("M122 136H134", BRASS.ink, 6) +
      line("M122 136H134", BRASS.base, 3.4) +
      group(windUpKey(k, 0.92), "translate(136 136) rotate(90) scale(1 .5)")
    : dot(103, 134, 11.6, 11.6, BRASS.ink) +
      dot(103, 134, 10, 10, BRASS.deep) +
      dot(102.4, 133.2, 8.4, 8.2, BRASS.base) +
      group(windUpKey(k), "translate(103 134) rotate(-28) scale(.92)");
