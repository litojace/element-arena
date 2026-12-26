import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { beads, gloss, goldLine, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { INK, WARE } from "./ware";

/**
 * A rider's cocked hat of white ware, turned up all round, a plume laid back
 * by the speed of it; under it a powdered wig, for the post is an old and
 * proper office.
 */
const HAT = {
  // The brim clears its brows, which are drawn over whatever it wears.
  round:
    "M37 88Q42 60 70 48Q84 36 100 35Q116 36 130 48Q158 60 163 88Q160 92 154 86Q130 70 100 70.6Q70 70 46 86Q40 92 37 88Z",
  left: "M43 82Q48 60 74 49Q92 36 110 39Q130 44 144 62Q158 76 164 96Q160 103 152 97Q136 79 108 74.6Q78 71.6 54 84Q45 88 43 82Z",
};
/** The brim stands up in front of the crown: where one stops. */
const TURNED = {
  round: "M49 80Q74 58 100 57Q126 58 151 80",
  left: "M54 78Q82 56 108 58Q136 64 153 88",
};
const plume = (k: Kit, stage: number) => {
  const vane =
    "M0 0Q-9 -13 -2 -27Q4 -43 21 -50Q36 -55 45 -46Q52 -36 42 -31Q43 -38 36 -38Q38 -28 28 -25Q30 -17 20 -15Q20 -7 11 -7Q7 0 0 0Z";
  return group(
    tile(k, "plume", vane, WARE, {
      span: [0, -46, 40, -8],
      colored: true,
      rim: 1.1,
      inner:
        line("M2 -4Q4 -26 24 -38Q33 -42 39 -40", WARE.light, 2.4) +
        line(
          "M6 -20L1 -26M12 -30L9 -37M22 -38L21 -46M10 -18L17 -18M18 -27L25 -29",
          WARE.pool,
          1.4,
          0.7,
        ),
    }),
    `scale(${0.86 + stage * 0.08})`,
  );
};
/** The rosette that holds the plume. */
const cockade = (k: Kit) =>
  [15, 11]
    .map((r, i) =>
      tile(
        k,
        `ck${i}`,
        Array.from({ length: 16 }, (_, j) => {
          const a = (j * Math.PI) / 8,
            far = j % 2 ? r * 0.86 : r;
          return `${j ? "L" : "M"}${(Math.sin(a) * far).toFixed(1)} ${(-Math.cos(a) * far).toFixed(1)}`;
        }).join("") + "Z",
        WARE,
        { span: [-r * 0.7, -r * 0.7, r * 0.7, r * 0.7], colored: !i, rim: 1 },
      ),
    )
    .join("") + stone(k, "ckm", WARE, [0, 0], 3.6);

/** The wig: rolled curls at the cheeks, rows of them behind. */
const roll = (k: Kit, name: string, x: number, y: number, r = 8) =>
  tile(
    k,
    name,
    `M${x - r} ${y}A${r} ${r * 0.8} 0 1 1 ${x + r} ${y}A${r} ${r * 0.8} 0 1 1 ${x - r} ${y}Z`,
    WARE,
    {
      span: [x - r, y - r, x + r, y + r],
      rim: 0.9,
      inner: line(
        `M${x + r * 0.5} ${y}Q${x + r * 0.3} ${y - r * 0.5} ${x - r * 0.2} ${y - r * 0.36}Q${x - r * 0.6} ${y} ${x - r * 0.1} ${y + r * 0.3}`,
        WARE.pool,
        1.5,
        0.75,
      ),
    },
  );
const CURLS = {
  down: [
    [55, 111],
    [53.6, 98],
  ],
  left: [
    [128, 118],
    [140, 111],
    [134, 103],
    [122, 106],
    [144, 98],
    [130, 91],
  ],
} as const;
/** Behind: the wig's own cap, three rows of rolls and a ribboned queue. */
const NAPE =
  "M53 80Q100 50 147 80Q152 104 139 118Q120 126 100 126Q80 126 61 118Q48 104 53 82Z";
const ROWS = [
  { y: 116, xs: [74, 91, 109, 126] },
  { y: 103, xs: [61, 78, 122, 139] },
  { y: 90, xs: [57, 74, 126, 143] },
];
const QUEUE =
  "M91 92Q100 88 109 92Q113 104 109 118Q107 130 100 137Q93 130 91 118Q87 104 91 92Z";
const RIBBON =
  "M100 100Q86 88 78 96Q76 107 88 107L80 119L92 114L100 104L108 114L120 119L112 107Q124 107 122 96Q114 88 100 100Z";
const wig = (k: Kit, dir: TailorView["dir"]) => {
  if (dir === "up")
    return (
      tile(k, "nape", NAPE, WARE, { span: [62, 78, 140, 122], rim: 1.2 }) +
      ROWS.flatMap(({ y, xs }, i) =>
        xs.map((x, j) => roll(k, `wr${i}${j}`, x, y, 9)),
      ).join("") +
      tile(k, "queue", QUEUE, WARE, {
        span: [92, 92, 110, 134],
        rim: 1.1,
        inner: line(
          "M96 96Q93 112 99 130M104 96Q107 112 101 130",
          WARE.pool,
          1.4,
          0.6,
        ),
      }) +
      tile(k, "ribbon", RIBBON, WARE, {
        span: [80, 92, 120, 116],
        colored: true,
        rim: 1.1,
      }) +
      beads([[100, 102]], 3)
    );
  const rolls = (way: string) =>
    CURLS[dir].map(([x, y], i) => roll(k, `w${way}${i}`, x, y)).join("");
  return dir === "left" ? rolls("n") : rolls("l") + mirrored(rolls("r"));
};
const PLUMED = {
  down: "translate(124 58) rotate(14)",
  left: "translate(112 58) rotate(30)",
  up: "translate(76 58) scale(-1 1) rotate(14)",
};
const hat = (k: Kit, { dir, stage }: TailorView) => {
  const cut = dir === "left" ? "left" : "round";
  return (
    wig(k, dir) +
    group(plume(k, stage), PLUMED[dir]) +
    tile(k, "hat", HAT[cut], WARE, {
      span: [48, 44, 150, 90],
      rim: 2,
      inner:
        flat(
          `M30 96L${TURNED[cut].slice(1)}L172 104V20H30Z`,
          WARE.glaze,
          0.55,
        ) +
        goldLine(TURNED[cut], 2) +
        gloss(
          dir === "left" ? "M50 78Q56 68 66 62.6" : "M45 82Q52 69 64 62",
          2.8,
        ),
    }) +
    (dir === "up"
      ? ""
      : group(
          cockade(k),
          dir === "left" ? "translate(108 62) scale(.86)" : "translate(122 58)",
        ))
  );
};

/** Its halo, as its name says, from the first stage on. */
const ROUND: Halo = {
  x: 96,
  y: 17,
  rx: 18,
  ry: 4.4,
  light: WARE.light,
  ink: INK,
};
const HALO = {
  down: ROUND,
  up: { ...ROUND, x: 104 },
  left: { ...ROUND, x: 88, rx: 15 },
};
const glory = (k: Kit, { dir, stage }: TailorView) =>
  halo(HALO[dir], 1.8 + stage * 0.4) +
  [[], [0], [-0.8, 0, 0.8]]
    [stage - 1]!.map((t, i) =>
      stone(k, `hs${i}`, WARE, onHalo(HALO[dir], t), 2),
    )
    .join("");
export const headgear = (view: TailorView): TailoredLayers => ({
  earFar: { keep: "" },
  head: {
    ...(view.dir === "up" && { keep: "" }),
    over: (k) => hat(k, view),
  },
  flame: { over: (k) => glory(k, view) },
});
