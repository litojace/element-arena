/** Mystowl's skills, each as her fight draws it (skill-fx/mystowl). */
import { CHARACTERS } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { fluff } from "../fx-bits/fluff";
import { owlet } from "../skill-fx/mystowl/owlet";
import { cone } from "../skill-fx/mystowl/third-eye-ray";
import { MIND, RINGS, ringPieces } from "../ultimate-fx/mind-maze";
import { footOf, wallPiece, wallTones } from "../ultimate-fx/solids";
import { sign } from "./emblems";
import { fought, hex } from "./fight-pen";
import type { Thing } from "./kit";
import {
  at,
  contact,
  far,
  glow,
  lin,
  oval,
  path,
  sky,
  solid,
  stroke,
} from "./paint";

/** Her night: violet, rose where her light falls. */
const night = (x = 14, y = 6, strength = 0.55, light = "#ff9ee0") =>
  sky(["#523482", "#352062", "#180d34"], light, x, y, strength);
const cloudBank = (y: number, top: string, foot: string) =>
  far(
    `M-2 ${y + 4}Q4 ${y - 5} 13 ${y}Q20 ${y - 6} 29 ${y}Q37 ${y - 4} 43 ${y + 1}Q52 ${y - 6} 66 ${y}V66H-2Z`,
    top,
    foot,
  );
const hill = (y: number, top: string, foot: string) =>
  far(`M-2 ${y + 2}Q16 ${y - 5} 34 ${y}T66 ${y - 1}V66H-2Z`, top, foot);

const COLOR = CHARACTERS.mystowl.color;
const EDGE = "#4a1d63";
const HERE = { x: 0, y: 0 };

/** The ray from the jewel (0, 0) along x, this long and this wide at its end. */
const RAY = { long: 92, half: 25 };
const alongRay = (u: number, side: number) => ({ x: u * RAY.long, y: side });
const rayWide = (u: number) => RAY.half * (0.2 + 0.8 * Math.min(1, u) ** 0.9);
/** A thin star of four points, `r` long. */
const star = (r: number, w = r * 0.2) =>
  `M0 ${-r}L${w} ${-w}L${r} 0L${w} ${w}L0 ${r}L${-w} ${w}L${-r} 0L${-w} ${-w}Z`;

/** The roll of down: each tuft's place round it (degrees) and size. */
const TUFTS = [
  [-90, 8],
  [-48, 6.4],
  [-8, 8.4],
  [34, 6.6],
  [72, 8.6],
  [112, 6.6],
  [150, 8.2],
  [190, 6.4],
  [230, 7.6],
] as const;

/** One of her feathers, bent as it falls, its bare quill at the foot; then
 * the half of it in the light. */
const FEATHER =
  "M9 -27C13 -17 11.5 -6 6 2L3.5 1.5L4 5C2 9 -.5 12 -3.5 14.5C-6.5 11 -8 7 -8 2.5L-5 1L-8 -2.5C-7 -13 -1 -22 9 -27Z";
const FEATHER_LIT =
  "M9 -27C5 -14 0 0 -3.5 14.5C-6.5 11 -8 7 -8 2.5L-5 1L-8 -2.5C-7 -13 -1 -22 9 -27Z";
/** An owl wrapped in her own wings: two tufts, round shoulders, down to the
 * broad round tips of her feathers. */
const OWL =
  "M-13 -26C-9 -24.500 -6 -22.500 -4 -20Q0 -21 4 -20C6 -22.500 9 -24.500 13 -26C14 -20 13.500 -16 12.500 -12C19 -7 21 2 18 12Q17 21 9 25Q0 30 -9 25Q-17 21 -18 12C-21 2 -19 -7 -12.500 -12C-13.500 -16 -14 -20 -13 -26Z";
/** Her left wing across her, over the right one: broad at its shoulder, four
 * round feathers at its hem. */
const FOLDED =
  "M-12.500 -12C-5 -11 4 -4 9 6Q11.500 11 7 13.500Q7.500 19 1 19.500Q-1 24.500 -7 23Q-12 24.500 -14 19Q-18.500 17 -18 12C-21 2 -19 -7 -12.500 -12Z";
const QUILLS = "M7 13.500Q4 9 0 6M1 19.500Q-2 14 -5 10M-7 23Q-9 18 -10 13";
/** A false eye on it. */
const FALSE_EYE =
  path(oval(-8.5, -1, 4), "#fff0a8", `stroke="${EDGE}" stroke-width="1.1"`) +
  path(oval(-8.5, -1, 2), EDGE);
const FOLD = lin(["#ffd3f1", "#f6aee2@55", "#dc86cb"], [0.2, 0, 0.6, 1]);
const folded =
  path(
    FOLDED,
    FOLD,
    `stroke="${EDGE}" stroke-width="1.2" stroke-linejoin="round"`,
  ) +
  stroke(QUILLS, "#b75fa8", 1.1) +
  FALSE_EYE;
/** The eyes open along her ray, small to large: where, and half their width. */
const RAY_EYES = [
  [41.5, 22.6, 4.6],
  [32.4, 31.4, 6.2],
  [20.6, 42.8, 8.4],
] as const;
/** One of them, 20 wide: its lids, its iris, its light. */
const RAY_EYE =
  path(
    "M-10 0Q0 -12 10 0Q0 12 -10 0Z",
    "#ffffff",
    `stroke="${EDGE}" stroke-width="2" stroke-linejoin="round"`,
  ) +
  path(oval(0, 0, 4.6), hex(mixColour(COLOR, MIND.violet, 0.45))) +
  path(oval(0, 0, 2.5), hex(MIND.ink)) +
  path(oval(-0.4, -1.9, 1.1), "#ffffff");

