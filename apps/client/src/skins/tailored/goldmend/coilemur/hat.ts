import { group, line } from "../../../../champion-redesign/kit";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import {
  gloss,
  goldLine,
  goldRod,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { INK, WARE } from "./ware";

/**
 * A rain hat of glazed ware, its brim long over the nape so that the rain runs
 * off behind; on the crown, three gold cups that turn with the wind.
 */
const CROWN = {
  round: "M59 82Q58 50 100 47Q142 50 141 82Q121 73 100 73Q79 73 59 82Z",
  left: "M60 80Q59 56 82 49.6Q106 44 126 56Q142 68 143 94Q124 78 104 75Q82 71 60 80Z",
};
const RIBS = {
  round: "M100 47V74M83 49Q74 60 74 77M117 49Q126 60 126 77",
  left: "M99 47Q92 58 91 73M113 49Q112 62 118 79M84 49Q73 60 72 76M124 55Q132 68 136 88",
};
const BRIM = {
  down: "M48 86Q50 70 72 66Q86 62.6 100 62.6Q114 62.6 128 66Q150 70 152 86Q151 92.6 143 90Q123 78.6 100 78.6Q77 78.6 57 90Q49 92.6 48 86Z",
  left: "M48.6 82Q49 73 65 69.6Q96 63 121 73Q146 85 161 113Q160 122 150.6 120Q134 101 112 89Q89 79 62 86.4Q50 90 48.6 82Z",
  up: "M47 95Q54 70 100 69Q146 70 153 95Q157 117 137 126Q119 133 100 133Q81 133 63 126Q43 117 47 95Z",
};
/** Where the glaze has run down the long brim. */
const RUN = {
  down: "",
  left: "M126 78Q146 92 156 114",
  up: "M56 113Q74 124 100 124Q126 124 144 113",
};
const SEAMS = "M100 72V131M76 74Q68 98 70 126M124 74Q132 98 130 126";

/** One cup of the wind gauge, round (0, 0), its mouth to the viewer's right. */
const cup = (k: Kit, name: string, transform: string) =>
  group(
    tile(k, name, "M2 -7.4A7.6 7.4 0 1 0 2 7.4Z", WARE, {
      span: [-6, -7, 3, 7],
      colored: true,
      rim: 0.8,
      inner: gloss("M-3.4 -3Q-2.4 -4.8 -.4 -5.2", 1.6),
    }) +
      goldwork(
        k,
        `${name}m`,
        "M2 -7.6A3 7.6 0 1 1 2 7.6A3 7.6 0 1 1 2 -7.6Z",
        [0, -7, 4, 7],
      ),
    transform,
  );
/** Three of them, a third of a turn apart as the eye sees it: no cross. */
const windGauge = (k: Kit, x: number, y: number, narrow = 1) =>
  group(
    goldRod("M0 12V0", INK, 4.6) +
      goldRod("M0 0L-20 -4M0 0L21 -2", INK, 3.6) +
      cup(k, "cl", "translate(-23 -4.6) rotate(100) scale(.9)") +
      cup(k, "cr", "translate(24 -2.4) rotate(-80) scale(.9)") +
      goldRod("M0 0L4 5", INK, 3.6) +
      cup(k, "cn", "translate(5 6.6) rotate(12) scale(1.02)") +
      goldwork(
        k,
        "hub",
        "M-4.4 0A4.4 4.4 0 1 1 4.4 0A4.4 4.4 0 1 1 -4.4 0Z",
        [-4, -4, 4, 4],
      ),
    `translate(${x} ${y}) scale(${narrow} 1)`,
  );
const hat = (k: Kit, dir: TailorView["dir"]) => {
  const cut = dir === "left" ? "left" : "round";
  return (
    tile(k, "crown", CROWN[cut], WARE, {
      span: [64, 52, 138, 82],
      colored: true,
      inner:
        gloss(
          dir === "left" ? "M68 68Q72 58 82 54.6" : "M66 70Q69 59 80 54.6",
          3,
        ) + goldLine(RIBS[cut], 1.6),
    }) +
    windGauge(k, dir === "left" ? 98 : 100, 38, dir === "left" ? 0.86 : 1) +
    tile(k, "brim", BRIM[dir], WARE, {
      span: dir === "up" ? [56, 74, 142, 128] : [56, 66, 146, 96],
      rim: 1.8,
      inner:
        (RUN[dir] && line(RUN[dir], WARE.glaze, 9, 0.7)) +
        (dir === "up" ? goldLine(SEAMS, 1.5) : "") +
        gloss(
          dir === "left"
            ? "M55 80Q62 74.6 76 73.6"
            : dir === "up"
              ? "M56 94Q60 82 74 78"
              : "M55 83Q60 75.4 74 72.4",
        ),
    }) +
    (dir === "up"
      ? weatherEye(k)
      : stone(
          k,
          "brow",
          WARE,
          dir === "left" ? [70, 75.6] : [100, 70.4],
          dir === "left" ? 3.6 : 4.6,
        ))
  );
};
/** On the back of the brim: a sun coming out from behind a cloud. */
const weatherEye = (k: Kit) =>
  goldwork(
    k,
    "sun",
    "M89 100A12 12 0 0 1 113 100L113 104H89Z",
    [90, 88, 112, 104],
  ) +
  goldLine(
    "M85 96L80 93.4M88.6 87.4L85 83.4M113.4 87.4L117 83.4M117 96L122 93.4",
    1.8,
  ) +
  tile(
    k,
    "puff",
    "M80 114Q72 113 73.6 106Q76 100 83 101.6Q86 93 95 95Q101 96 103 100Q110 96.6 115 102Q124 101 125.6 107.6Q126 114 118 114Z",
    WARE,
    { span: [76, 96, 122, 114], rim: 1.2 },
  );

/** Its halo, from Stage II: over the wind cups, between the ears. */
const ROUND: Halo = {
  x: 100,
  y: 16,
  rx: 15,
  ry: 3.8,
  light: WARE.light,
  ink: INK,
};
const HALO = { down: ROUND, up: ROUND, left: { ...ROUND, x: 97, rx: 13 } };
const glory = (k: Kit, { dir, stage }: TailorView) =>
  halo(HALO[dir], 2.6) +
  (stage < 3 ? [0] : [-0.8, 0, 0.8])
    .map((t, i) => stone(k, `hs${i}`, WARE, onHalo(HALO[dir], t), 1.9))
    .join("");
export const headgear = (view: TailorView): TailoredLayers => ({
  head: {
    ...(view.dir === "up" && { keep: "" }),
    over: (k) => hat(k, view.dir),
  },
  // Its magnet is off: the halo has its layer.
  flame: {
    keep: "",
    ...(view.stage > 1 && { over: (k) => glory(k, view) }),
  },
});
