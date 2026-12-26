import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { nicks, plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { eclipsedSun, flameBlade, UMBRA } from "./eclipse";

/**
 * A round helm, open over a sleepy face, with a cup of steel for each ear.
 * Where the yuzu was, the sun stands in eclipse, set in the crown.
 */
const SHELL = {
  down: "M100 44Q132 43 145 64Q153 80 157 108Q153 121 144 118Q142 104 140 93Q137 82 126 79Q112 75 100 84Q88 75 74 79Q63 82 60 93Q58 104 56 118Q47 121 43 108Q47 80 55 64Q68 43 100 44Z",
  left: "M69 74Q68 60 83 51Q99 43 116 48Q137 55 139 80Q142 101 139 119Q130 126 119 121Q115 104 107 93Q100 82 88 80Q77 79 69 74Z",
  up: "M100 44Q132 43 145 64Q155 84 156 110Q150 122 141 119Q121 129 100 129Q79 129 59 119Q50 122 44 110Q45 84 55 64Q68 43 100 44Z",
};
const RIDGE = {
  down: "M58 84Q66 68 84 66Q94 66 100 72Q106 66 116 66Q134 68 142 84",
  left: "M76 68Q92 62 107 73Q121 84 129 112",
  up: "M52 92Q100 108 148 92M50 108Q100 122 150 108",
};
const EAR = "M-11 11Q-13 -4 -6 -10Q1 -14 8 -9Q13 -3 11 11Z";
const earCup = (k: Kit, name: string, at: string) =>
  group(
    plate(k, name, EAR, UMBRA, {
      span: [-9, -10, 9, 9],
      rim: 1.6,
      inner: line("M-4.6 11Q-6 0 0 -3Q6 0 5 11Z", UMBRA.deep, 5),
    }),
    at,
  );
/** Where the sun stands on the crown. */
const RISEN = { down: [100, 39], left: [100, 41], up: [100, 39] } as const;
const crown = (k: Kit, { dir, stage }: TailorView) => {
  const [x, y] = RISEN[dir];
  return (
    // From Stage II, blades of the corona behind the light.
    (stage < 2
      ? ""
      : [-64, -34, 34, 64]
          .map((turn, i) =>
            flameBlade(k, `cb${i}`, {
              at: [x, y + 4],
              turn,
              long: Math.abs(turn) > 50 ? 34 : 33,
              half: 4.6,
            }),
          )
          .join("")) +
    group(
      eclipsedSun(k, "crown", 15, { flames: 14, long: 25, short: 21 }),
      `translate(${x} ${y})`,
    )
  );
};
/** The band the sun is set in: a steel crescent under it. */
const SETTING =
  "M-21 -1Q-14 15 0 15Q14 15 21 -1Q22 13 13 21Q6 26 0 26Q-6 26 -13 21Q-22 13 -21 -1Z";
export const headgear = (view: TailorView): TailoredLayers => {
  const { dir, stage } = view,
    [x, y] = RISEN[dir];
  return {
    earFar: { keep: "" },
    ears: { keep: "" },
    head: {
      ...(dir === "up" && { keep: "" }),
      over: (k) =>
        (dir === "left"
          ? earCup(k, "ef", "translate(98 50) rotate(-6) scale(.9)")
          : earCup(k, "er", "translate(136 55) rotate(24)") +
            mirrored(earCup(k, "el", "translate(136 55) rotate(24)"))) +
        crown(k, view) +
        plate(k, "shell", SHELL[dir], UMBRA, {
          span: [58, 48, 146, dir === "down" ? 92 : 120],
          rim: 1.8,
          inner:
            line(RIDGE[dir], UMBRA.deep, 3) +
            line(RIDGE[dir], UMBRA.edge, 1, 0.6) +
            nicks(UMBRA, "M62 70l5 -3M65 74l3 -2"),
        }) +
        (dir === "left"
          ? earCup(k, "en", "translate(121 57) rotate(14)")
          : "") +
        group(
          plate(k, "setting", SETTING, UMBRA, {
            span: [-19, 0, 19, 24],
            rim: 1.3,
            inner: rune(UMBRA, "M-15 11Q-8 20.4 0 20.4Q8 20.4 15 11", 1.2),
          }),
          `translate(${x} ${y})${dir === "left" ? " rotate(-4) scale(.92 1)" : ""}`,
        ) +
        (dir === "down"
          ? rune(
              UMBRA,
              "M49 92Q48 101 49 110M151 92Q152 101 151 110",
              1 + stage * 0.2,
            )
          : dir === "left"
            ? rune(UMBRA, "M132 90Q134 101 132 113", 1 + stage * 0.2)
            : // A low arc between the seams: upright, it would cross them.
              rune(UMBRA, "M70 100Q100 111 130 100", 1 + stage * 0.2)) +
        rivets(
          UMBRA,
          dir === "left"
            ? [
                [84, 60],
                [122, 114],
              ]
            : [
                [66, 62],
                [134, 62],
              ],
          1.5,
        ),
    },
  };
};
