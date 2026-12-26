// Three quick directions for Glacelle, front view only.
import {
  definitions,
  dot,
  flat,
  line,
  path,
  ribbon,
  smooth,
  stone,
} from "../../../apps/client/src/champion-redesign/kit";
import type {
  Redesign,
  RedesignContext,
} from "../../../apps/client/src/champion-redesign/registry";

const palette = {
  light: "#f4feff",
  mid: "#a5e6ff",
  dark: "#1d4f7a",
  glow: "#ff9a6b",
  accent: "#d9f6ff",
};
type Kit = ReturnType<typeof definitions>;

function head(k: Kit, skull: string, outline = skull) {
  const ice = k.radial(
    "ice",
    [80, 62, 82],
    [
      [0, "#ffffff"],
      [0.45, "#c9f3ff"],
      [1, "#7cc9f2"],
    ],
  );
  return (
    k.form(
      skull,
      ice,
      flat("M112 48L146 70L150 112L124 122L134 84Z", "#5fb4e6", 0.28) +
        flat("M66 66L92 54L84 66L68 78Z", "#ffffff", 0.8) +
        dot(66, 109, 8.5, 4.8, "#ff9fb0", 0.6) +
        dot(134, 109, 8.5, 4.8, "#ff9fb0", 0.6),
      { outline },
    ) + line("M96 108.5Q100 112 104 108.5", "#1d4f7a", 2)
  );
}
const SKULL =
  "M100 53Q141 53 141 90Q141 112 118 119L82 119Q59 112 59 90Q59 53 100 53Z";
const SKULL_LINE =
  "M82 119Q59 112 59 90Q59 53 100 53Q141 53 141 90Q141 112 118 119";
const horns = (k: Kit) => {
  const fill = k.linear(
    "horn",
    [0, 26, 0, 64],
    [
      [0, "#ffffff"],
      [1, "#8fd6f8"],
    ],
  );
  const horn = (s: number) => {
    const x = (v: number) => 100 + s * v;
    return (
      path(
        `M${x(12)} 66Q${x(14)} 44 ${x(30)} 30Q${x(35)} 28 ${x(35)} 33Q${x(32)} 48 ${x(34)} 72Z`,
        fill,
      ) + line(`M${x(31)} 34Q${x(23)} 46 ${x(22)} 58`, "#ffffff", 1.8, 0.9)
    );
  };
  return horn(-1) + horn(1);
};
function wing(
  k: Kit,
  s: number,
  d: (x: (v: number) => number) => string,
  ribs: (x: (v: number) => number) => string,
) {
  const x = (v: number) => 100 + s * v;
  const name = s < 0 ? "wingL" : "wingR";
  const fill = k.linear(
    name,
    [x(20), 0, x(98), 0],
    [
      [0, "#8fd8fb"],
      [0.55, "#cdf4ff"],
      [1, "#ffffff"],
    ],
  );
  return (
    path(d(x), fill, ' fill-opacity=".88"') + line(ribs(x), "#ffffff", 2, 0.85)
  );
}
const heart = (k: Kit, y: number) =>
  dot(
    100,
    y,
    24,
    24,
    k.radial(
      "lamp",
      [100, y, 24],
      [
        [0, "#ffb07f", 0.9],
        [0.5, "#ff9a6b", 0.45],
        [1, "#ff9a6b", 0],
      ],
    ),
  ) +
  flat(
    `M100 ${y - 11}Q110 ${y - 3} 107 ${y + 5}Q104 ${y + 12} 100 ${y + 15}Q96 ${y + 12} 93 ${y + 5}Q90 ${y - 3} 100 ${y - 11}Z`,
    k.linear(
      "core",
      [0, y - 11, 0, y + 15],
      [
        [0, "#fff0c8"],
        [0.5, "#ff9a6b"],
        [1, "#e2553a"],
      ],
    ),
  );

/** A: the swimmer. Head, body and tail are one line of ice that swims. */
export const swimmer: Redesign = {
  palette,
  draw({ prefix, eye }: RedesignContext) {
    const k = definitions(prefix);
    const ice = k.linear(
      "body",
      [0, 106, 0, 190],
      [
        [0, "#b9ecff"],
        [0.45, "#8fd6f8"],
        [1, "#4a9fdc"],
      ],
    );
    const body = ribbon([
      [100, 104, 16],
      [100, 118, 22],
      [100, 134, 27],
      [98, 150, 22],
      [97, 165, 14],
      [104, 177, 9],
      [118, 181, 6.5],
      [130, 176, 4.5],
      [135, 166, 3],
    ]);
    const paddle = (s: number) =>
      wing(
        k,
        s,
        (x) =>
          `M${x(16)} 118Q${x(48)} 92 ${x(88)} 88Q${x(104)} 90 ${x(103)} 104Q${x(100)} 116 ${x(86)} 118Q${x(82)} 132 ${x(64)} 132Q${x(52)} 144 ${x(20)} 136Z`,
        (x) =>
          `M${x(28)} 122Q${x(58)} 104 ${x(92)} 99M${x(30)} 127Q${x(56)} 118 ${x(74)} 122`,
      );
    return {
      layers: {
        body: k.form(
          body,
          ice,
          flat("M100 104L130 128L112 160L104 176L108 140Z", "#3f8fd0", 0.25) +
            flat("M82 118L90 110L88 142L96 164L86 150Z", "#ffffff", 0.6) +
            heart(k, 136),
        ),
        armL: paddle(-1),
        armR: paddle(1),
        tail: path(
          stone(
            [
              [134, 172],
              [128, 160],
              [134, 146],
              [139, 156],
              [150, 152],
              [146, 166],
            ],
            2.5,
          ),
          "#e6fbff",
        ),
        ears: "",
        earFar: horns(k),
        head: head(k, SKULL, SKULL_LINE),
        eyes: eye(79, "#43c6ff", 9.6, 11.6) + eye(121, "#43c6ff", 9.6, 11.6),
      },
      defs: k.take(),
    };
  },
};

