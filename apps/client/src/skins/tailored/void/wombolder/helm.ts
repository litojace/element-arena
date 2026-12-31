import {
  dot,
  flat,
  group,
  line,
  mirrored,
  ribbon,
} from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { nicks, plate, rivets } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { BRASS, INK, IRON, mouth } from "./iron";

/**
 * A boiler end for a helm: a riveted cap, a brass band round the brow, a
 * funnel that flares at the top, and two exhaust pipes that bend up at the
 * sides like a bull's horns, the fire showing in their mouths.
 */
const CAP = {
  front:
    "M55 99Q51 76 64 62Q79 48.6 100 48.6Q121 48.6 136 62Q149 76 145 99L144 107L134.6 102.6Q138 88 131 81Q117 75 100 75Q83 75 69 81Q62 88 65.4 102.6L56 107Z",
  side: "M59 84Q62 64 75 56Q87 48.6 101 48.6Q125 49 136 65.6Q144 78 142.6 94Q142.6 106 147 113Q137 121.4 123 120.4L112 117Q117 106 112 96Q106 86 97 81Q79 75 59 84Z",
  up: "M54.6 95Q52 74 65 61.6Q79 48.6 100 48.6Q121 48.6 135 61.6Q148 74 145.4 95Q145.4 106 140 111Q120 119 100 119Q80 119 60 111Q54.6 106 54.6 95Z",
};
const BAND = {
  front:
    "M54 84Q54 73 59 67.6Q78 57.6 100 57.6Q122 57.6 141 67.6Q146 73 146 84Q124 70.4 100 70.4Q76 70.4 54 84Z",
  side: "M57.6 85.6Q57 76 61 70Q80 62 100 66Q122 71.6 143 84L142.6 96Q122 82 98 77.6Q76 74.6 57.6 85.6Z",
  up: "M54 82Q76 92 100 92Q124 92 146 82L145.6 94Q124 104 100 104Q76 104 54.4 94Z",
};
const NECK = [
  "M56 111Q100 130 144 111L148 119Q100 139 52 119Z",
  "M57 104.6Q100 123 143 104.6L145.6 113Q100 132 54.4 113Z",
];
/** The funnel, standing on (0, 0), `tall` high. */
const funnel = (k: Kit, tall: number) =>
  plate(
    k,
    "stack",
    `M-13 3L-9.6 ${-tall * 0.42}Q-19 ${-tall * 0.62} -18.6 ${-tall}H18.6Q19 ${-tall * 0.62} 9.6 ${-tall * 0.42}L13 3Q0 7 -13 3Z`,
    IRON,
    { span: [-15, -20, 15, -18], rim: 1.5 },
  ) +
  plate(
    k,
    "collar",
    `M-10.6 ${-tall * 0.46}Q0 ${-tall * 0.4} 10.6 ${-tall * 0.46}L10.6 ${-tall * 0.3}Q0 ${-tall * 0.24} -10.6 ${-tall * 0.3}Z`,
    BRASS,
    { span: [-10, -14, 10, -13], rim: 1 },
  ) +
  group(mouth(k, "soot", 18, 5), `translate(0 ${-tall})`);
const TALL = [29, 33, 36.5] as const;

