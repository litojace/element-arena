import {
  dot,
  flat,
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import { nicks, plate, rivets } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { barnacles } from "./growth";
import { INK, IRON } from "./iron";

/**
 * A diver's helm, gone too deep: a bolted dome with a brass-round porthole
 * open on the whole face, and an anglerfish's lure on its brow, which is the
 * last light anybody down there sees. A crest of spines stands on it from
 * Stage II.
 */
const DOME = {
  down: "M100 44Q136 45 147 78Q154 105 141 122Q122 134 100 134Q78 134 59 122Q46 105 53 78Q64 45 100 44Z",
  left: "M54 73Q62 48 97 44Q130 44 144 70Q153 92 150 112Q149 121 151 126Q132 134 106 131H85L85 128.6Q101 128 105.6 116Q111 101 103.4 86Q95 71 76 69.6Q64 70 58 79Z",
  up: "M100 44Q136 45 147 78Q152 100 149 116Q149 122 151 126Q128 137 100 137Q72 137 49 126Q51 122 51 116Q48 100 53 78Q64 45 100 44Z",
};
/** The porthole: its ring, outer edge then inner. */
const RING = {
  down: "M100 62Q132 62 142.4 82Q149 103 138 119Q121 131.6 100 131.6Q79 131.6 62 119Q51 103 57.6 82Q68 62 100 62ZM100 71Q74 71 65.4 86Q56 102 65.8 115.4Q80 126 100 126Q120 126 134.2 115.4Q144 102 134.6 86Q126 71 100 71Z",
  left: "M80 59Q102 62 112.6 82Q120 103 111 122Q103 131.6 87 131L85 128.6Q101 128 105.6 116Q111 101 103.4 86Q95 71 76 69.6Q64 70 58 79L54 73Q61 59 80 59Z",
};
const BOLTS: Record<"down" | "left", readonly Pt[]> = {
  down: [
    [79, 69.4],
    [61.6, 84],
    [57.8, 103],
    [63, 120.4],
    [121, 69.4],
    [138.4, 84],
    [142.2, 103],
    [137, 120.4],
  ],
  left: [
    [66, 66],
    [88, 66.4],
    [105.4, 80],
    [111.4, 99],
    [106, 118.4],
  ],
};
/** A spine of the crest standing on (0, 0). */
const spine = (k: Kit, name: string, at: string) =>
  group(
    plate(k, name, "M-5 3Q-4 -10 2 -24Q5 -10 6 3Z", IRON, {
      span: [-5, -14, 6, 0],
      rim: 1.1,
    }),
    at,
  );
/** Where the crest stands, tallest first. */
const CREST = {
  round: [
    "translate(100 47)",
    "translate(119 50) rotate(20) scale(.84)",
    "translate(135 60) rotate(42) scale(.72)",
  ],
  left: [
    "translate(106 46) rotate(14)",
    "translate(124 51) rotate(34) scale(.9)",
    "translate(139 64) rotate(56) scale(.78)",
  ],
};
const crest = (k: Kit, { dir, stage }: TailorView) => {
  if (stage < 2) return "";
  if (dir === "left")
    return CREST.left.map((at, i) => spine(k, `c${i}`, at)).join("");
  return CREST.round
    .slice(0, stage)
    .map(
      (at, i) =>
        spine(k, `c${i}`, at) + (i ? mirrored(spine(k, `d${i}`, at)) : ""),
    )
    .join("");
};
/** The lure: a rod out of the brow, bent by the lamp at its end. */
const LURE = {
  down: { rod: "M103 48Q112 30 128 28Q139 28 139 36", lamp: [139, 44] },
  left: { rod: "M90 47Q86 30 70 28Q55 27 52 38", lamp: [51.6, 46] },
  up: { rod: "M97 48Q88 30 72 28Q61 28 61 36", lamp: [61, 44] },
} as const;
const lure = (k: Kit, { dir, stage }: TailorView) => {
  const { rod, lamp } = LURE[dir],
    size = 0.92 + stage * 0.06;
  return (
    line(rod, INK, 7) +
    line(rod, IRON.base, 4) +
    line(rod, IRON.light, 1.2, 0.8) +
    group(
      livingLight(
        dot(0, 0, 11, 11, IRON.rune, 0.28) +
          dot(
            0,
            0,
            7.4,
            7.8,
            k.radial(
              "lamp",
              [-1.6, -2, 9],
              [
                [0, "#ffffff"],
                [0.4, IRON.hot],
                [1, IRON.rune],
              ],
            ),
          ),
        IRON.rune,
      ) +
        line("M-7.4 0A7.4 7.8 0 1 1 7.4 0A7.4 7.8 0 1 1 -7.4 0Z", INK, 1.8) +
        // Its little beard, as an anglerfish's has.
        line(
          "M-3 7.6Q-5 11 -3.6 14M0 8.4V15M3 7.6Q5 11 3.6 14",
          IRON.rune,
          1.6,
        ) +
        plate(k, "cap", "M-5.4 -6Q0 -12 5.4 -6L4 -4.4Q0 -6.6 -4 -4.4Z", IRON, {
          span: [-5, -9, 5, -5],
          rim: 0,
        }),
      `translate(${lamp.join(" ")}) scale(${size.toFixed(2)})`,
    )
  );
};
const grid = (d: string) =>
  line(d, IRON.deep, 3) +
  group(line(d, IRON.light, 1, 0.65), "translate(1.2 0)");
const helm = (view: TailorView) => (k: Kit) => {
  const { dir } = view;
  if (dir === "up")
    return (
      crest(k, view) +
      plate(k, "dome", DOME.up, IRON, {
        span: [62, 50, 140, 122],
        inner:
          grid("M100 44V136") +
          nicks(IRON, "M70 78l4 -4M74 81l3 -3M128 66l5 2"),
      }) +
      // The rear window, barred, the deep behind it.
      group(
        dot(0, 0, 21, 19, INK) +
          dot(0, 0, 14.6, 13, IRON.rune, 0.75) +
          dot(-3, -3, 7, 5.4, IRON.hot, 0.55) +
          // Three ribs, never a cross.
          line("M-8 -12V12M0 -14V14M8 -12V12", INK, 3.4) +
          line(
            "M-17.8 0A17.8 16 0 1 1 17.8 0A17.8 16 0 1 1 -17.8 0Z",
            IRON.base,
            5,
          ) +
          line("M-19 -3A19 17 0 0 1 3 -17", IRON.edge, 1.6, 0.8) +
          rivets(
            IRON,
            [
              [-17.8, 0],
              [17.8, 0],
              [0, -16],
              [0, 16],
            ],
            1.7,
          ),
        "translate(100 88)",
      ) +
      plate(
        k,
        "nape",
        "M50.4 112Q100 134 149.6 112L152 125Q128 138 100 138Q72 138 48 125Z",
        IRON,
        { span: [56, 114, 140, 134], rim: 1.3 },
      ) +
      rivets(
        IRON,
        [
          [64, 125],
          [88, 130.6],
          [112, 130.6],
          [136, 125],
        ],
        1.7,
      ) +
      barnacles(k, "bn", [
        [133, 104, 1],
        [141, 98, 0.7],
      ]) +
      lure(k, view)
    );
  const side = dir === "left";
  return (
    crest(k, view) +
    `<g fill-rule="evenodd" clip-rule="evenodd">${plate(
      k,
      "dome",
      side ? DOME.left : `${DOME.down}${OPEN.down}`,
      IRON,
      {
        span: side ? [66, 48, 146, 120] : [62, 48, 140, 122],
        inner:
          grid(side ? "M118 48Q138 76 134 131" : "M100 40V66") +
          nicks(
            IRON,
            side ? "M126 84l5 -3M128 88l3 -2" : "M122 53l5 3M126 51l3 2",
          ),
      },
    )}</g>` +
    `<g fill-rule="evenodd">${plate(k, "ring", RING[dir], IRON, {
      span: side ? [58, 62, 114, 128] : [58, 64, 142, 128],
      rim: 0,
    })}</g>` +
    line(OPEN[dir], IRON.rune, 1.5, 0.9) +
    rivets(IRON, BOLTS[dir], 2) +
    (side
      ? group(
          dot(0, 0, 9.6, 10.6, INK) +
            dot(0, 0, 6, 7, IRON.rune, 0.7) +
            dot(-1.4, -2, 3, 3, IRON.hot, 0.6) +
            line(
              "M-7.6 0A7.6 8.6 0 1 1 7.6 0A7.6 8.6 0 1 1 -7.6 0Z",
              IRON.base,
              3,
            ) +
            line("M0 -7V7", INK, 2.4),
          "translate(131 80)",
        )
      : "") +
    barnacles(
      k,
      "bn",
      side
        ? [
            [140, 116, 1],
            [131, 121, 0.74],
          ]
        : [
            [139, 70, 0.96],
            [131, 63, 0.7],
          ],
    ) +
    lure(k, view)
  );
};
/** The opening, a little inside the ring's outer edge. */
const OPEN = {
  down: "M100 71Q74 71 65.4 86Q56 102 65.8 115.4Q80 126 100 126Q120 126 134.2 115.4Q144 102 134.6 86Q126 71 100 71Z",
  left: "M60.6 76Q66 70 76 69.6Q95 71 103.4 86Q111 101 105.6 116Q101 128 87 128.6",
};
/** The ring's shadow on the brow. */
const shade = (side: boolean) =>
  flat(
    side
      ? "M56 82Q64 68 78 69.6Q97 72 104 88Q107 95 107 105L103 104Q102.4 96 98 89Q90 78 76 77Q65 77 58 86Z"
      : "M66 112Q58 96 68 83Q78 70 100 70Q122 70 132 83Q142 96 134 112Q136 97 126 87Q116 78 100 78Q84 78 74 87Q64 97 66 112Z",
    IRON.deep,
    0.32,
  );
export const headgear = (view: TailorView): TailoredLayers => ({
  head: {
    ...(view.dir === "up" && { keep: "" }),
    over: (k) =>
      (view.dir === "up" ? "" : shade(view.dir === "left")) + helm(view)(k),
  },
  flame: { keep: "" },
});
