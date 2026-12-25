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
import { lit } from "../../glow";
import { VOLTKIT_TAIL } from "../../../../champion-redesign/plush/voltkit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { lames, type Lame } from "../../armor/limbs";
import { plate } from "../../armor/steel";
import type { Kit, TailorView } from "../../types";
import { CAPE, STORM } from "./steel";

/** The cape, from Stage II: torn into bolts along its hem, off the floor. */
const CAPE_CUT = {
  down: "M74 118Q100 126 126 118Q140 134 150 154L143 152L146 166L136 158L132 169L122 160L112 167L100 161L88 167L78 160L68 169L64 158L54 166L57 152L50 154Q60 134 74 118Z",
  up: "M72 116Q100 128 128 116Q138 134 146 154L139 152L142 167L132 159L128 171L118 161L109 172L100 162L91 172L82 161L72 171L68 159L58 167L61 152L54 154Q62 134 72 116Z",
  left: "M98 114Q118 112 126 121Q142 136 159 150L150 150.6L159 163L146 160L147 170L135 163L127 171L118 164L108 170Q98 144 98 114Z",
};
export const cape =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    if (stage < 2) return "";
    const folds: readonly (readonly Pt[])[] =
      dir === "left"
        ? [
            [
              [112, 120],
              [122, 144],
              [130, 170],
            ],
            [
              [120, 122],
              [136, 144],
              [150, 162],
            ],
          ]
        : [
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
          ];
    return (
      k.form(
        CAPE_CUT[dir],
        clothFill(k, "cape", CAPE, [62, 130, 140, 160]),
        folds
          .map((run, i) => fold(k, `cf${i}`, run, 8, CAPE, { depth: 0.8 }))
          .join(""),
      ) +
      (dir === "up"
        ? lit(
            flat(
              "M104.6 128L89 149.6H97L93.4 163L110 142.6H101.4L108 128Z",
              STORM.rune,
              0.95,
            ),
            STORM.rune,
          )
        : "")
    );
  };

/** Its glider wings, plated: bones of steel over its own skin (Stage II). */
const bones =
  "M125 122Q147 122 158 137Q163 146 166 155M147 128Q147 142 142 157M136 124Q134 140 129 148";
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
const VEIN = "M143 130L163 116L160 129L182 112L179 126L203 101";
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
    lit(
      line(VEIN, STORM.rune, 3.6, 0.8) + line(VEIN, STORM.hot, 1.5),
      STORM.rune,
    ),
  ) +
  BONES.map((spine, i) =>
    plate(k, `${name}b${i}`, ribbon(spine), STORM, {
      span: [150, 70, 196, 124],
      rim: 0.9,
    }),
  )
    .reverse()
    .join("") +
  plate(k, `${name}claw`, "M178 68Q178 52 190 42Q191 56 187 70Z", STORM, {
    span: [178, 46, 190, 70],
    rim: 1,
  });
/** What covers its own wings, and what stays of them. */
export const wings = (view: TailorView) => {
  const { dir, stage } = view;
  if (stage < 3)
    return {
      under: cape(view),
      over: () => {
        if (stage < 2) return "";
        const art =
          line(bones, "#0b0914", 5.6) +
          line(bones, STORM.base, 3.4) +
          line(bones, STORM.light, 1.1, 0.9);
        return dir === "left" ? art : art + mirrored(art);
      },
    };
  return {
    keep: "M0 0H1V1H0Z",
    over: (k: Kit) =>
      (dir === "up" ? "" : cape(view)(k)) +
      (dir === "left"
        ? group(stormWing(k, "w"), "translate(34 5) scale(.82 .95)")
        : stormWing(k, "wr") + mirrored(stormWing(k, "wl"))),
  };
};
/** The guard on its tail: more lames at each stage, the bead left free. */
const GUARD: readonly Lame[] = [
  { from: 0.5, to: 0.64, ease: [1.6, 2.4], rivet: true },
  { from: 0.6, to: 0.74, ease: [1.8, 2.4] },
  { from: 0.7, to: 0.86, ease: [1.8, 2.4] },
  { from: 0.4, to: 0.54, ease: [1.6, 2.4] },
  { from: 0.3, to: 0.44, ease: [1.6, 2.4] },
  { from: 0.18, to: 0.34, ease: [1.6, 2.4] },
];
export const tailGuard =
  ({ stage }: TailorView) =>
  (k: Kit) =>
    lames(
      k,
      "tg",
      VOLTKIT_TAIL,
      GUARD.slice(0, 2 + stage).sort((a, b) => a.from - b.from),
      STORM,
    );
