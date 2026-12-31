import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import { nicks, plate, rivets, rune } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { blade, DUSK, INK, star, type Blade } from "./steel";

/**
 * A flight helm drawn down to a beak between the eyes, its own crest cut again
 * in blades and swept back by the wind; over one eye the Star Scope, in which
 * it is always a clear night.
 */
const SHELL = {
  down: "M53 91Q51 54 100 49Q149 54 147 91Q143 98 138 91Q131 80 118 78.6L100 90L82 78.6Q69 80 62 91Q57 98 53 91Z",
  left: "M54 86Q57 57 92 49.6Q130 48 142 78Q147 100 140 119Q130 125 117 121Q119 104 111 93Q103 81 90 79.6L66 85Q57 93 54 86Z",
  up: "M53 92Q53 55 100 49Q147 55 147 92Q147 111 138 120Q120 127 100 127Q80 127 62 120Q53 111 53 92Z",
};
/** Two plates like a bird's brows, one over the other. */
const BROWS = {
  down: "M100 60L143 77M100 71L128 73M100 60L57 77M100 71L72 73",
  left: "M80 60Q112 60 140 82M74 72Q104 70 122 92",
  up: "M100 62L142 78M100 78L145 96M100 94L142 112M100 62L58 78M100 78L55 96M100 94L58 112",
};
const CHEEK = "M54 86L61 84Q60 100 66 110L59 120Q49 104 54 86Z";
/**
 * The crest: a fan of blades at each temple, laid back by the wind; how far
 * each is turned, and how long the longest is, at each stage.
 */
interface Fan {
  at: Blade["at"];
  turns: readonly number[];
  long: number;
}
const CREST: Record<"round" | "left", readonly Fan[]> = {
  round: [
    { at: [128, 70], turns: [254, 236, 218], long: 50 },
    { at: [128, 70], turns: [262, 246, 230, 214], long: 58 },
    { at: [128, 70], turns: [268, 252, 236, 220, 204], long: 64 },
  ],
  left: [
    { at: [104, 72], turns: [268, 254, 240], long: 52 },
    { at: [104, 72], turns: [272, 259, 246, 233], long: 60 },
    { at: [104, 72], turns: [276, 263, 250, 237, 224], long: 64 },
  ],
};
/** One fan, the longest blade on top, and the boss it turns on. */
const fan = (k: Kit, name: string, { dir, stage }: TailorView) => {
  const { at, turns, long } =
    CREST[dir === "left" ? "left" : "round"][stage - 1]!;
  return (
    turns
      .map((turn, i) =>
        blade(
          k,
          `${name}${i}`,
          {
            at,
            turn,
            long: long * (0.68 + (0.32 * (i + 1)) / turns.length),
            half: 7,
          },
          i === turns.length - 1,
        ),
      )
      .join("") +
    group(
      plate(k, `${name}h`, "M-8 0A8 8 0 1 1 8 0A8 8 0 1 1 -8 0Z", DUSK, {
        span: [-6, -6, 6, 6],
        rim: 1.4,
      }) + star(0, 0, 4),
      `translate(${at.join(" ")})`,
    )
  );
};

/** The scope, round (0, 0): its ring is the champion's own lens. */
const ring = (r: number) =>
  `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
const scope = (k: Kit, stage: number) =>
  flat(ring(16), DUSK.rune, 0.16) +
  line(ring(17.4), INK, 10.4) +
  line(
    ring(17.4),
    k.linear(
      "ring",
      [-14, -14, 14, 14],
      [
        [0, DUSK.edge],
        [0.35, DUSK.light],
        [0.7, DUSK.base],
        [1, DUSK.light],
      ],
    ),
    6.4,
  ) +
  line(ring(15.4), DUSK.rune, 1.6) +
  // The turret it is set by, and the marks round the ring.
  line(
    "M-17.4 -2.4V2.4M-2.4 17.4H2.4M10.4 14L13.8 10.6M-13.8 -10.6L-10.4 -14",
    INK,
    1.8,
  ) +
  group(
    plate(k, "turret", "M-5.4 -5H5.4L6.4 5.6H-6.4Z", DUSK, {
      span: [-5, -5, 5, 5],
      rim: 1,
    }),
    "translate(13.4 -14.4) rotate(43)",
  ) +
  livingLight(star(14, -15, 4.6 + stage * 0.7), DUSK.rune);
/** What the beak keeps when the lens and the gem go under the steel. */
const BEAK = {
  down: "M88 90H112V140H88Z",
  left: "M28 84H68V112H28Z",
  up: "",
};
export const headgear = (view: TailorView): TailoredLayers => {
  const { dir, stage } = view;
  return {
    earFar: { keep: "" },
    head: {
      ...(dir === "up" && { keep: "" }),
      over: (k) =>
        (dir === "down"
          ? plate(k, "cl", CHEEK, DUSK, { span: [51, 86, 62, 118], rim: 1.2 }) +
            mirrored(
              plate(k, "cr", CHEEK, DUSK, {
                span: [62, 86, 51, 118],
                rim: 1.2,
              }),
            )
          : "") +
        plate(k, "shell", SHELL[dir], DUSK, {
          span: [64, 54, 138, dir === "down" ? 92 : 118],
          rim: 1.6,
          inner:
            line(BROWS[dir], DUSK.deep, 2.8) +
            line(BROWS[dir], DUSK.edge, 0.9, 0.6) +
            nicks(DUSK, "M70 70l5 -2M72 73l3 -1"),
        }) +
        rune(
          DUSK,
          dir === "left"
            ? "M90 53L84 64"
            : dir === "up"
              ? "M100 53V68M100 82V90M100 98V110"
              : "M100 53V76",
          1.2 + stage * 0.2,
        ) +
        rivets(
          DUSK,
          dir === "left"
            ? [
                [132, 74],
                [134, 110],
              ]
            : [],
          1.4,
        ) +
        (dir === "left"
          ? fan(k, "fn", view)
          : fan(k, "fr", view) + mirrored(fan(k, "fl", view))),
    },
    flame: {
      keep: BEAK[dir],
      ...(dir !== "up" && {
        over: (k) =>
          group(scope(k, stage), `translate(${dir === "left" ? 79 : 121} 93)`),
      }),
    },
  };
};
