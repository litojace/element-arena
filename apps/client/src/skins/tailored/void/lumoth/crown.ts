import { flat, group, line } from "../../../../champion-redesign/kit";
import { nicks, opening, plate, rivets } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { STEEL, TARNISH } from "./steel";

/**
 * A mail coif, and on it, crooked since the fall, the crown of a bringer of
 * light: a sun's rays in tarnished gold, one snapped short, its stone cracked
 * open with the light still in it.
 */
const COIF = {
  down: "M48.6 100Q46.6 72 62 59Q77 45.4 100 45.4Q123 45.4 138 59Q153.4 72 151.4 100Q151 113 147 122L138.6 116.6Q143.4 108 143.4 98Q143.4 84 134.6 78Q118 70.6 100 70.6Q82 70.6 65.4 78Q56.6 84 56.6 98Q56.6 108 61.4 116.6L53 122Q49 113 48.6 100Z",
  left: "M56 84Q58 64 72 54.6Q85 45.6 101 45.6Q126 46 139.4 64Q148.6 78 147 94Q147 108 156 119Q140 129 122 125L110 118.4Q116 108 114 98Q112 86 104 79Q88 70.6 71 76Q62 79 56 84Z",
  up: "M52 95Q50 72 63 59.4Q77 45.6 100 45.6Q123 45.6 137 59.4Q150 72 148 95Q148 108 154 120Q128 133 100 133Q72 133 46 120Q52 108 52 95Z",
};
/** Rings of mail, row over row. */
const RINGS = Array.from({ length: 13 }, (_, row) => {
  const y = 48 + row * 6.6;
  return `M${row % 2 ? 38 : 42} ${y}` + "q4 5.4 8 0".repeat(16);
}).join("");
const coif = (k: Kit, dir: TailorView["dir"]) =>
  plate(k, "coif", COIF[dir], STEEL, {
    span: [62, 50, 144, 124],
    inner:
      line(RINGS, STEEL.deep, 2.4, 0.8) + line(RINGS, STEEL.light, 1.1, 0.7),
    rim: 2.1,
  });

/** Its rays: where each stands on the band, how it leans, how long it is. */
interface Ray {
  x: number;
  turn: number;
  long: number;
  snapped?: boolean;
}
const RAYS: readonly Ray[] = [
  { x: -30, turn: -46, long: 17 },
  { x: 30, turn: 46, long: 18 },
  { x: -20, turn: -27, long: 23 },
  { x: 20, turn: 27, long: 11, snapped: true },
  { x: -10, turn: -12, long: 19 },
  { x: 10, turn: 12, long: 23 },
  { x: 0, turn: 0, long: 31 },
];
const ray = (k: Kit, name: string, { x, turn, long, snapped }: Ray) => {
  const w = 5.2;
  return group(
    plate(
      k,
      name,
      snapped
        ? `M${-w} 4L${-w * 0.8} ${-long + 3}L-1.4 ${-long + 5}L.6 ${-long - 2}L${w * 0.72} ${-long + 4}L${w} 4Z`
        : `M${-w} 4L${-w * 0.6} ${-long * 0.4}L0 ${-long}L${w * 0.6} ${-long * 0.4}L${w} 4Z`,
      TARNISH,
      {
        span: [-w, -long, w, 4],
        rim: 1.1,
        inner: flat(
          `M0 ${-long}L${w * 0.6} ${-long * 0.4}L${w} 4H0Z`,
          TARNISH.deep,
          0.4,
        ),
      },
    ),
    `translate(${x} ${(x * x) / 150}) rotate(${turn})`,
  );
};
const BAND =
  "M-37 7Q-19 -5.6 0 -5.6Q19 -5.6 37 7L34.4 15.4Q17 4.6 0 4.6Q-17 4.6 -34.4 15.4Z";
const crown = (k: Kit, stage: number, back: boolean) =>
  RAYS.map((one, i) =>
    ray(k, `ray${i}`, {
      ...one,
      long: one.long * (one.snapped ? 1 : 0.86 + stage * 0.16),
    }),
  ).join("") +
  plate(k, "band", BAND, TARNISH, {
    span: [-34, -5, 36, 14],
    rim: 1.4,
    inner: nicks(TARNISH, "M-24 4l3 4M12 -2l2 4"),
  }) +
  rivets(
    TARNISH,
    back
      ? [
          [-18, 0.6],
          [0, -1],
          [18, 0.6],
        ]
      : [
          [-25, 4],
          [-15, 0],
          [15, 0],
          [25, 4],
        ],
    1.7,
  ) +
  (back
    ? ""
    : plate(k, "seat", "M0 -11L9 0L0 12L-9 0Z", TARNISH, {
        span: [-7, -8, 7, 9],
        rim: 1.2,
      }) +
      opening(k, "stone", STEEL, "M0 -6.4L5 0L0 7L-5 0Z", [0, 0, 7]) +
      line(
        "M0 -6Q1 -2 0 1M0 1Q-1.6 2 -2.4 4M0 1Q1.6 2.4 1.6 5",
        STEEL.deep,
        1.3,
      ));
const WORN = {
  down: "translate(101 56) rotate(11)",
  up: "translate(99 56) rotate(-11)",
  left: "translate(97 54) rotate(-12)",
};
const browShade = (side: boolean) =>
  flat(
    side
      ? "M58 82Q76 71 100 75Q113 82 115 98Q108 88 96 84Q74 80 58 92Z"
      : "M56 88Q62 74 100 72Q138 74 144 88V97Q136 82 100 80Q64 82 56 97Z",
    STEEL.deep,
    0.34,
  );
export const headgear = ({ dir, stage }: TailorView): TailoredLayers => {
  const back = dir === "up";
  return {
    head: {
      ...(back && { keep: "" }),
      over: (k) =>
        (back ? "" : browShade(dir === "left")) +
        coif(k, dir) +
        group(crown(k, stage, back), WORN[dir]),
    },
    // Its fluff is under the crown.
    flame: { keep: "" },
  };
};