export const MYSTOWL: Record<string, Thing> = {
  // A thought of hers: a sleepy owlet, a thought bubble's dots behind it.
  "Mind Dart": {
    el: "psychic",
    scene: () =>
      night(50, 8, 0.6) +
      cloudBank(49, "#7a4a9e", "#2c1850") +
      cloudBank(57, "#4d2d78", "#170b32"),
    draw: () =>
      at(
        36,
        28,
        0,
        0.58,
        fought(EDGE, (g) => {
          for (const [x, y, r] of [
            [-31, 34, 6],
            [-42, 37, 3.6],
          ] as const)
            g.fillStyle(MIND.ink, 1)
              .fillCircle(x, y, r + 1.8)
              .fillStyle(mixColour(COLOR, MIND.pale, 0.55), 1)
              .fillCircle(x, y, r);
          owlet(
            g,
            HERE,
            22,
            { look: 0, shut: 0.22, flat: 1, flap: 0.45 },
            COLOR,
            1,
          );
        }),
      ),
  },
  // The ray out of her jewel, eyes opening along it.
  "Third-Eye Ray": {
    el: "psychic",
    scene: () =>
      night(52, 10, 0.75) +
      hill(48, "#6d4196", "#26144a") +
      hill(57, "#432870", "#150a2e"),
    draw: () =>
      glow(22, 40, 26, "#ff8fe0", 0.4) +
      at(
        53,
        11,
        136,
        0.5,
        fought(EDGE, (g) => {
          g.lineStyle(3.4, 0x4a1d63, 1).strokePoints(
            cone(alongRay, rayWide, 1.14, 0, 0.8 / RAY.long),
            true,
          );
          for (const [k, tone] of [
            [1.14, mixColour(COLOR, MIND.violet, 0.55)],
            [0.96, mixColour(COLOR, MIND.violet, 0.2)],
            [0.74, mixColour(COLOR, MIND.pale, 0.45)],
            [0.46, 0xffffff],
          ])
            g.fillStyle(tone, 1).fillPoints(
              cone(alongRay, rayWide, k, 0, 0.8 / RAY.long),
              true,
            );
        }),
      ) +
      RAY_EYES.map(([x, y, half]) => at(x, y, -44, half / 10, RAY_EYE)).join(
        "",
      ) +
      at(
        53,
        11,
        0,
        1,
        path(star(8), "#ffffff", `stroke="${EDGE}" stroke-width=".9"`),
      ),
  },
  // One feather come down without a sound, a roll of down round it.
  Hush: {
    el: "psychic",
    scene: () => night(14, 6, 0.55) + glow(32, 34, 30, "#c9a2ff", 0.35),
    draw: () =>
      fought(EDGE, (g) =>
        [...TUFTS]
          .map(([way, r]) => {
            const a = (way * Math.PI) / 180;
            return { x: 32 + Math.cos(a) * 21, y: 34 + Math.sin(a) * 20, r };
          })
          .sort((a, b) => a.y - b.y)
          .forEach(({ x, y, r }) =>
            fluff(
              g,
              [
                { x: x - r * 0.62, y: y + r * 0.1, r: r * 0.5 },
                { x: x + r * 0.62, y: y + r * 0.14, r: r * 0.46 },
                { x, y: y - r * 0.12, r: r * 0.7 },
              ],
              {
                ink: mixColour(MIND.violet, MIND.ink, 0.35),
                shade: mixColour(COLOR, MIND.pale, 0.62),
                top: 0xffffff,
              },
              // Flat tones: each head is too small for shading of its own.
              0.996,
            ),
          ),
      ) +
      at(
        32,
        36,
        34,
        0.78,
        solid(FEATHER, hex(mixColour(COLOR, MIND.pale, 0.3)), {
          edge: EDGE,
          w: 1.3,
          on: path(FEATHER_LIT, "#fff0fa"),
        }) + stroke("M6.5 -20C2 -8 -2 4 -5 23", EDGE, 1.4),
      ),
  },
  // An owl wrapped in her own two wings, a small false eye on each.
  "Wing Cloak": {
    el: "psychic",
    scene: () =>
      night(50, 8, 0.6) +
      `<circle cx="32" cy="27" r="22" fill="#a56fc4" opacity=".35"/>` +
      hill(52, "#6d4196", "#1d0f3c"),
    draw: () =>
      contact(32, 58, 17, 3) +
      at(
        32,
        31,
        0,
        1.02,
        sign(OWL, FOLD, EDGE) + at(0, 0, 0, "-1 1", folded) + folded,
      ),
  },
  // The round maze, its walls up.
  "Mind Maze": {
    el: "psychic",
    scene: () => night(32, 28, 0.6) + hill(50, "#5d3888", "#1a0e38"),
    draw: () =>
      contact(32, 37, 31, 27) +
      path(oval(32, 36, 24), "#2a1250") +
      at(
        32,
        36,
        0,
        0.345,
        fought(EDGE, (g) =>
          RINGS.flatMap((ring) =>
            ringPieces(ring, 0, 0, 72, 0, 9, () => ring.high * 0.8),
          )
            .sort((p, q) => footOf(p) - footOf(q))
            .forEach((p) =>
              wallPiece(
                g,
                p,
                wallTones(mixColour(COLOR, MIND.violet, 0.5), 0x3c1f66),
              ),
            ),
        ),
      ),
  },
};
