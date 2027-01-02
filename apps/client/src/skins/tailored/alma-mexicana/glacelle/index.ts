import {
  dot,
  flat,
  group,
  line,
  mirrored,
  mirroredPath,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import type { Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fading, fold, seam } from "../../folds";
import { sides } from "../../props/tilted-ring";
import { edgeOn, roundShape } from "../../props/edge-on";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { garment, SHIRT } from "../garment";

const INK = "#12413a";
const WHITE = fabric("cotton", "#fffaf4", {
    light: "#ffffff",
    deep: "#9db4c0",
  }),
  MINT = fabric("cotton", "#27b99a", { light: "#a6ffe2", deep: "#0d6460" }),
  PINK = "#ff5d8f";

// -------------------------------------------------------------- The jacket
const jacket = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: WHITE,
    ink: INK,
    backSeam: true,
    sewnOn: (_, on: Drape) => {
      const u = dir === "left" ? -0.5 : 0;
      return (
        line(on.level(154.4), MINT.base, 3) +
        (dir === "up"
          ? ""
          : seam(on.down(u, 112, 160), WHITE, 1.4) +
            [129, 138, 147]
              .map((v) => {
                const { x, y } = on.spot(u + 0.09, v);
                return (
                  dot(x, y, 2.3, 2.3, MINT.deep) +
                  dot(x, y - 0.3, 1.7, 1.7, MINT.base)
                );
              })
              .join(""))
      );
    },
  });
/** Broad lapels of the collar, piped in mint, and a striped bow tie. */
const collar = (k: Kit, dir: RedesignView) => {
  if (dir === "up")
    return (
      path("M75 110Q100 120 125 110L127 119Q100 130 73 119Z", MINT.base) +
      line("M75 116.6Q100 127 125 116.6", "#ffffff", 1.3)
    );
  const x = dir === "left" ? 83 : 100;
  return (
    k.form(
      `M${x} 122L${x - 14} 130Q${x - 21} 121 ${x - 22} 111H${x + 22}Q${x + 21} 121 ${x + 14} 130Z`,
      MINT.base,
      flat(`M${x - 30} 100H${x + 30}V117H${x - 30}Z`, MINT.deep, 0.5) +
        line(
          `M${x - 18} 118L${x - 13.4} 126.6L${x} 119L${x + 13.4} 126.6L${x + 18} 118`,
          "#ffffff",
          1.2,
        ),
    ) +
    path(
      `M${x} 124Q${x - 6} 118 ${x - 10} 119.6Q${x - 11} 125 ${x - 9} 129Q${x - 5} 129.6 ${x} 124Q${x + 5} 129.6 ${x + 9} 129Q${x + 11} 125 ${x + 10} 119.6Q${x + 6} 118 ${x} 124Z`,
      PINK,
      ' stroke-width="1.7"',
    ) +
    dot(x, 124.2, 2.2, 2.6, "#a8255a")
  );
};

// ------------------------------------------------------- Its sleeves' caps
/** A short sleeve round the root of a fin, on the viewer's right. */
const CAP = {
  shape:
    "M112 110Q124 105.6 131 109Q137 114 138.4 126Q138.6 138 130 149.6Q124 147.6 121 138.6Q115 124 112 110Z",
  outline:
    "M112 110Q124 105.6 131 109Q137 114 138.4 126Q138.6 138 130 149.6Q124 147.6 121 138.6",
  hem: [
    [130, 109],
    [136, 117],
    [137, 130],
    [134.6, 141],
    [129.4, 149],
  ] as readonly Pt[],
};
const PAST_CAP = "M127 60L260 60L260 210L127 210Z";
const cap = (k: Kit) =>
  k.form(
    CAP.shape,
    clothFill(k, "cap", WHITE, [118, 108, 140, 148]),
    fold(
      k,
      "capf",
      [
        [114, 124],
        [124, 124],
        [134, 127],
      ],
      5,
      WHITE,
      { depth: 0.6 },
    ) +
      fading(
        k,
        "caproot",
        [
          [114, 108],
          [113, 130],
          [118, 150],
        ],
        -9,
        WHITE.deep,
        0.6,
        true,
      ) +
      line(smooth(CAP.hem, false), MINT.deep, 6.4) +
      line(smooth(CAP.hem, false), MINT.base, 4.6),
    { outline: CAP.outline },
  );
