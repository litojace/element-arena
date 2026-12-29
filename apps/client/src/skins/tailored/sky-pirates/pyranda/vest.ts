import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { seam } from "../../folds";
import { FRONT } from "../../nova-vanguard/kit/cuts";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { openVest } from "../../stars-stripes/props/open-vest";
import { belt } from "../../stars-stripes/props/belt";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { flapOverTail } from "../../over-tail/flap";
import { braid, GOLD } from "../kit/gold";
import { GREEN, HIDE, INK, LINEN, PAPRIKA, SAFFRON } from "./cloth";

const BELT_AT = 151;
/** Its sash is knotted behind; the broad end falls, braided and fringed. */
export const SASH_END = flapOverTail({
  top: 152,
  foot: 164,
  wide: [13, 18],
  cloth: SAFFRON,
  worn: (_, on) => braid(on.level(161.4), 2) + braid(on.level(157.6), 0.9),
  hungBy: (k, on) => {
    const threads = on
      .along(164, -0.94, 0.94, 11)
      .map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}v4.6`)
      .join("");
    return (
      line(threads, INK, 4.4) +
      line(threads, GOLD.mid, 2) +
      k.form(
        "M91.4 147.6Q100 145.4 108.6 147.6Q111.4 152.4 108.6 157.4Q100 160 91.4 157.4Q88.6 152.4 91.4 147.6Z",
        clothFill(k, "knot", SAFFRON, [92, 147, 108, 158]),
        line(
          "M95 147Q93.6 152 95.6 158M103.6 146.4Q106 152 103.4 158.6",
          SAFFRON.deep,
          1.2,
          0.8,
        ),
      )
    );
  },
});
/** An open pouch heaped with spice, hung from the belt. */
const pouch = (k: Kit, name: string, spice: Fabric) =>
  k.form(
    "M-6 -1Q-3.6 -7.6 0 -8Q3.6 -7.6 6 -1Z",
    clothFill(k, `${name}s`, spice, [-6, -8, 6, 0]),
    dot(-2, -4, 0.9, 0.9, spice.light) +
      dot(2, -5, 0.8, 0.8, spice.light) +
      dot(3, -2.4, 0.8, 0.8, spice.deep),
  ) +
  k.form(
    "M-6.4 -2Q0 .6 6.4 -2Q10.4 5 7 9.6Q0 13.4 -7 9.6Q-10.4 5 -6.4 -2Z",
    clothFill(k, name, HIDE, [-7, -1, 7, 11]),
    line("M-7.6 .8Q0 3.4 7.6 .8", HIDE.light, 1.3, 0.8) +
      line("M0 4V9.6", HIDE.deep, 1.2, 0.8),
  );
const vines = (on: Drape) => (_: Kit, u0: number, u1: number) => {
  const a = u0 <= -0.99 ? -0.98 : u0,
    b = u1 >= 0.99 ? 0.98 : u1;
  return [-1, 1]
    .map((way) => {
      const u = way < 0 ? b - 0.2 : a + 0.2;
      if (Math.abs(u) > 0.9 || (way < 0 ? u1 >= 0.99 : u0 <= -0.99)) return "";
      return [124, 132, 140]
        .map((v) =>
          sewn(
            path("M0 -3L2.6 0L0 3L-2.6 0Z", GOLD.mid, ' stroke="none"') +
              dot(0, 0, 0.9, 0.9, GOLD.lit),
            on.spot(u, v),
          ),
        )
        .join("");
    })
    .join("");
};
export const cooksVest = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = FRONT[dir];
  const hung =
    dir === "up"
      ? pouchAt(k, on, "p1", PAPRIKA, 0.46) +
        pouchAt(k, on, "p2", SAFFRON, -0.46)
      : pouchAt(k, on, "p1", SAFFRON, c + 0.62) +
        (dir === "down"
          ? pouchAt(k, on, "p2", PAPRIKA, -0.62)
          : pouchAt(k, on, "p2", PAPRIKA, c + 1.06));
  return (
    seat(k, dir, PAPRIKA) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: LINEN,
      ink: INK,
      sewnOn: () =>
        dir === "up" ? "" : seam(on.down(c, 116, 150), LINEN, 1.5),
    }) +
    openVest(k, dir, on, {
      cloth: GREEN,
      hem: 154,
      gap: [0.3, 0.36],
      edge: GOLD.mid,
      sewnOn: vines(on),
    }) +
    (dir === "up"
      ? sewn(
          path(
            "M0 -9Q7 -4 6 4Q3 9 0 9Q-3 9 -6 4Q-7 -4 0 -9Z",
            "none",
            ` stroke="${GOLD.mid}" stroke-width="2"`,
          ) + braid("M0 -5V5", 1.4),
          on.spot(0, 130),
        )
      : "") +
    belt(on, dir, { v: BELT_AT, wide: 6.4, leather: SAFFRON, ink: INK }) +
    hung +
    standCollar(k, dir, {
      cloth: LINEN,
      lining: LINEN.deep,
      edge: GOLD.mid,
      tall: 9,
      gap: 7,
    })
  );
};
const pouchAt = (k: Kit, on: Drape, name: string, spice: Fabric, u: number) =>
  sewn(group(pouch(k, name, spice), "translate(0 4)"), on.spot(u, BELT_AT));
