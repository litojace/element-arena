import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import {
  gloss,
  goldFill,
  goldLine,
  goldRod,
  tile,
} from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { HEARTH_FIRE, INK, PERSIMMON, WARE } from "./ware";

/**
 * A teapot's lid for a hat, the glaze run down it, a gold chestnut for a knob;
 * under it a quilted cozy keeps the nape and the cheeks warm.
 */
const CROWN = {
  round: "M56 81Q56 49 100 46Q144 49 144 81Q122 72 100 72Q78 72 56 81Z",
  left: "M60 79Q59 55 82 49Q106 43.6 126 55Q143 66 145 90Q125 77 104 74Q82 70 60 79Z",
};
/** The glaze, poured over the top and stopped where it cooled. */
const POURED = {
  round:
    "M58 57Q70 40 100 40Q130 40 142 57Q140 64 135 62Q131 55 127 59Q125 67 119 64.6Q115 54 110 57Q107 65 100 64.4Q94 54.6 89 58Q86 66 80 63.6Q76 54.6 72 58.6Q67 65 62 62Z",
  left: "M61 57Q72 40 104 40Q134 46 145 69Q141 75 136 69Q132 59.6 127 62Q124 69.6 118 66Q113 55.6 108 58Q104 65.6 98 63.4Q93 54 88 57Q84 64.6 79 62.4Q75 54.6 71 58.6Q66 63.6 61 57Z",
};
const RIM = {
  round:
    "M47 84Q48 72 70 66.6Q86 62.6 100 62.6Q114 62.6 130 66.6Q152 72 153 84Q150 90.6 142 87.4Q122 77.6 100 77.6Q78 77.6 58 87.4Q50 90.6 47 84Z",
  left: "M49 81Q49 72.6 65 69Q94 62 120 71Q145 80 156 97Q155 104.6 146 103Q128 88 108 84Q86 79.6 62 86Q50 89 49 81Z",
};
/** The cozy: a cheek of it from the front, the nape in profile, all behind. */
const COZY = {
  down: "M50.4 82L59.6 81Q56.4 97 62 110Q57.6 114 54 111Q46.4 98 50.4 82Z",
  left: "M111 82Q140 90 150 102Q153 116 144 121Q130 125.6 118 121.4Q119 100 111 82Z",
  up: "M52 82Q100 62 148 82Q153 106 142 119Q121 126.6 100 126.6Q79 126.6 58 119Q47 106 52 82Z",
};
const QUILTING = {
  down: "M48 92L66 104M48 104L66 92",
  left: "M108 96L136 126M118 88L152 120M156 96L122 126M140 84L108 114",
  up: "M44 98L76 130M50 80L100 130M74 72L128 130M102 70L154 122M128 70L158 100M156 98L124 130M150 80L100 130M126 72L72 130M98 70L46 122M72 70L42 100",
};
const cozy = (k: Kit, dir: TailorView["dir"], name = "cozy") =>
  k.form(
    COZY[dir],
    clothFill(k, name, PERSIMMON, [58, 84, 142, 122]),
    line(QUILTING[dir], PERSIMMON.deep, 1.8, 0.7) +
      line(QUILTING[dir], PERSIMMON.light, 0.7, 0.6) +
      goldLine(COZY[dir], 3),
  );
/** Behind, a round painted tile: the hearth's fire. */
const sign = (k: Kit) =>
  tile(k, "sign", "M83 104A17 17 0 1 1 117 104A17 17 0 1 1 83 104Z", WARE, {
    span: [87, 90, 113, 118],
    rim: 1.5,
    inner: group(
      flat(HEARTH_FIRE, WARE.glaze) +
        line(HEARTH_FIRE, WARE.pool, 1.6) +
        flat("M0 8Q-5 7 -4 2Q-3 -1 0 -4Q0 0 3 2Q5 7 0 8Z", WARE.light),
      "translate(100 106) scale(.86)",
    ),
  });