/** How each fin is set in profile (champion-redesign/plush/glacelle.ts). */
const FIN = {
  near: "translate(-15 2)",
  far: "translate(-12 -9) rotate(-12 121 134)",
};

// ------------------------------------------------------------- What it sells
/** A strawberry paleta on its stick, slices of fruit frozen in, one bite out. */
const paleta = () =>
  line("M0 0V25", INK, 5.4) +
  line("M0 0V25", "#e8c08a", 3.2) +
  path(
    "M-10 1V-20Q-10 -31 0 -31Q2 -31 3.6 -30.6Q3 -26 7 -25.6Q7.4 -22 10 -22V1Q0 4 -10 1Z",
    PINK,
  ) +
  flat("M-10 1V-8Q0 -4 10 -8V1Q0 4 -10 1Z", "#ffb13a") +
  dot(-3.4, -15, 3.4, 3.4, "#ffe0a0") +
  dot(-3.4, -15, 2.2, 2.2, "#ff8fae") +
  dot(4, -12, 2.6, 2.6, "#c8f58a") +
  dot(4, -12, 0.9, 0.9, "#2c6b3a") +
  line("M-6.6 -23V-7", "#ffffff", 1.8, 0.85);
/** The ice box on its strap: a hinged lid, a painted paleta, a row of bells. */
const icebox = (k: Kit) =>
  k.form(
    "M-17 -8H17V14Q17 17 14 17H-14Q-17 17 -17 14Z",
    k.linear(
      "box",
      [-17, -8, 17, 17],
      [
        [0, "#d9fff2"],
        [0.4, "#7fe8cb"],
        [1, "#1f927f"],
      ],
    ),
    flat("M-9 -5H9V13H-9Z", "#fffaf0") +
      group(
        line("M0 4V10", "#c08a4a", 2) +
          flat("M-4 5V-1Q-4 -5 0 -5Q4 -5 4 -1V5Z", PINK) +
          line("M-1.8 -1V3", "#ffffff", 1),
        "translate(0 1)",
      ),
  ) +
  path("M-19 -13Q0 -17 19 -13V-7H-19Z", "#fffaf4") +
  line("M-17 -9.4H17", MINT.base, 1.8) +
  [-12, -4, 4, 12]
    .map(
      (x) =>
        dot(x, 18, 3.6, 3.6, INK) +
        dot(x, 17.8, 2.5, 2.5, "#ffcf4d") +
        dot(x - 0.7, 17, 0.8, 0.8, "#ffffff"),
    )
    .join("");
const BOX: Record<RedesignView, { at: string; strap: readonly Pt[] }> = {
  down: {
    at: "translate(117 148) rotate(-4) scale(.92)",
    strap: [
      [76, 118],
      [96, 130],
      [112, 140],
    ],
  },
  left: {
    at: "translate(104 149) rotate(-3) scale(.92)",
    strap: [
      [86, 114],
      [94, 126],
      [102, 138],
    ],
  },
  up: {
    at: "translate(66 150) scale(-.62 .9)",
    strap: [
      [124, 118],
      [100, 132],
      [70, 146],
    ],
  },
};
const box = (k: Kit, dir: RedesignView) => {
  const d = smooth(BOX[dir].strap, false);
  return (
    line(d, INK, 6) +
    line(d, MINT.base, 3.8) +
    line(d, MINT.light, 1, 0.8) +
    slungProp("icebox", group(icebox(k), BOX[dir].at))
  );
};

// ----------------------------------------------------------------- The cap
const BADGE =
  dot(0, 0, 4.6, 4.6, INK) +
  dot(0, 0, 3.4, 3.4, "#fffaf0") +
  flat("M-1.5 1.4V-.6Q-1.5 -2.2 0 -2.2Q1.5 -2.2 1.5 -.6V1.4Z", PINK);
