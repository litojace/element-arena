import { flat, group, line } from "../../../../champion-redesign/kit";
import { leaf } from "../../../../champion-redesign/plants";
import { livingLight } from "../../glow";
import { fromBehindToo } from "../../pair";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { gloss, goldLine, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { heart, peony, petal } from "./peony";
import { INK, LEAF, WARE, YOUNG } from "./ware";

/**
 * A flower pot, upside down, the way pots are worn. What was planted in it
 * found the hole in the bottom, and has come out in bloom.
 */
const POT = {
  down: "M64 72L75 46Q100 40 125 46L136 72Q100 62 64 72Z",
  left: "M68 70L82 45Q106 39 128 49L143 92Q116 70 68 70Z",
  up: "M60 86L75 46Q100 40 125 46L140 86Q100 98 60 86Z",
};
const RIM = {
  down: "M61 67Q100 53 139 67Q141.6 74 139 81Q100 66.6 61 81Q58.4 74 61 67Z",
  left: "M54 72Q54 62 62 61Q104 60 132 79Q148 91 151 103Q149 113 141 111Q128 96 112 87Q90 76 60 80Q54 80 54 72Z",
  up: "M52 80Q100 95 148 80Q151 88 148 97Q100 112 52 97Q49 88 52 80Z",
};
/** A vine painted round it, under the glaze. */
const VINE = {
  down: "M70 62Q80 52 90 57T110 55T131 60",
  left: "M77 62Q88 51 98 57T118 60T138 78",
  up: "M68 74Q80 60 92 68T112 66T134 72",
};
const SPRIGS = {
  down: [
    [80, 55, -30],
    [100, 57, 20],
    [120, 55, -20],
  ],
  left: [
    [88, 55, -30],
    [108, 58, 20],
    [126, 66, 20],
  ],
  up: [
    [80, 65, -30],
    [100, 68, 20],
    [120, 65, -20],
  ],
} as const;
const vine = (dir: TailorView["dir"]) =>
  line(VINE[dir], WARE.pool, 1.6, 0.9) +
  SPRIGS[dir]
    .map(([x, y, turn]) =>
      group(
        flat("M0 0Q-6 -3 -6 -8Q1 -7 0 0Q6 -4 9 -1Q5 4 0 0Z", WARE.glaze),
        `translate(${x} ${y}) rotate(${turn})`,
      ),
    )
    .join("");
/** Out of the hole at (0, 0): one bloom, then buds on both sides of it. */
const bud = (k: Kit, name: string, x: number, y: number, turn: number) =>
  line(`M0 2Q${x * 0.4} ${y * 0.9} ${x} ${y}`, LEAF.vein, 3.4) +
  group(
    [-34, 34, 0]
      .map((way, i) =>
        group(petal(k, `${name}${i}`, i, 0.42), `rotate(${way}) scale(.56)`),
      )
      .join("") +
      leaf([0, 1], [-6, -6], 2.4, LEAF) +
      leaf([0, 1], [6, -6], 2.4, LEAF),
    `translate(${x} ${y}) rotate(${turn})`,
  );
const bloom = (k: Kit, stage: number) =>
  leaf([0, 2], [-24, -4], 6, LEAF) +
  leaf([0, 2], [25, -7], 6, LEAF) +
  (stage < 2
    ? ""
    : bud(k, "bl", -19, -9, -34) +
      bud(k, "br", 20, -11, 34) +
      leaf([0, 2], [-15, 6], 4.4, YOUNG) +
      leaf([0, 2], [16, 5], 4.4, YOUNG)) +
  group(
    peony(k, "bloom", [
      { petals: 7, size: 0.55 },
      { petals: 5, size: 0.37, from: 20 },
    ]),
    "translate(0 -6) scale(.6 .5)",
  ) +
  group(livingLight(heart(5), WARE.light), "translate(0 -6)");
const HALO: Halo = {
  x: 100,
  y: 16,
  rx: 20,
  ry: 3.8,
  light: WARE.light,
  ink: INK,
};
const glory = (k: Kit, stage: number) =>
  halo(HALO, 2.6) +
  (stage < 3 ? [0] : [-0.8, 0, 0.8])
    .map((t, i) => stone(k, `hs${i}`, WARE, onHalo(HALO, t), 1.9))
    .join("");
const SHADE = {
  down: "M59 86Q100 69 141 86L140 92Q100 75 60 92Z",
  left: "M60 82Q92 77 112 88Q128 97 140 111L136 114Q124 101 108 93Q88 84 62 87Z",
};
export const headgear = ({ dir, stage }: TailorView): TailoredLayers => ({
  head: {
    // The bloom is rooted in the pot, so it goes behind its edge.
    over: (k) =>
      (dir === "up" ? "" : flat(SHADE[dir], INK, 0.16)) +
      tile(k, "pot", POT[dir], WARE, {
        span: [66, 44, 138, 80],
        rim: 1.4,
        inner:
          vine(dir) +
          gloss(dir === "up" ? "M72 72L80 52" : "M75 64L82 51", 2.6),
      }) +
      tile(k, "rim", RIM[dir], WARE, {
        span: [54, 62, 148, dir === "left" ? 110 : 92],
        colored: true,
        rim: 1.5,
        inner: gloss(
          {
            down: "M65 72Q76 67 88 65",
            left: "M59 72Q74 66 92 68",
            up: "M57 87Q72 93 88 95",
          }[dir],
        ),
      }) +
      fromBehindToo(
        dir,
        group(
          goldLine("M-9 0Q0 -3 9 0", 2) +
            group(bloom(k, stage), "translate(0 2) scale(.86)"),
          dir === "left" ? "translate(105 43)" : "translate(100 43)",
        ),
      ),
  },
  flame: {
    keep: "",
    ...(stage > 1 && { over: (k) => glory(k, stage) }),
  },
});
