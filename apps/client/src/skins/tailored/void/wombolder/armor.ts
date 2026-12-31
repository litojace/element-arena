import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { liftedSeated } from "../../../drape";
import { harness, type BreastCut } from "../../armor/harness";
import { plate, rivets } from "../../armor/steel";
import type { Kit, Piece, TailorView } from "../../types";
import { BRASS, gauge, INK, IRON, OVERALLS } from "./iron";

/** A breastplate round as a boiler, a gauge on it. */
const BREAST: BreastCut = {
  front:
    "M78 111Q100 121 122 111Q131 121 131.6 134Q131 148 122 153Q111 157 100 157Q89 157 78 153Q69 148 68.4 134Q69 121 78 111Z",
  side: "M80 112Q98 120 113 112Q116 124 115 137L114 152Q104 157 92 156Q76 154 71 145Q67 134 71.6 123Q75 116 80 112Z",
  sideBack:
    "M109 112Q121 114 126.4 127Q130.6 138 129 147.6Q121 151.6 111 151.4Q107 132 109 112Z",
};
/** What it clears the track with: slats that run together to a point. */
const PLOW = {
  front: "M73 149Q100 158 127 149L140 170L100 179L60 170Z",
  side: "M72 150Q90 156 112 151L116 171L60 173Z",
};
/** Art units it comes up while its wearer sits, or its point is in the ground. */
const PLOW_UP = 4;
const plow = (k: Kit, dir: TailorView["dir"]) => {
  const side = dir === "left",
    slats = side
      ? "M80 154L69 172M89 155L82 172M98 155L95 172M106 154L107 171"
      : "M82 153L70 172M91 155L85 175M100 156V178M109 155L115 175M118 153L130 172";
  return (
    plate(k, "plow", side ? PLOW.side : PLOW.front, IRON, {
      span: [64, 150, 134, 176],
      rim: 1.8,
      inner: line(slats, INK, 5) + line(slats, IRON.light, 1.4, 0.85),
    }) +
    plate(
      k,
      "beam",
      side
        ? "M70 147Q90 154 114 149L114.6 155.6Q90 161 68.6 154Z"
        : "M71 146.6Q100 156 129 146.6L131 153.6Q100 163.4 69 153.6Z",
      BRASS,
      { span: [70, 148, 130, 158], rim: 1.1 },
    )
  );
};
export const armor =
  (view: TailorView): Piece =>
  (k) =>
    harness(k, { steel: IRON, quilt: OVERALLS }, view, {
      breast: BREAST,
      emblem: (k, side) =>
        group(
          gauge(k, "gauge", 9.6),
          side ? "translate(84 134) scale(.62 1)" : "translate(100 134)",
        ),
      ...(view.dir !== "up" && {
        hung: (k: Kit, dir: TailorView["dir"]) =>
          liftedSeated(plow(k, dir), PLOW_UP),
      }),
    });

/** On each shoulder a cap of plate; from Stage II a buffer stands out of it. */
const DISC = "M0 -14A14 14 0 1 1 0 14A14 14 0 1 1 0 -14Z";
const disc = (k: Kit, name: string, transform: string) =>
  group(
    plate(k, `${name}d`, DISC, IRON, { span: [-10, -11, 11, 11], rim: 1.8 }) +
      plate(k, `${name}n`, "M0 -4A4 4 0 1 1 0 4A4 4 0 1 1 0 -4Z", BRASS, {
        span: [-3, -3, 3, 3],
        rim: 0.9,
      }),
    transform,
  );
const buffer = (k: Kit, name: string, stage: number) =>
  line("M134 127L158 122", INK, 13) +
  line("M134 127L158 122", BRASS.base, 9.2) +
  line("M146 118L148 130M152 117L154 129", INK, 2.2) +
  disc(
    k,
    name,
    `translate(161 121) rotate(-12) scale(${stage < 3 ? ".5 1" : ".56 1.14"})`,
  );
const pauldron = (k: Kit, name: string, stage: number) =>
  (stage < 2 ? "" : buffer(k, name, stage)) +
  plate(
    k,
    `${name}b`,
    "M115 125Q133 120 148 131Q149 140 144.6 147Q130 144 121 137Q116 132 115 125Z",
    IRON,
    { span: [116, 121, 147, 143], rim: 1.3 },
  ) +
  plate(
    k,
    `${name}a`,
    "M110 121Q119 107 134 110.6Q148 115 150.6 131Q132 121.6 113 127Z",
    IRON,
    { span: [112, 109, 148, 129], rim: 1.6 },
  ) +
  rivets(
    IRON,
    [
      [119, 119.4],
      [132, 117],
      [143, 124],
    ],
    1.5,
  );
export const shoulders =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? group(
          pauldron(k, "pn", 1),
          "translate(108 126) scale(.8 .9) translate(-130 -121)",
        ) +
        // Its buffer points at the viewer.
        (stage < 2
          ? ""
          : disc(
              k,
              "bn",
              `translate(112 128) scale(${stage < 3 ? 0.76 : 0.86})`,
            ))
      : pauldron(k, "pr", stage) + mirrored(pauldron(k, "pl", stage));
