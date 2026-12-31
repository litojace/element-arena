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
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fold, seam } from "../../folds";
import { headPast } from "../../round-head";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { fur } from "../props/fur";
import { frontOf } from "../props/open-vest";

const INK = "#080716";
const BLUE = fabric("cotton", "#2670a8", { light: "#8fd6ff", deep: "#123a66" });
const FUR = { ink: INK, base: "#fffaf0", shade: "#c9bfd0" };
/** The northern lights, from the sky down. */
const AURORA = ["#7a5cff", "#3aa0ff", "#2fe0c0", "#9dff9a"];

/** Curtains of light along the hem, one behind the other. */
const aurora = (on: Drape) =>
  AURORA.map((color, i) => {
    const v = 143.6 + i * 3.4;
    const run = Array.from({ length: 13 }, (_, j): Pt => {
      const { x, y } = on.spot(
        -1 + j / 6,
        v + Math.sin(j * 1.5 + i * 0.7) * 1.5,
      );
      return [x, y];
    });
    return line(smooth(run, false), color, 4.2, 0.95);
  }).join("");
/** A horn toggle in its loop of cord. */
const toggle =
  line("M-8 0H8", "#f3e2b8", 2) +
  line("M-3.4 -1.4L3.4 1.4", INK, 6) +
  line("M-3.4 -1.4L3.4 1.4", "#e8b868", 3.6);
const parka = (k: Kit, dir: RedesignView) => {
  const c = frontOf(dir);
  return garment(k, dir, {
    cut: SHIRT,
    cloth: BLUE,
    ink: INK,
    backSeam: true,
    sewnOn: (_, on) =>
      aurora(on) +
      (dir === "up"
        ? ""
        : seam(on.down(c, 116, 142), BLUE, 1.8) +
          [127, 136].map((v) => sewn(toggle, on.spot(c, v))).join("")) +
      "",
  });
};
/** Fur along the hem, all the way round. */
const hem = (dir: RedesignView) =>
  fur(SHIRT.on[dir === "left" ? "side" : "front"].level(157), 6.4, FUR);

// ---------------------------------------------------------------- The hood
/** Open round the whole face, its edge deep in fur; the ears come out of it. */
const FACE = {
  down: "M59.6 94Q57 74 73 66Q86 60.4 100 60.4Q114 60.4 127 66Q143 74 140.4 94Q140 108 128 116.4Q115 121.6 100 121.6Q85 121.6 72 116.4Q60 108 59.6 94Z",
  left: "M20 62L78 60Q98 64 103 82Q106 98 98 110Q92 118 82 121L78 140H20Z",
} as const;
const EDGE = {
  down: FACE.down,
  left: "M77 58.6Q97 63 102.4 82Q105 98 98 110Q92 117 84 120",
} as const;
const hood = (k: Kit, dir: RedesignView) => {
  const skull = headPast(dir, 2);
  const cloth = clothFill(k, "hood", BLUE, [64, 56, 138, 116]);
  const seams =
    dir === "left"
      ? "M104 56Q128 72 126 104Q124 114 118 121"
      : "M100 52Q101 90 100 124";
  if (dir === "up")
    return k.form(
      skull,
      cloth,
      line(seams, BLUE.deep, 1.7) +
        line("M66 74Q100 92 134 74", BLUE.deep, 1.4, 0.7) +
        // The snow star on the back of it.
        group(
          line(
            [0, 60, 120]
              .map((a) => {
                const c = Math.cos((a * Math.PI) / 180) * 11,
                  s = Math.sin((a * Math.PI) / 180) * 11;
                return `M${-c} ${-s}L${c} ${s}`;
              })
              .join(""),
            "#e8fbff",
            2.4,
          ),
          "translate(100 98)",
        ),
    );
  const face = FACE[dir];
  return (
    k.cut(
      `<path d="M0 0H200V200H0Z${face}" fill="${cloth}" fill-rule="evenodd"/>` +
        (dir === "left" ? line(seams, BLUE.deep, 1.7) : ""),
      skull,
    ) +
    // Its outline, where the cloth is.
    (dir === "left"
      ? k.cut(line(skull, INK, 2.1), "M74 40H200V200H84L98 110L104 82L96 62Z")
      : line(skull, INK, 2.1)) +
    fur(EDGE[dir], 8, FUR)
  );
};

