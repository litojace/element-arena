import {
  flat,
  group,
  line,
  mirrored,
  mirroredPath,
  ribbon,
} from "../../../../champion-redesign/kit";
import { DUSKVEIL_HOOD } from "../../../../champion-redesign/plush/duskveil";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { opening, plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { keptFace, roundFace } from "../../wraith";
import { INK, STEEL, thorn } from "./crimson";

/**
 * Its hood in steel: lames from the peak to the shoulders, like the back of
 * something that rolls up; a crown of thorns round the peak, a dragon's horns,
 * and a rim with two small fangs round the dark. The dark is its own.
 */
/** Where a lame ends and the next begins, by its height at the middle. */
const LAMES = [16, 25, 34, 43, 54, 66, 79, 92, 105];
const lamed = (from: number) => {
  const d = LAMES.filter((y) => y >= from)
    .map((y) => `M40 ${y + 8}Q100 ${y - 10} 160 ${y + 8}`)
    .join("");
  return (
    line(d, STEEL.deep, 3.4) +
    group(line(d, STEEL.light, 1.3, 0.8), "translate(0 1.8)")
  );
};
const hood = (k: Kit, dir: TailorView["dir"]) =>
  plate(
    k,
    "hood",
    dir === "left"
      ? DUSKVEIL_HOOD.side
      : dir === "up"
        ? mirroredPath(DUSKVEIL_HOOD.front)
        : DUSKVEIL_HOOD.front,
    STEEL,
    {
      span: [66, 34, 142, 112],
      rim: 1.6,
      inner:
        lamed(0) + flat("M44 108Q100 142 156 104V136H44Z", STEEL.deep, 0.45),
    },
  );
/** The rim round the dark, two fangs in the top of it. */
const FANGS = "M90 69Q93 78 95 70ZM110 69Q107 78 105 70Z";
const rim = (k: Kit, side: boolean) => {
  const view = side ? "side" : "front",
    d = roundFace(view, 4.4);
  return (
    line(d, INK, 7.6) +
    line(
      d,
      k.linear(
        "rim",
        [64, 66, 134, 122],
        [
          [0, STEEL.edge],
          [0.3, STEEL.light],
          [0.65, STEEL.base],
          [1, STEEL.light],
        ],
      ),
      4.2,
    ) +
    line(roundFace(view, 3), INK, 1.4) +
    group(
      flat(FANGS, STEEL.edge) + line(FANGS, INK, 1.2),
      side ? "translate(9 0) scale(.72 1)" : "",
    )
  );
};
/** Where the crown's thorns stand on its band, and how long each is. */
const CROWN = [
  [-27, 2, 17, -38],
  [27, 2, 17, 38],
  [-16, -3, 22, -20],
  [16, -3, 22, 20],
  [0, -5, 28, 0],
] as const;
const crown = (k: Kit, stage: number, back: boolean) =>
  CROWN.map(([x, y, long, turn], i) =>
    thorn(k, `cr${i}`, x, y, long * (0.72 + stage * 0.14), turn, 4.4),
  ).join("") +
  plate(k, "band", "M-31 1Q0 -11 31 1L33 10Q0 -2 -33 10Z", STEEL, {
    span: [-30, -8, 30, 8],
    rim: 1.3,
  }) +
  rivets(
    STEEL,
    [
      [-22, 1.6],
      [-12, -1],
      [12, -1],
      [22, 1.6],
    ],
    1.6,
  ) +
  (back
    ? ""
    : plate(k, "seat", "M0 -13L8 -2L0 12L-8 -2Z", STEEL, {
        span: [-7, -9, 7, 9],
        rim: 1.2,
      }) +
      opening(k, "drop", STEEL, "M0 -8.6Q6 0 0 7.6Q-6 0 0 -8.6Z", [0, 1, 8]));

const HORN: Record<"round" | "left", Spine> = {
  round: [
    [140, 74, 8],
    [158, 65, 8.2],
    [169, 48, 6.6],
    [170, 30, 4.4],
    [161, 15, 1],
  ],
  left: [
    [120, 70, 8],
    [140, 60, 8.2],
    [156, 45, 6.6],
    [160, 28, 4.4],
    [152, 14, 1],
  ],
};
const horn = (k: Kit, name: string, cut: keyof typeof HORN) => {
  const [[x, y]] = HORN[cut];
  return (
    plate(k, name, ribbon(HORN[cut]), STEEL, {
      span: [x, 30, x + 40, 60],
      rim: 1.5,
    }) +
    rune(
      STEEL,
      cut === "left" ? "M144 56Q154 44 155 31" : "M160 60Q169 46 168 32",
      1.4,
    ) +
    group(
      plate(k, `${name}c`, "M-7 -10H5Q8 0 5 10H-7Q-4 0 -7 -10Z", STEEL, {
        span: [-6, -9, 6, 9],
        rim: 1.2,
      }),
      `translate(${x + 3} ${y - 1}) rotate(-24)`,
    )
  );
};
/** Down the back of the hood: a ridge of thorns lying flat, and its seal. */
const nape = (k: Kit) =>
  opening(
    k,
    "seal",
    STEEL,
    "M100 70Q112 88 100 104Q88 88 100 70Z",
    [100, 90, 17],
  ) +
  rune(
    STEEL,
    "M84 82Q80 96 90 108M116 82Q120 96 110 108M88 74L82 66M112 74L118 66",
    1.6,
  );

export const headgear = ({ dir, stage }: TailorView): TailoredLayers => {
  const side = dir === "left",
    back = dir === "up";
  return {
    head: {
      keep: keptFace(dir),
      under: (k) => hood(k, dir),
      over: (k) =>
        (back ? nape(k) : rim(k, side)) +
        group(
          crown(k, stage, back),
          side
            ? "translate(91 55) rotate(-6) scale(.9 1)"
            : `translate(${back ? 98 : 102} 55)`,
        ) +
        (side
          ? horn(k, "hn", "left")
          : horn(k, "hr", "round") + mirrored(horn(k, "hl", "round"))),
    },
  };
};