/** A seller's peaked cap, round the skull at the height of its band. */
const peaked = (k: Kit, dir: RedesignView) => {
  const y = 64;
  const [a, b] = sides("glacelle", dir, y).map((x, i) => x + (i ? 1.4 : -1.4)),
    m = (a + b) / 2,
    // Seen from above: the band's near side lower than its ends.
    sag = dir === "left" ? 4 : 5;
  const band = `M${a} ${y}Q${m} ${y + sag * 2} ${b} ${y}`;
  const peak =
    dir === "down"
      ? `M${m - 25} ${y + 3}Q${m} ${y + 9} ${m + 25} ${y + 3}Q${m + 22} ${y + 11} ${m} ${y + 12}Q${m - 22} ${y + 11} ${m - 25} ${y + 3}Z`
      : `M${a + 26} ${y + 4}Q${a + 8} ${y + 2} ${a - 1} ${y - 1}Q${a - 15} ${y + 3} ${a - 17} ${y + 9}Q${a} ${y + 12} ${a + 26} ${y + 4}Z`;
  return `<g data-hat="worn">${
    k.form(
      `M${a} ${y}Q${a - 5} ${y - 9} ${a - 3} ${y - 13}Q${m} ${y - 32} ${b + 3} ${y - 13}Q${b + 5} ${y - 9} ${b} ${y}Q${m} ${y + sag * 2} ${a} ${y}Z`,
      clothFill(k, "cap0", WHITE, [a, y - 22, b, y]),
      line(`M${m} ${y - 24}V${y}`, WHITE.deep, 1.1, 0.7) +
        line(
          `M${a - 3} ${y - 10}Q${m} ${y - 4} ${b + 3} ${y - 10}`,
          WHITE.deep,
          3,
          0.5,
        ) +
        line(band, MINT.deep, 13) +
        line(band, MINT.base, 10.6) +
        line(
          `M${a} ${y - 3.6}Q${m} ${y + sag * 2 - 3.6} ${b} ${y - 3.6}`,
          "#ffffff",
          1.3,
        ),
    ) +
    (dir === "up"
      ? ""
      : path(
          peak,
          k.linear(
            "peak",
            [m, y, m, y + 12],
            [
              [0, "#0f7f72"],
              [1, "#36d0b0"],
            ],
          ),
        ) +
        (dir === "left"
          ? edgeOn(
              { at: [a - 1, y - 3.4], turn: -24 },
              {
                shape: roundShape(3.9),
                wall: WHITE.deep,
                face: BADGE,
                deep: 2.4,
              },
            )
          : group(BADGE, `translate(${m} ${y - 1})`)))
  }</g>`;
};

/** Held in the fin that never casts, its stick through the fold of the tip. */
const PALETA = {
  down: "translate(37 118) rotate(-10)",
  up: "translate(163 118) rotate(10)",
  left: "translate(61 138) rotate(-22)",
} as const;
/** The tip of the fin folded round the stick, its end showing below. */
const foldedTip = (k: Kit) =>
  k.form(
    "M20 6Q8 5 -3 7Q-9 9 -8 13.6Q-6.6 18 0 18Q10 18.6 21 20Q24 12 20 6Z",
    k.linear(
      "fold",
      [-8, 8, 20, 18],
      [
        [0, "#ffb994"],
        [1, "#f58d7c"],
      ],
    ),
    line("M-3 10.6Q6 9.4 18 10.4M-2 14.6Q8 14 18 15.6", "#ffe3cf", 1.3, 0.85),
  );
const held = (dir: RedesignView) => (k: Kit) =>
  heldUp(
    slungProp(
      "paleta",
      group(paleta() + (dir === "up" ? "" : foldedTip(k)), PALETA[dir]),
    ),
  );
const fins = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: { over: (k) => group(cap(k), FIN.near) },
        armL: { over: (k) => group(cap(k), FIN.far) },
      }
    : {
        armR: {
          keep: PAST_CAP,
          ...(dir === "up" && { under: held(dir) }),
          over: cap,
        },
        armL: {
          keep: mirroredPath(PAST_CAP),
          over: (k) => mirrored(cap(k)) + (dir === "down" ? held(dir)(k) : ""),
        },
      };

/**
 * Glacelle "Paletero": the ice-pop seller whose bells are heard before the
 * box is seen.
 */
export const GLACELLE: TailoredCostume = {
  earThrough: false,
  dress: ({ dir }) => ({
    ...fins(dir),
    body: {
      ...(dir === "left" && {
        under: held(dir),
      }),
      over: (k) => jacket(k, dir) + collar(k, dir) + box(k, dir),
    },
    flame: { keep: "", over: (k) => peaked(k, dir) },
  }),
};
