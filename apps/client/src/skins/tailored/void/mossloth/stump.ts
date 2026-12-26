import {
  flat,
  group,
  line,
  mirrored,
  ribbon,
} from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { opening, plate, rivets } from "../../armor/steel";
import { fromBehindToo } from "../../pair";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { crystal, type Crystal } from "../../crystal";
import { BARK, GLOW, grain, mushroom } from "./deadwood";

/**
 * A hollow stump for a helm, broken off high up. Its light is still on inside,
 * and crystals grow in it, its old crest; two of its roots curl at the sides
 * like a ram's horns.
 */
const BROKEN =
  "L55 39L65 47L71 31L83 44L93 29L104 43L115 28L124 44L136 32L138 47L147 41L143 60";
const STUMP: Record<TailorView["dir"], string> = {
  down: `M50 106Q46 78 58 60${BROKEN}Q154 78 150 106L140 100Q138 85 124 80Q100 75.6 76 80Q62 85 60 100Z`,
  left: "M57 89Q55 68 63 57L59 38L70 46L78 30L90 43L101 28L112 43L124 30L131 46L144 38L142 57Q153 74 149 98Q149 111 154 118Q140 125 126 121Q120 108 114 97Q106 86 92 82.6Q74 79 57 89Z",
  up: `M50 104Q46 78 58 60${BROKEN}Q154 78 150 104Q150 112 144 116Q122 123 100 123Q78 123 56 116Q50 112 50 104Z`,
};
/** The far side of the break, and the light that comes up out of it. */
const HOLLOW = {
  round: "M58 56L62 30L74 38L84 22L96 34L108 20L118 35L130 23L140 34L142 56Z",
  left: "M62 54L66 30L78 38L88 22L100 34L112 21L122 35L134 26L142 54Z",
};
const GRAIN = {
  down: "M64 62Q62 72 63 82M78 52Q76 64 77 74M100 48Q99 60 100 71M121 52Q123 64 122 74M136 62Q138 72 137 82",
  left: "M70 52Q67 64 68 78M88 48Q86 62 87 76M106 48Q107 64 109 82M122 50Q126 72 128 96M135 54Q141 78 141 106",
  up: "M64 60Q58 82 62 108M78 50Q74 78 77 114M100 48Q98 66 99 78M100 104V118M121 50Q126 78 123 114M136 60Q142 82 138 108",
};
const CROWNED: Record<"round" | "left", readonly Crystal[]> = {
  round: [
    { x: 84, y: 48, tall: 26, half: 5.6, turn: -22 },
    { x: 117, y: 48, tall: 28, half: 6, turn: 20 },
    { x: 100, y: 48, tall: 35.6, half: 7.6, turn: -2 },
  ],
  left: [
    { x: 90, y: 48, tall: 26, half: 5.6, turn: -20 },
    { x: 118, y: 48, tall: 28, half: 6, turn: 24 },
    { x: 104, y: 48, tall: 35.6, half: 7.6, turn: 3 },
  ],
};
const ROOT: Record<"round" | "left", Spine> = {
  round: [
    [138, 72, 9.4],
    [155, 63, 9.2],
    [169, 72, 8.4],
    [172, 89, 7.2],
    [162, 100, 5.8],
    [152, 95, 4.4],
    [155, 87, 3],
  ],
  left: [
    [107, 86, 3.6],
    [114, 72, 8.4],
    [132, 64, 9.8],
    [148, 76, 9],
    [149, 94, 7.8],
    [137, 104, 6.2],
    [127, 98, 4.6],
    [130, 90, 3.2],
  ],
};
const TWIG = {
  round: "M164 66Q172 58 170 48M170 58Q176 56 180 50",
  left: "M143 69Q152 60 150 49M150 60Q156 58 160 52",
};
const root = (k: Kit, name: string, cut: keyof typeof ROOT) =>
  line(TWIG[cut], "#0a0b08", 6) +
  line(TWIG[cut], BARK.base, 3.2) +
  plate(k, name, ribbon(ROOT[cut]), BARK, {
    span: cut === "left" ? [120, 62, 146, 104] : [142, 62, 170, 102],
    rim: 1.4,
    inner: grain(
      cut === "left"
        ? "M113 78Q120 66 136 69Q147 76 145 90Q143 98 137 101"
        : "M142 70Q157 62 165 74Q168 88 160 96M147 77Q157 72 161 80",
    ),
  });
/** A knot in the back of it, for a window. */
const knot = (k: Kit) =>
  plate(
    k,
    "knot",
    "M-13 0Q-12 -14 0 -14Q12 -14 13 0Q12 14 0 14Q-12 14 -13 0Z",
    BARK,
    {
      span: [-10, -12, 10, 12],
      rim: 1.6,
    },
  ) +
  opening(
    k,
    "window",
    BARK,
    "M-8 0Q-7 -9 0 -9Q7 -9 8 0Q7 9 0 9Q-7 9 -8 0Z",
    [0, 0, 10],
  );
const SHADE = {
  down: "M61 98Q62 86 76 81Q100 76 124 81Q138 86 139 98Q134 88 122 86Q100 82 78 86Q66 88 61 98Z",
  left: "M56 91Q76 79 94 84Q108 88 116 102L113 104Q102 91 88 88Q70 86 56 95Z",
};
export const headgear = ({ dir, stage }: TailorView): TailoredLayers => {
  const cut = dir === "left" ? "left" : "round";
  const hollow = (k: Kit) =>
    plate(k, "hollow", HOLLOW[cut], BARK, {
      span: [62, 24, 140, 54],
      rim: 1.3,
      inner: flat(
        "M50 20H150V60H50Z",
        k.linear(
          "shine",
          [0, 26, 0, 50],
          [
            [0, BARK.rune, 0],
            [1, BARK.rune, 0.95],
          ],
        ),
      ),
    }) +
    fromBehindToo(
      dir,
      CROWNED[cut]
        .map((one, i) =>
          crystal(
            k,
            `cr${i}`,
            { ...one, tall: +(one.tall * (0.86 + stage * 0.08)).toFixed(1) },
            GLOW,
          ),
        )
        .join(""),
    );
  return {
    head: {
      ...(dir === "up" && { keep: "" }),
      over: (k) =>
        hollow(k) +
        // Behind the stump from the front and the back; the near one side on.
        (dir === "left"
          ? ""
          : root(k, "hr", "round") + mirrored(root(k, "hl", "round"))) +
        (dir === "up" ? "" : flat(SHADE[dir], BARK.deep, 0.42)) +
        plate(k, "stump", STUMP[dir], BARK, {
          span: [58, 48, 144, 104],
          rim: 1.8,
          inner: grain(GRAIN[dir]),
        }) +
        (dir === "up" ? group(knot(k), "translate(100 91)") : "") +
        (stage < 2
          ? ""
          : group(
              mushroom(k, "cap"),
              dir === "left"
                ? "translate(74 52) rotate(-24) scale(.7)"
                : dir === "up"
                  ? "translate(131 52) rotate(20) scale(.7)"
                  : "translate(69 53) rotate(-20) scale(.7)",
            )) +
        (dir === "left"
          ? root(k, "hn", "left") +
            rivets(BARK, [
              [122, 113],
              [138, 116],
            ])
          : ""),
    },
    ears: { keep: "" },
    flame: { keep: "" },
  };
};
