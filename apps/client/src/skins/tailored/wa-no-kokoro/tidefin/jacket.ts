import { line, type Pt } from "../../../../champion-redesign/kit";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { hem } from "../../folds";
import { flapOverTail } from "../../over-tail/flap";
import { seatOf } from "../../trousers";
import type { Kit, TailorView } from "../../types";
import type { Side } from "../haori";
import { kimono } from "../kimono";
import { bunko } from "../obi";
import { carpScales } from "../patterns";
import { CARP, INK, SCALE, SHADE, SKY, WHITE } from "./cloth";

/**
 * A boy's summer clothes: a jacket and loose trousers of sky-blue cotton with
 * clouds, and over them a carp-red apron cut to a point, tied on with white
 * strings.
 */
const CUT: Record<Side, string> = {
  front:
    "M84 106Q76.4 111 74 119.6Q70.6 132 70 145L67.4 157Q84 162.6 100 162.6Q116 162.6 132.6 157L130 145Q129.4 132 126 119.6Q123.6 111 116 106Z",
  side: "M87 106Q80.4 111 77.4 119.6Q74 132 73.4 145L70.6 157Q85 162.6 101 162.6Q117 162.6 133 157L130 145Q129 132 123 119.6Q120 111 113 106Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 80, 120, 4],
    [119.6, 74, 126, 5],
    [145, 70, 130, 5.6],
    [157, 67.4, 132.6, 5.6],
  ]),
  side: drape([
    [108, 84, 116, 4],
    [119.6, 77.4, 123, 5],
    [145, 73.4, 130, 5.6],
    [157, 70.6, 133, 5.6],
  ]),
};
const CLOUD =
  "M-6.4 1.6Q-6.4 -2 -3 -1.6Q-2.4 -5 .8 -4.4Q3.8 -4 3.6 -1.4Q6.6 -1.6 6.4 1.6Z";
const CLOUDS: readonly Pt[] = [
  [-0.72, 126],
  [0.7, 122],
  [0.82, 138],
  [-0.8, 152],
  [0.62, 153],
  [0, 128],
];
const clouds = (on: Drape) =>
  CLOUDS.map(([u, v]) => {
    const { x, y } = on.spot(u, v);
    return `<path d="${CLOUD}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(.86)" fill="#ffffff" stroke="none" opacity=".85"/>`;
  }).join("");
const jacket = kimono({
  cloth: SKY,
  cut: CUT,
  on: ROUND,
  waist: 144,
  foot: 158,
  lining: WHITE.base,
  neck: "#fff3dc",
  ink: INK,
  shade: SHADE,
  collar: { cloth: SKY },
  obi: { cloth: WHITE, ink: INK, from: 139.4, to: 143.6 },
  dyed: (_, on) => clouds(on),
  edged: (on) => hem(on.level(157), SKY, WHITE.base, "#ffffff", 1.4),
});

/** The apron: narrow at the neck, wide at the strings, a rounded point below. */
const APRON: Record<"down" | "left", string> = {
  down: "M91 117Q100 121.6 109 117L122 141Q114 157 100 164.6Q86 157 78 141Z",
  left: "M78.6 118Q84 121 90 118L104 142Q97 157 84 163Q74 153 73.6 141Z",
};
const apron = (k: Kit, dir: "down" | "left") => {
  const d = APRON[dir];
  return (
    line(
      dir === "down"
        ? "M91.6 118L87 108M108.4 118L113 108"
        : "M79.4 118.6L81.6 108M89.4 118.6L98 107",
      INK,
      4.4,
    ) +
    line(
      dir === "down"
        ? "M91.6 118L87 108M108.4 118L113 108"
        : "M79.4 118.6L81.6 108M89.4 118.6L98 107",
      WHITE.base,
      2.4,
    ) +
    k.form(
      d,
      clothFill(
        k,
        "apron",
        CARP,
        dir === "down" ? [80, 122, 120, 156] : [74, 122, 102, 156],
      ),
      line(carpScales([70, 122, 128, 168], 7.6), SCALE, 1.1, 0.95) +
        `<path d="${d}" fill="none" stroke="${CARP.base}" stroke-width="6"/>` +
        `<path d="${d}" fill="none" stroke="${CARP.light}" stroke-width="1" transform="translate(.2 .8)" opacity=".8"/>`,
    )
  );
};
const bow = (k: Kit) =>
  bunko(k, { cloth: WHITE, lining: "#ffffff", at: [100, 142], wide: 0.4 });
/** The wide end of the apron's strings, from under its bow over the tail. */
export const BOW_FALLS = flapOverTail({
  top: 144,
  foot: 163,
  wide: [9, 18.6],
  cloth: WHITE,
  worn: (_, on) =>
    line(on.level(160.6), CARP.base, 3) +
    line(on.level(157), CARP.base, 1.2, 0.9),
  hungBy: bow,
});
export const clothes = (view: TailorView) => (k: Kit) =>
  seatOf(k, view.dir, SKY) +
  jacket(view)(k) +
  (view.dir === "up" ? bow(k) : apron(k, view.dir));