/** An exhaust pipe, from the temple out and up. */
const PIPE: Record<"round" | "left", Spine> = {
  round: [
    [142, 87, 7.6],
    [152, 88, 7.8],
    [161, 80, 7.8],
    [164.6, 65, 7.8],
    [165, 47, 9],
  ],
  left: [
    [112, 87, 7.6],
    [126, 88, 7.8],
    [138, 79, 7.8],
    [142.6, 64, 7.8],
    [144, 46, 9],
  ],
};
const JOINT = {
  round: "translate(163.6 70) rotate(-5)",
  left: "translate(141.4 69) rotate(-6)",
};
const pipe = (k: Kit, name: string, cut: keyof typeof PIPE) => {
  const spine = PIPE[cut],
    [x, y] = spine[0]!,
    [ex, ey] = spine[spine.length - 1]!;
  return (
    plate(k, name, ribbon(spine), IRON, {
      span: [ex - 9, 60, ex + 9, 64],
      rim: 1.5,
    }) +
    group(
      plate(
        k,
        `${name}j`,
        "M-10 -4.6Q0 -1.6 10 -4.6V4.6Q0 7.6 -10 4.6Z",
        BRASS,
        {
          span: [-9, -3, 9, 3],
          rim: 1,
        },
      ),
      JOINT[cut],
    ) +
    group(
      plate(
        k,
        `${name}f`,
        "M0 -10.4A10.4 10.4 0 1 1 0 10.4A10.4 10.4 0 1 1 0 -10.4Z",
        IRON,
        {
          span: [-8, -8, 8, 8],
          rim: 1.3,
        },
      ) +
        rivets(
          IRON,
          [
            [-5, -5],
            [5, -5],
            [5, 5],
            [-5, 5],
          ],
          1.3,
        ),
      `translate(${x} ${y})${cut === "round" ? " scale(.56 1)" : ""}`,
    ) +
    group(mouth(k, `${name}m`, 9.4, 3.8), `translate(${ex} ${ey - 1})`)
  );
};
const STUDS = {
  front: [
    [62, 74.4],
    [80, 65.4],
    [100, 63.6],
    [120, 65.4],
    [138, 74.4],
  ],
  side: [
    [66, 74.6],
    [84, 70.6],
    [103, 73.4],
    [134, 86.6],
  ],
  up: [
    [66, 92.4],
    [83, 96.8],
    [117, 96.8],
    [134, 92.4],
  ],
} as const;
const cap = (dir: TailorView["dir"]) => (k: Kit) => {
  const cut = dir === "left" ? "side" : dir === "up" ? "up" : "front";
  return (
    (dir === "up"
      ? NECK.map((d, i) =>
          plate(k, `neck${i}`, d, IRON, {
            span: [60, 106, 134, 128],
            rim: 1.3,
          }),
        ).join("")
      : "") +
    plate(k, "cap", CAP[cut], IRON, {
      span: [66, 54, 136, 108],
      inner:
        dir === "left"
          ? line("M104 49Q113 62 116 74", IRON.deep, 2.4)
          : line("M78 52Q72 60 70 68M122 52Q128 60 130 68", IRON.deep, 2.4) +
            nicks(IRON, "M112 56l5 2M114 53l3 1"),
    }) +
    plate(k, "band", BAND[cut], BRASS, {
      span: [58, 64, 144, 90],
      rim: 1.4,
    }) +
    rivets(IRON, STUDS[cut], 1.7) +
    (dir === "left"
      ? rivets(IRON, [
          [122, 113],
          [136, 110],
        ])
      : "")
  );
};
const shade = (dir: "down" | "left") =>
  flat(
    dir === "left"
      ? "M58 86Q80 74 100 80Q108 84 112 94L109 100Q98 86 84 84Q70 83 58 90Z"
      : "M63 92Q64 80 76 78Q100 73 124 78Q136 80 137 92Q126 82 100 82Q74 82 63 92Z",
    IRON.deep,
    0.34,
  );
/** Where the funnel stands on the cap, and which way it leans. */
const STANDS = {
  down: "translate(100 52)",
  left: "translate(101 52) rotate(3)",
  up: "translate(100 52)",
};
/** From Stage II on, two bolts of its horns' brass on the funnel's foot. */
const foot = (k: Kit) =>
  plate(k, "foot", "M-19 4Q0 12 19 4L17 -4Q0 2 -17 -4Z", BRASS, {
    span: [-17, -2, 17, 6],
    rim: 1.1,
  }) +
  dot(-11, 2, 1.6, 1.6, INK) +
  dot(11, 2, 1.6, 1.6, INK);
export const headgear = (view: TailorView): TailoredLayers => {
  const { dir, stage } = view;
  const stack = (k: Kit) => group(funnel(k, TALL[stage - 1]!), STANDS[dir]),
    base = (k: Kit) => group(foot(k), STANDS[dir]);
  return {
    head: {
      ...(dir === "up" && { keep: "" }),
      under: stack,
      over: (k) =>
        (dir === "up" ? stack(k) : shade(dir)) +
        cap(dir)(k) +
        base(k) +
        (dir === "left"
          ? pipe(k, "pn", "left")
          : pipe(k, "pr", "round") + mirrored(pipe(k, "pl", "round"))),
    },
    flame: { keep: "" },
  };
};
