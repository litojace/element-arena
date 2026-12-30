/** Lumoth's skills, each as its fight draws it (skill-fx/lumoth). */
import { CHARACTERS } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { gleam } from "../skill-fx/lumoth/glint";
import { eyespot, mothLook } from "../skill-fx/lumoth/moth-look";
import { paperLantern } from "../skill-fx/lumoth/paper-lantern";
import { body } from "../skill-fx/lumoth/wing-dust";
import { mothWings, wingEyes } from "../ultimate-fx/moth-wings";
import { lantern } from "../ultimate-fx/radiant-flare";
import { fought, hex } from "./fight-pen";
import type { Thing } from "./kit";
import { at, far, glow, lin, path, sky, solid, stroke } from "./paint";

/** Its night: a garden in deep teal, gold where a lamp is. */
const night = (x = 14, y = 6, strength = 0.5, light = "#ffe08a") =>
  sky(["#1f6468", "#124349", "#07232b"], light, x, y, strength);
/** Round hedges along the foot of the garden. */
const hedge = (y: number, top: string, foot: string) =>
  far(
    `M-2 ${y + 5}Q3 ${y - 4} 11 ${y}Q18 ${y - 6} 26 ${y}Q35 ${y - 5} 42 ${y + 1}Q50 ${y - 5} 57 ${y}Q63 ${y - 3} 66 ${y + 3}V66H-2Z`,
    top,
    foot,
  );
const hill = (y: number, top: string, foot: string) =>
  far(`M-2 ${y + 4}Q18 ${y - 5} 36 ${y}T66 ${y + 1}V66H-2Z`, top, foot);

const COLOR = CHARACTERS.lumoth.color;
const LOOK = mothLook(COLOR);
const EDGE = hex(LOOK.ink);
const HERE = { x: 0, y: 0 };
/** Its wings drawn this large, then set to the tile: their gold spots show. */
const SPAN = 100;
const UP_RIGHT = Math.PI / 4;

/** The stare of its eyes: gold rays that broaden to the tile's edge. */
const RAYS = Array.from({ length: 12 }, (_, i) => {
  const mid = ((i + 0.5) / 12) * Math.PI * 2,
    half = i % 2 ? 0.09 : 0.15;
  const tip = (a: number) =>
    `${(32 + Math.cos(a) * 46).toFixed(2)} ${(32 + Math.sin(a) * 46).toFixed(2)}`;
  return `M32 32L${tip(mid - half)}L${tip(mid + half)}Z`;
}).join("");

/** A wing's scale, its stalk at (0, 0), broad and scalloped at its far end;
 * then the half of it in the light, and its ribs. */
const SCALE =
  "M0 0C5 -9 13 -15.500 24 -16.500Q30.500 -17 31.500 -11.500Q36.500 -10.500 35.500 -4.500Q39.500 0 35.500 4.500Q36.500 10.500 31.500 11.500Q30.500 17 24 16.500C13 15.500 5 9 0 0Z";
const SCALE_LIT =
  "M0 0C5 -9 13 -15.500 24 -16.500Q30.500 -17 31.500 -11.500Q36.500 -10.500 35.500 -4.500Q38 -2 37.500 0Z";
const RIBS = "M7 -2.500L27 -10.500M8 0H31M7 2.500L27 10.500";

/** Powder off its wings, behind it: where, how large, and whether gold. */
const DUST: [number, number, number, boolean][] = [
  [25.5, 46, 3.1, true],
  [20, 41, 3, false],
  [20, 50, 2.7, false],
  [14, 45.5, 2.4, true],
  [28, 54, 2, false],
  [14, 37, 1.6, true],
  [13, 52, 1.7, false],
  [21, 56.5, 1.5, true],
  [8, 47, 1.3, false],
];
/** A flame, its foot at (0, 0): what has just caught in the lantern. */
const FLAME =
  "M1 -22C3 -15 9 -12 9 -5.500C9 -1 5 2 0 2C-5 2 -9 -1 -9 -6C-9 -10 -6 -12 -5 -16C-3 -14 -2.500 -13 -2 -11.500C0 -14 1 -18 1 -22Z";
const FLAME_HEART =
  "M.5 -11C2 -8 4.500 -6.500 4.500 -3.500C4.500 -1 2.500 .5 0 .5C-2.500 .5 -4.500 -1 -4.500 -3.500C-4.500 -6.500 -1 -7.500 .5 -11Z";

