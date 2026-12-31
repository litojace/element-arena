import { flat, group, line, type Pt } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { beads, gloss, goldLine, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { constellation, spark } from "../../vestment/stars";
import { INK, moon, NIGHT, WARE } from "./ware";

/**
 * The oracle's hood: night silk drawn close over the head, open round the
 * whole face, with the moon's phases down its back. Its plumes stand up
 * behind it; a porcelain crescent rests on the brow.
 */
const HOOD = {
  down: "M55 112Q47 68 77 56Q100 48.6 123 56Q153 68 145 112L137.6 115Q142.6 84 125 74.6Q112 68 100 74Q88 68 75 74.6Q57.4 84 62.4 115Z",
  left: "M56 80Q60 62 81 56.4Q100 51.4 117 56.4Q147 66 148 98Q148.6 114 152 125Q132 134 109 124.6Q117 105 109.4 90Q99 73 80 73Q66 74 56 80Z",
  up: "M52.6 92Q54 62 84 54.6Q100 50.8 116 54.6Q146 62 147.4 92Q149 112 152 124Q126 136.4 100 136.4Q74 136.4 48 124Q51 112 52.6 92Z",
};
/** The edge round the face, and the hem from behind. */
const EDGE = {
  down: "M62.4 115Q57.4 84 75 74.6Q88 68 100 74Q112 68 125 74.6Q142.6 84 137.6 115",
  left: "M56 80Q66 74 80 73Q99 73 109.4 90Q117 105 109 124.6Q132 134 152 125",
  up: "M48 124Q74 136.4 100 136.4Q126 136.4 152 124",
};
const FOLDS: Record<TailorView["dir"], readonly (readonly Pt[])[]> = {
  down: [],
  left: [
    [
      [116, 62],
      [134, 84],
      [134, 128],
    ],
    [
      [104, 58],
      [122, 80],
      [121, 126],
    ],
  ],
  up: [
    [
      [70, 64],
      [60, 96],
      [62, 130],
    ],
    [
      [130, 64],
      [140, 96],
      [138, 130],
    ],
  ],
};
/** The moon from new to full and back, round a crescent of porcelain. */
const phases = (k: Kit, stage: number) =>
  (
    [
      [65, 89, 4.8, 0.25],
      [77, 105, 5.8, 0.62],
      [100, 111, 6.8, 1],
      [123, 105, 5.8, -0.62],
      [135, 89, 4.8, -0.25],
    ] as const
  )
    .map(([x, y, r, phase]) => group(moon(r, phase), `translate(${x} ${y})`))
    .join("") +
  tile(
    k,
    "bigmoon",
    "M95 64A15.4 15.4 0 1 0 116 85A17.4 17.4 0 0 1 95 64Z",
    WARE,
    {
      span: [84, 72, 112, 104],
      rim: 1.5,
      inner: gloss("M88.6 76Q87.4 83 90.6 88", 2),
    },
  ) +
  spark(108, 73, 4 + stage) +
  (stage < 2 ? "" : spark(80, 72, 3) + spark(124, 74, 3)) +
  (stage < 3
    ? ""
    : spark(66, 74, 2.6) + spark(135, 74, 2.6) + spark(100, 62, 2.6));
const hood = (k: Kit, { dir, stage }: TailorView) =>
  k.form(
    HOOD[dir],
    clothFill(k, "hood", NIGHT, [56, 60, 144, 118]),
    FOLDS[dir]
      .map((run, i) => fold(k, `h${i}`, run, 9, NIGHT, { depth: 0.6 }))
      .join("") +
      (dir === "up" ? phases(k, stage) : "") +
      (dir === "left"
        ? constellation([
            [122, 72, 2.6],
            [134, 86, 3.4],
            [126, 98, 2.4],
            [138, 110, 3],
          ])
        : "") +
      goldLine(EDGE[dir], 5) +
      line(EDGE[dir], WARE.white, 1.2, 0.9),
  );

/** The crescent of porcelain on its brow, a star between its horns. */
const crescent = (k: Kit, { dir, stage }: TailorView) => {
  if (dir === "up") return "";
  const art =
    tile(
      k,
      "crescent",
      "M80 47Q78 74 100 74.4Q122 74 120 47Q114 61.6 100 61.6Q86 61.6 80 47Z",
      WARE,
      {
        span: [84, 50, 112, 74],
        rim: 1.4,
        inner:
          flat("M90 70Q100 73 110 70L108 65Q100 67 92 65Z", WARE.glaze, 0.7) +
          gloss("M84.6 58Q88 65.6 94 67.4", 1.8),
      },
    ) + stone(k, "gem", WARE, [100, 57], 5 + stage * 0.5);
  return dir === "left" ? group(art, "translate(8 11) scale(.68 .92)") : art;
};

/**
 * Its halo, from Stage II, between its plumes, clear of both; at Stage III
 * a crescent moon stands on it.
 */
const HALO: Record<"left" | "round", Halo> = {
  round: { x: 100, y: 32.4, rx: 14, ry: 4, light: WARE.light, ink: INK },
  left: { x: 84, y: 33.6, rx: 14, ry: 4, light: WARE.light, ink: INK },
};
const glory = (k: Kit, { dir, stage }: TailorView) => {
  const h = HALO[dir === "left" ? "left" : "round"];
  return (
    (stage < 3
      ? ""
      : group(
          tile(
            k,
            "topmoon",
            "M-12 -19Q-13 0 0 0Q13 0 12 -19Q8.6 -8 0 -8Q-8.6 -8 -12 -19Z",
            WARE,
            { span: [-10, -16, 8, 0], rim: 1.2 },
          ) + spark(0, -15, 5, "#ffffff"),
          `translate(${h.x} ${h.y - h.ry + 1})`,
        )) +
    halo(h, 3) +
    beads(
      [-0.7, 0, 0.7].map((t) => onHalo(h, t)),
      1.7,
    )
  );
};

export const headgear = (view: TailorView): TailoredLayers => ({
  head: {
    ...(view.dir === "up" && { keep: "" }),
    over: (k) => hood(k, view) + crescent(k, view),
  },
  // Its diadem is off, and its halo floats where that was.
  flame: {
    keep: "",
    ...(view.stage > 1 && { over: (k) => glory(k, view) }),
  },
});