/** B: the frost bloom. An upside-down flower of ice petals for a gown. */
export const bloom: Redesign = {
  palette,
  draw({ prefix, eye }: RedesignContext) {
    const k = definitions(prefix);
    const petal = k.linear(
      "petal",
      [0, 120, 0, 186],
      [
        [0, "#9fdcff"],
        [0.7, "#d5f6ff"],
        [1, "#ffffff"],
      ],
    );
    const leaf = (x: number, lean: number, len: number, w: number) =>
      path(
        `M100 124Q${x - w} ${124 + len * 0.55} ${x + lean} ${124 + len}Q${x + w} ${124 + len * 0.5} 100 124Z`,
        petal,
      );
    return {
      layers: {
        body:
          leaf(58, -8, 38, 14) +
          leaf(142, 8, 38, 14) +
          leaf(76, -4, 52, 16) +
          leaf(124, 4, 52, 16) +
          leaf(100, 0, 60, 17) +
          k.form(
            smooth([
              [84, 108],
              [78, 124],
              [84, 142],
              [100, 150],
              [116, 142],
              [122, 124],
              [116, 108],
            ]),
            "#a5e2fb",
            heart(k, 128),
          ),
        armL: wing(
          k,
          -1,
          (x) =>
            `M${x(20)} 116Q${x(52)} 100 ${x(66)} 108Q${x(72)} 122 ${x(52)} 130Q${x(34)} 134 ${x(20)} 126Z`,
          (x) => `M${x(28)} 119Q${x(46)} 112 ${x(60)} 113`,
        ),
        armR: wing(
          k,
          1,
          (x) =>
            `M${x(20)} 116Q${x(52)} 100 ${x(66)} 108Q${x(72)} 122 ${x(52)} 130Q${x(34)} 134 ${x(20)} 126Z`,
          (x) => `M${x(28)} 119Q${x(46)} 112 ${x(60)} 113`,
        ),
        earFar: horns(k),
        head: head(k, SKULL),
        eyes: eye(79, "#43c6ff", 9.6, 11.6) + eye(121, "#43c6ff", 9.6, 11.6),
      },
      defs: k.take(),
    };
  },
};

/** C: the shard. Cut like a gem, all planes, wings of three blades. */
export const shard: Redesign = {
  palette,
  draw({ prefix, eye }: RedesignContext) {
    const k = definitions(prefix);
    const gem = stone(
      [
        [78, 114],
        [122, 114],
        [134, 134],
        [112, 166],
        [100, 188],
        [88, 166],
        [66, 134],
      ],
      3,
    );
    const blade = (s: number) => {
      const x = (v: number) => 100 + s * v;
      return [
        stone(
          [
            [x(24), 124],
            [x(92), 84],
            [x(74), 116],
          ],
          3,
        ),
        stone(
          [
            [x(24), 130],
            [x(88), 116],
            [x(66), 134],
          ],
          3,
        ),
        stone(
          [
            [x(24), 136],
            [x(70), 140],
            [x(48), 150],
          ],
          3,
        ),
      ]
        .map((d, i) => path(d, ["#e9fbff", "#b5ebff", "#86d0f6"][i]))
        .join("");
    };
    return {
      layers: {
        body: k.form(
          gem,
          "#9adcf8",
          flat("M78 112H122L100 134Z", "#e9fbff") +
            flat("M64 134L78 112L100 134L88 168Z", "#c4f0ff") +
            flat("M136 134L122 112L100 134L112 168Z", "#5fb0e2") +
            flat("M88 166L100 134L112 166L100 190Z", "#7cc6ee") +
            heart(k, 138),
        ),
        armL: blade(-1),
        armR: blade(1),
        earFar: [-1, 1]
          .map((s) =>
            path(
              stone(
                [
                  [100 + s * 14, 66],
                  [100 + s * 38, 22],
                  [100 + s * 36, 72],
                ],
                3,
              ),
              "#e2f9ff",
            ),
          )
          .join(""),
        head: head(
          k,
          stone(
            [
              [72, 60],
              [100, 52],
              [128, 60],
              [143, 84],
              [136, 110],
              [112, 122],
              [88, 122],
              [64, 110],
              [57, 84],
            ],
            16,
          ),
        ),
        eyes: eye(79, "#43c6ff", 9.6, 11.6) + eye(121, "#43c6ff", 9.6, 11.6),
      },
      defs: k.take(),
    };
  },
};