const CHESTNUT = "M0 -11Q12 -5 12 3Q9 9 0 9Q-9 9 -12 3Q-12 -5 0 -11Z";
const knob = (k: Kit, x: number) =>
  group(
    goldRod("M0 14V6", INK, 7) +
      k.form(
        CHESTNUT,
        goldFill(k, "nut", [-10, -8, 10, 8]),
        flat("M-14 3Q0 -3 14 3V12H-14Z", WARE.white, 0.8) +
          gloss("M-6.6 -1Q-5.4 -4.8 -1.6 -6.4", 2),
      ),
    `translate(${x} 37)`,
  );
/** From Stage II, a cup hung from the rim: there is always a guest. */
const CUP = "M-8.4 0H8.4Q8 9 3.6 10.6V13H-3.6V10.6Q-8 9 -8.4 0Z";
const cup = (k: Kit, name: string, [x, y]: readonly [number, number]) =>
  group(
    goldRod("M0 -17V-6M-6.6 1Q0 -13 6.6 1", INK, 2.2) +
      tile(k, name, CUP, WARE, {
        span: [-7, 0, 7, 12],
        rim: 1,
        inner:
          flat("M-10 -1H10V4Q6 8 3 4Q0 8 -3 4.6Q-6 7 -10 4Z", WARE.glaze) +
          gloss("M-5 5Q-4.6 7.6 -3 9", 1.2),
      }),
    `translate(${x} ${y})`,
  );
/** On the side away from the pot, so the two never knock. */
const HOOK = { down: [151.4, 104], up: [48.6, 104], left: [152, 118] } as const;
const lid = (k: Kit, { dir, stage }: TailorView) => {
  const cut = dir === "left" ? "left" : "round";
  return (
    cozy(k, dir) +
    (dir === "down" ? mirrored(cozy(k, dir, "cozy2")) : "") +
    (dir === "up" ? sign(k) : "") +
    (stage < 2 ? "" : cup(k, "cup", HOOK[dir])) +
    knob(k, dir === "left" ? 99 : 100) +
    tile(k, "crown", CROWN[cut], WARE, {
      span: [62, 50, 140, 84],
      inner:
        flat(POURED[cut], WARE.glaze) +
        line(POURED[cut], WARE.pool, 1.6, 0.7) +
        gloss(
          dir === "left" ? "M69 62Q74 54.6 84 52.4" : "M65 65Q70 55.4 82 52",
          3,
        ),
    }) +
    tile(k, "rim", RIM[cut], WARE, {
      span: [54, 66, 148, 92],
      rim: 1.7,
      inner: gloss(
        dir === "left" ? "M56 78Q62 73.6 76 72" : "M55 80Q60 74 74 71.4",
      ),
    }) +
    (dir === "up"
      ? ""
      : stone(
          k,
          "brow",
          WARE,
          dir === "left" ? [72, 74.6] : [100, 70],
          dir === "left" ? 3.4 : 4.2,
        ))
  );
};

/** Its halo, from Stage II: over the chestnut, between the ears. */
const ROUND: Halo = {
  x: 100,
  y: 15.8,
  rx: 17,
  ry: 4,
  light: WARE.light,
  ink: INK,
};
const HALO = { down: ROUND, up: ROUND, left: { ...ROUND, x: 98, rx: 14 } };
const glory = (k: Kit, { dir, stage }: TailorView) =>
  halo(HALO[dir], 2.6) +
  (stage < 3 ? [0] : [-0.8, 0, 0.8])
    .map((t, i) => stone(k, `hs${i}`, WARE, onHalo(HALO[dir], t), 2))
    .join("");
/** Its face, without the bead of worry: that is under the lid. */
const FACE = "M40 134V92Q100 62 160 92V134Z";
export const headgear = (view: TailorView): TailoredLayers => ({
  head: {
    ...(view.dir !== "left" && { keep: view.dir === "up" ? "" : FACE }),
    over: (k) => lid(k, view),
  },
  ...(view.stage > 1 && { flame: { over: (k) => glory(k, view) } }),
});