export const LUMOTH: Record<string, Thing> = {
  // One scale off its wing, scalloped like a shell, its light behind it.
  Glint: {
    el: "light",
    scene: () =>
      night(50, 8, 0.55) +
      hill(47, "#2a7a72", "#0e3a40") +
      hill(56, "#17504f", "#072229"),
    draw: () =>
      glow(38, 26, 24, "#b9ffe0", 0.4) +
      at(
        22,
        42,
        -45,
        1,
        path(
          "M14 -7L-20 0L14 7Z",
          lin([`${hex(COLOR)}/0`, "#dffff1/.95"], [0, 0, 1, 0]),
        ) +
          solid(SCALE, lin(["#a9f7d6", hex(COLOR), "#4cc59c"], [0, 0, 0, 1]), {
            edge: EDGE,
            on: path(SCALE_LIT, "#e4fff4", 'opacity=".75"'),
          }) +
          stroke(RIBS, "#3d9c80", 1.1),
      ) +
      at(
        47,
        18,
        0,
        0.5,
        fought(EDGE, (g) => gleam(g, HERE, 1, LOOK)),
      ),
  },
  // A moth of powder on its way, the dust sifting down behind it.
  "Wing Dust": {
    el: "light",
    scene: () =>
      night(12, 6, 0.45, "#a8ffe0") +
      hedge(48, "#2a7a72", "#0e3a40") +
      hedge(57, "#17504f", "#072229"),
    draw: () =>
      DUST.map(
        ([x, y, r, gold]) =>
          `<circle cx="${x}" cy="${y}" r="${r}" fill="${gold ? "#ffd35a" : "#b6f7da"}"/>`,
      ).join("") +
      at(
        37.5,
        27,
        0,
        0.235,
        fought(EDGE, (g) => {
          mothWings(g, 0, 0, SPAN, 0.92, LOOK, 1, 1, UP_RIGHT);
        }),
      ) +
      at(
        37.5,
        27,
        0,
        0.85,
        fought(EDGE, (g) => body(g, 0, 0, -UP_RIGHT, LOOK)),
      ),
  },
  // Great wings thrown open, their eyes wide, the stare in rays behind them.
  "Eyespot Flash": {
    el: "light",
    scene: () =>
      night(32, 30, 0.7) +
      path(RAYS, "#ffd35a", 'opacity=".75"') +
      glow(32, 32, 26, "#fff2b8", 0.5),
    draw: () =>
      at(
        32,
        31,
        0,
        0.28,
        fought(EDGE, (g) => {
          mothWings(g, 0, 0, SPAN, 1, LOOK, 1);
          for (const eye of wingEyes(0, 0, SPAN, 1))
            eyespot(g, eye.x, eye.y, 25, 1, LOOK, 1);
        }),
      ),
  },
  // A folded paper lantern, just caught.
  Kindle: {
    el: "light",
    scene: () =>
      night(32, 30, 0.35) +
      hill(50, "#24696a", "#0c343b") +
      hedge(58, "#134749", "#061e25"),
    draw: () =>
      glow(32, 32, 32, "#ffd35a", 0.55) +
      stroke("M32 -2V9", "#2c1708", 1.6) +
      at(
        32,
        32,
        0,
        0.45,
        fought(EDGE, (g) =>
          paperLantern(
            g,
            0,
            0,
            50,
            1,
            0.22,
            {
              paper: mixColour(COLOR, LOOK.light, 0.45),
              flame: LOOK.gold,
              ink: LOOK.ink,
            },
            1,
          ),
        ),
      ) +
      glow(32, 33, 21, "#ffe27a", 0.95, 19) +
      at(
        32,
        42,
        0,
        0.95,
        path(FLAME, lin(["#ffd35a", "#ffb02e", "#f58a1f"], [0, 0, 0, 1])) +
          path(FLAME_HEART, "#fff9dc"),
      ),
  },
  // The flare he hangs in the air: a lantern with a moth's wings.
  "Radiant Flare": {
    el: "light",
    scene: () => night(32, 26, 0.9, "#ffb547") + hill(53, "#6f6a3c", "#0f2c30"),
    draw: () =>
      glow(32, 30, 30, "#ffc23d", 0.55) +
      at(
        32,
        31.5,
        0,
        0.57,
        fought("#5a2c0a", (_, fx) => lantern(fx, 0, 0, 1, 0.72, 1, LOOK, 1)),
      ),
  },
};
