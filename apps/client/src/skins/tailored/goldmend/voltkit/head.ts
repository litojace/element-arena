import { flat, group, line } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold, hem } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { petalShape } from "../../vestment/petals";
import { beads, gloss, goldwork, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { cloud, goldBolt, INK, IVORY, WARE } from "./ware";

/**
 * A diadem of porcelain petals round a gold bolt, and a silk veil falling
 * from it over the back of the head. The ears come out over the veil.
 */
const BAND = {
  down: "M58.6 79Q62 70 70 67.6Q100 60 130 67.6Q138 70 141.4 79L138.4 84Q134 76 127 74Q100 67 73 74Q66 76 61.6 84Z",
  left: "M58 80Q61 71.6 69 69.4Q97 62.4 126 70Q137 73 141.6 82L140 88Q132 78 122 75.6Q96 69 71 75.4Q64 77.6 60.4 84.4Z",
  up: "M58.6 79Q62 70 70 67.6Q100 60 130 67.6Q138 70 141.4 79L138.4 84Q134 76 127 74Q100 67 73 74Q66 76 61.6 84Z",
};
const crestPetal = (
  k: Kit,
  name: string,
  x: number,
  y: number,
  turn: number,
  long: number,
) =>
  group(
    tile(k, name, petalShape(6, long), WARE, {
      span: [6, 0, -6, long],
      rim: 1.2,
      inner:
        flat(petalShape(2.4, long * 0.6), WARE.glaze, 0.85) +
        gloss(`M3.2 3Q4 ${long * 0.4} 2.4 ${long * 0.6}`, 1.3),
    }),
    `translate(${x} ${y}) rotate(${180 + turn})`,
  );
const diadem = (k: Kit, { dir, stage }: TailorView) => {
  const tall = 17 + stage * 2;
  const band = goldwork(k, "band", BAND[dir], [62, 66, 136, 84]);
  if (dir === "up") return band;
  if (dir === "left")
    return (
      crestPetal(k, "c3", 96, 68, 12, tall - 5) +
      crestPetal(k, "c2", 85, 69, 2, tall - 1) +
      crestPetal(k, "c1", 64, 73, -18, tall - 4) +
      goldBolt(k, "bolt", `translate(73 72) scale(.9 ${0.9})`) +
      band +
      stone(k, "gem", WARE, [72, 73], 4)
    );
  return (
    [
      [70, 71, -34, tall - 7],
      [130, 71, 34, tall - 7],
      [83, 68, -18, tall - 1],
      [117, 68, 18, tall - 1],
    ]
      .map(([x, y, turn, long], i) => crestPetal(k, `c${i}`, x, y, turn, long))
      .join("") +
    goldBolt(k, "bolt", `translate(98.6 70) scale(1.04 ${0.94})`) +
    band +
    beads([
      [74, 71],
      [126, 71],
      [86, 68.4],
      [114, 68.4],
    ]) +
    stone(k, "gem", WARE, [100, 70], 5)
  );
};

const VEIL = {
  /** Behind the head from the front: what shows past the cheeks. */
  down: "M64 70Q50 88 50 108Q49 119 54 125Q63 124 72 117L128 117Q137 124 146 125Q151 119 150 108Q150 88 136 70Z",
  left: "M96 68Q124 68 138 76Q149 92 149 108Q149.4 117 151.4 124Q143 130 133 127Q122 131 112 124Q117 108 110 94Q100 80 96 68Z",
  up: "M61 77Q100 64 139 77Q149 92 149 108Q149 120 153 127Q144 133 133 128Q122 135 111 129.6Q100 136 89 129.6Q78 135 67 128Q56 133 47 127Q51 120 51 108Q51 92 61 77Z",
};
const VEIL_HEM = {
  down: "M54 125Q63 124 72 117M128 117Q137 124 146 125",
  left: "M151.4 124Q143 130 133 127Q122 131 112 124",
  up: "M153 127Q144 133 133 128Q122 135 111 129.6Q100 136 89 129.6Q78 135 67 128Q56 133 47 127",
};
/** Down its back: clouds, then the bolt, then the bolt in its sun. */
const embroidered = (k: Kit, stage: number) =>
  cloud("translate(74 113) scale(.74)") +
  cloud("translate(127 113) scale(.74)") +
  (stage === 1
    ? cloud("translate(100 100) scale(1.5)")
    : (stage === 2
        ? ""
        : // Over the clouds only: under them is the collar.
          [-90, -45, 0, 45, 90]
            .map((a, i) =>
              goldBolt(
                k,
                `er${i}`,
                `translate(100 100) rotate(${a}) translate(-2 -17) scale(.5 .4)`,
              ),
            )
            .join("")) +
      tile(
        k,
        "medal",
        "M100 84A16 16 0 1 1 100 116A16 16 0 1 1 100 84Z",
        WARE,
        {
          span: [88, 86, 112, 114],
          colored: true,
          rim: 1.6,
          inner: gloss("M89 95Q91.6 89.6 97 88", 2),
        },
      ) +
      goldBolt(k, "eb", "translate(97.4 113) scale(.86)"));
const veil = (k: Kit, { dir, stage }: TailorView) => {
  const runs =
    dir === "left"
      ? [
          [
            [112, 74],
            [124, 98],
            [124, 128],
          ],
          [
            [126, 76],
            [138, 98],
            [143, 128],
          ],
        ]
      : [
          [
            [74, 76],
            [64, 100],
            [62, 130],
          ],
          [
            [90, 72],
            [84, 100],
            [83, 132],
          ],
          [
            [110, 72],
            [116, 100],
            [117, 132],
          ],
          [
            [126, 76],
            [136, 100],
            [138, 130],
          ],
        ];
  return k.form(
    VEIL[dir],
    clothFill(k, "veil", IVORY, [54, 78, 146, 118]),
    (dir === "down"
      ? ""
      : runs
          .map((run, i) =>
            fold(k, `v${i}`, run as [number, number][], 9, IVORY, {
              depth: 0.6,
            }),
          )
          .join("")) +
      hem(VEIL_HEM[dir], IVORY, WARE.glaze, WARE.light, 2.6) +
      (dir === "up" ? embroidered(k, stage) : ""),
  );
};

/** Its halo, from Stage II, over the tips of its ears and its bolt. */
const HALO: Record<2 | 3, Halo> = {
  2: { x: 100, y: 17.4, rx: 24, ry: 5, light: WARE.light, ink: INK },
  3: { x: 100, y: 19.4, rx: 32, ry: 4.6, light: WARE.light, ink: INK },
};
const glory = (k: Kit, { dir, stage }: TailorView) => {
  if (stage < 2) return "";
  const h = HALO[stage as 2 | 3];
  const set =
    stage === 2
      ? beads(
          [-0.75, -0.3, 0.3, 0.75].map((t) => onHalo(h, t)),
          2.2,
        )
      : "";
  // Rays: bolts standing on the far arc, and stones on the near one.
  const rays =
    stage === 3
      ? [-0.86, -0.46, 0, 0.46, 0.86]
          .map((t, i) => {
            const [x, y] = onHalo(h, t, false);
            return goldBolt(
              k,
              `ray${i}`,
              `translate(${x} ${y + 1}) rotate(${t * 34}) scale(.46 ${0.24 - Math.abs(t) * 0.03})`,
            );
          })
          .join("")
      : "";
  const at = dir === "left" ? "translate(-15 0)" : "";
  return group(
    rays +
      halo(h, 3.8) +
      set +
      (stage === 3 ? stone(k, "hs", WARE, onHalo(h, 0), 2) : ""),
    at,
  );
};

export const headgear = (view: TailorView): TailoredLayers => {
  const { dir } = view;
  return {
    ...(dir === "down" && { earFar: { under: (k) => veil(k, view) } }),
    head: {
      ...(dir === "up" && { keep: "" }),
      over: (k) =>
        (dir === "down" ? "" : veil(k, view)) +
        (dir === "up" ? "" : browShade(dir === "left")) +
        diadem(k, view),
    },
    // Its goggles are off, and its halo floats over where they were.
    flame: {
      keep: "",
      ...(view.stage > 1 && { over: (k) => glory(k, view) }),
    },
  };
};
const browShade = (side: boolean) =>
  line(
    side
      ? "M61 86Q66 79 74 77.6Q98 72 122 78"
      : "M62 87Q66 79 74 77Q100 70 126 77Q134 79 138 87",
    "#a98d62",
    4,
    0.4,
  );
