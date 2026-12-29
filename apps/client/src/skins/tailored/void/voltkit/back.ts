import {
  flat,
  group,
  line,
  mirrored,
  ribbon,
  type Pt,
} from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import {
  VOLTKIT_TAIL,
  VOLTKIT_TAIL_BEHIND,
} from "../../../../champion-redesign/plush/voltkit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { tailLames, type Lame } from "../../armor/limbs";
import { plate } from "../../armor/steel";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { CAPE, STORM } from "./steel";

/** Stage II: the cape spread wide by the storm, torn into bolts at the hem. */
const SPREAD = {
  down: "M74 112Q100 124 126 112Q158 112 188 131L174 134L184 150L166 146L170 163L151 156L146 171L130 162L118 170L108 163L100 168L92 163L82 170L70 162L54 171L49 156L30 163L34 146L16 150L26 134L12 131Q42 112 74 112Z",
  up: "M72 112Q100 126 128 112Q159 112 188 131L174 134L184 150L166 146L170 163L151 156L146 172L130 162L118 172L108 162L100 173L92 162L82 172L70 162L54 172L49 156L30 163L34 146L16 150L26 134L12 131Q41 112 72 112Z",
  left: "M98 112Q122 108 134 114Q162 120 188 130L174 136L186 148L167 148L172 162L153 157L149 170L134 162L122 171L108 166Q98 142 98 112Z",
};
/** Stage III: it hangs between the wings. */
const CAPE_CUT = {
  down: "M74 118Q100 126 126 118Q140 134 150 154L143 152L146 166L136 158L132 169L122 160L112 167L100 161L88 167L78 160L68 169L64 158L54 166L57 152L50 154Q60 134 74 118Z",
  up: "M72 116Q100 128 128 116Q138 134 146 154L139 152L142 167L132 159L128 171L118 161L109 172L100 162L91 172L82 161L72 171L68 159L58 167L61 152L54 154Q62 134 72 116Z",
  left: "M98 114Q118 112 126 121Q142 136 159 150L150 150.6L159 163L146 160L147 170L135 163L127 171L118 164L108 170Q98 144 98 114Z",
};
/** Where its folds run, from the shoulders to the hem. */
const FOLDS: Record<"side" | "spread" | "round", readonly (readonly Pt[])[]> = {
  side: [
    [
      [112, 120],
      [122, 144],
      [130, 170],
    ],
    [
      [120, 120],
      [142, 138],
      [166, 156],
    ],
  ],
  spread: [
    [
      [78, 118],
      [52, 132],
      [26, 142],
    ],
    [
      [86, 122],
      [72, 144],
      [60, 166],
    ],
    [
      [114, 122],
      [128, 144],
      [140, 166],
    ],
    [
      [122, 118],
      [148, 132],
      [174, 142],
    ],
  ],
  round: [
    [
      [84, 122],
      [78, 146],
      [74, 170],
    ],
    [
      [100, 126],
      [100, 148],
      [100, 168],
    ],
    [
      [116, 122],
      [122, 146],
      [126, 170],
    ],
  ],
};
export const cape =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    if (stage < 2) return "";
    const wide = stage === 2,
      folds = FOLDS[dir === "left" ? "side" : wide ? "spread" : "round"];
    return (
      k.form(
        (wide ? SPREAD : CAPE_CUT)[dir],
        clothFill(k, "cape", CAPE, [62, 130, 140, 160]),
        folds
          .map((run, i) => fold(k, `cf${i}`, run, 8, CAPE, { depth: 0.8 }))
          .join(""),
      ) +
      (dir === "up"
        ? flat(
            "M104.6 128L89 149.6H97L93.4 163L110 142.6H101.4L108 128Z",
            STORM.rune,
            0.95,
          )
        : "")
    );
  };

/** Stage III: wings of the storm, held high, their skin torn lightning. */
const BONES: readonly Spine[] = [
  [
    [126, 130, 4.4],
    [150, 112, 4],
    [172, 88, 3.4],
    [184, 60, 1.6],
  ],
  [
    [182, 64, 3],
    [204, 82, 2.6],
    [214, 112, 0.8],
  ],
  [
    [181, 66, 2.8],
    [193, 104, 2.4],
    [198, 142, 0.8],
  ],
  [
    [178, 74, 2.6],
    [175, 118, 2.2],
    [170, 160, 0.8],
  ],
];
const SKIN =
  "M127 130Q160 106 184 60Q206 78 214 112L202 109L208 125L194 126L198 142L185 136L182 152L170 160L166 148L156 153L149 143L139 148Z";
const VEIN =
  "M143 130Q164 122 180 108Q192 98 203 97M164 121Q172 124 176 132M180 108Q190 110 197 117";
const stormWing = (k: Kit, name: string) =>
  k.form(
    SKIN,
    k.linear(
      name,
      [140, 100, 200, 140],
      [
        [0, "#2b1a5c"],
        [0.5, "#6d45c9"],
        [1, STORM.rune],
      ],
    ),
    line(VEIN, STORM.rune, 3.6, 0.8) + line(VEIN, STORM.hot, 1.5),
  ) +
  BONES.map((spine, i) =>
    plate(k, `${name}b${i}`, ribbon(spine), STORM, {
      span: [150, 70, 196, 124],
      rim: 0.9,
    }),
  )
    .reverse()
    .join("") +
  plate(k, `${name}claw`, "M178 70Q178 57 188 48Q190 60 187 72Z", STORM, {
    span: [178, 50, 190, 72],
    rim: 1,
  });
/**
 * Its own wings fold away under the cape; the storm's stand in their place at
 * Stage III. From behind they are the front's drawing turned round whole, so one
 * texture serves both views (animation/mirrored-art.ts).
 */
export const wings = ({ dir, stage }: TailorView): TailoredLayer => {
  const pair = (one: string, other = one) => {
    if (dir === "left") return one;
    const both = one + mirrored(other);
    return dir === "up" ? mirrored(both) : both;
  };
  const near = (wing: string) => group(wing, "translate(9 7.6) scale(.93 .94)");
  if (stage < 3) return stage === 1 ? {} : { keep: "" };
  return {
    keep: "",
    over: (k) =>
      dir === "left"
        ? group(stormWing(k, "w"), "translate(34 5) scale(.82 .95)")
        : pair(near(stormWing(k, "wr")), near(stormWing(k, "wl"))),
  };
};
/** The guard on its tail: more lames at each stage, the bead left free. */
const GUARD: readonly Lame[] = [
  { from: 0.5, to: 0.64, ease: [1.6, 2.4], rivet: true },
  { from: 0.6, to: 0.74, ease: [1.8, 2.4], seam: true },
  { from: 0.7, to: 0.86, ease: [1.8, 2.4] },
  { from: 0.4, to: 0.54, ease: [1.6, 2.4] },
  { from: 0.3, to: 0.44, ease: [1.6, 2.4], seam: true },
  { from: 0.18, to: 0.34, ease: [1.6, 2.4] },
];
export const tailGuard =
  ({ stage, dir }: TailorView) =>
  (k: Kit) =>
    tailLames(
      k,
      dir,
      { own: VOLTKIT_TAIL, behind: VOLTKIT_TAIL_BEHIND },
      GUARD.slice(0, 2 + stage).sort((a, b) => a.from - b.from),
      STORM,
    );