// ----------------------------------------------------------- Fins and cocoa
/** A short sleeve round the root of a fin, on the viewer's right. */
const CAP = {
  shape:
    "M112 110Q124 105.6 131 109Q137 114 138.4 126Q138.6 138 130 149.6Q124 147.6 121 138.6Q115 124 112 110Z",
  outline:
    "M112 110Q124 105.6 131 109Q137 114 138.4 126Q138.6 138 130 149.6Q124 147.6 121 138.6",
  hem: "M131.4 109.6Q137 114 138 126Q138 138 130.4 148.4",
};
const PAST_CAP = "M127 60L260 60L260 210L127 210Z";
const cap = (k: Kit) =>
  k.form(
    CAP.shape,
    clothFill(k, "cap", BLUE, [118, 108, 140, 148]),
    fold(
      k,
      "capf",
      [
        [114, 124],
        [124, 124],
        [134, 127],
      ],
      5,
      BLUE,
      { depth: 0.6 },
    ),
    { outline: CAP.outline },
  ) + fur(CAP.hem, 5.6, FUR);
/** How each fin is set in profile (champion-redesign/plush/glacelle.ts). */
const FIN = {
  near: "translate(-15 2)",
  far: "translate(-12 -9) rotate(-12 121 134)",
};
/** Hot cocoa in an enamel mug, three marshmallows afloat. */
const mug = (k: Kit) =>
  line("M9 -14Q18.6 -14 18 -6.4Q17.4 0 8 0", INK, 6.4) +
  line("M9 -14Q18.6 -14 18 -6.4Q17.4 0 8 0", "#e2404e", 3.6) +
  k.form(
    "M-11 -20H11L9.6 3Q0 7 -9.6 3Z",
    k.linear(
      "mug",
      [-11, 0, 11, 0],
      [
        [0, "#ff9a8c"],
        [0.4, "#e2404e"],
        [1, "#8f1a30"],
      ],
    ),
    line("M-10.6 -9.6Q0 -5.6 10.6 -9.6", "#ffffff", 3) +
      flat(
        "M0 -6L1.4 -3L4.6 -2.8L2.2 -.8L3 2.4L0 .6L-3 2.4L-2.2 -.8L-4.6 -2.8L-1.4 -3Z",
        "#ffffff",
      ),
  ) +
  dot(0, -20, 12.4, 5, INK) +
  dot(0, -20.2, 11, 3.7, "#ffffff") +
  dot(0, -20, 9.2, 2.7, "#7a4326") +
  [
    [-4.6, -22],
    [3.6, -21.4],
    [-0.4, -24.6],
  ]
    .map(([x, y]) =>
      group(
        path(
          "M-3.4 -2.6H3.4V2.2Q0 3.6 -3.4 2.2Z",
          "#fff8ee",
          ' stroke-width="1.6"',
        ) + line("M-2 -1.2H1.4", "#e8d2cc", 1),
        `translate(${x} ${y})`,
      ),
    )
    .join("");
const MUG = {
  down: "translate(38 141) rotate(-4)",
  up: "translate(162 141) rotate(4) scale(-1 1)",
  left: "translate(57 150) rotate(-4)",
} as const;
/** The tip of the fin folded round the mug. */
const foldedTip = (k: Kit) =>
  k.form(
    "M20 -9Q8 -11 -3 -8.6Q-8.6 -7 -8 -2.6Q-6.6 2 0 2.4Q10 3.4 21 5Q25 -2 20 -9Z",
    k.linear(
      "fold",
      [-8, -8, 20, 3],
      [
        [0, "#ffd9b0"],
        [1, "#ff9f78"],
      ],
    ),
    line("M-3 -5Q6 -6.4 18 -5M-2 -1.4Q8 -2 18 0", "#fff0dc", 1.3, 0.85),
  );
const held = (dir: RedesignView) => (k: Kit) =>
  heldUp(
    slungProp(
      "cocoa",
      group(mug(k) + (dir === "up" ? "" : foldedTip(k)), MUG[dir]),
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
 * Glacelle "Aurora Alaska": out to watch the northern lights in a furred
 * parka that wears them along its hem, a mug of cocoa in its fin.
 */
export const GLACELLE: TailoredCostume = {
  headdress: true,
  dress: ({ dir }) => ({
    ...fins(dir),
    body: {
      ...(dir === "left" && { under: held(dir) }),
      over: (k) => parka(k, dir) + hem(dir),
    },
    head: { over: (k) => hood(k, dir) },
    flame: { keep: "" },
  }),
};
