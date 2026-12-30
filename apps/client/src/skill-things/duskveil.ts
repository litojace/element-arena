/**
 * Duskveil's skills, each as its fight draws it (skill-fx/duskveil). Those
 * files burn with the painted fire, which only the game can load, so their
 * shapes are drawn here in the same tones (cold-flame.ts).
 */
import { CHARACTERS } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { WRAITH, wraithFigure } from "../ultimate-fx/wraith-figure";
import { scythe, scytheHeld } from "../ultimate-fx/wraith-scythe";
import { fought, hex } from "./fight-pen";
import type { Thing } from "./kit";
import {
  at,
  band,
  contact,
  far,
  glow,
  lin,
  oval,
  path,
  rad,
  sky,
  solid,
  stroke,
  type Point,
} from "./paint";

const COLOR = CHARACTERS.duskveil.color;
/** Its night: blue violet, cold where its fire is. */
const night = (x = 14, y = 6, strength = 0.5, light = "#a48bff") =>
  sky(["#3d3478", "#262055", "#0f0b2b"], light, x, y, strength);
const hill = (y: number, top: string, foot: string) =>
  far(`M-2 ${y + 3}Q14 ${y - 5} 32 ${y}T66 ${y - 1}V66H-2Z`, top, foot);
/** Old stones leaning in the grass. */
const stones = (color: string) =>
  path(
    "M6 60V41Q6 36 10 36T14 41V60ZM51 60L50 44Q50 40 53.500 39.500T58 43L59 60Z",
    color,
  );
const moon = (x: number, y: number, r: number, strength = 0.9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${rad(["#efeaff", "#c3b4f2"])}" opacity="${strength}"/>`;

/** Its cold fire, from its edge to its heart. */
const COLD = {
  edge: "#12405a",
  body: hex(mixColour(WRAITH.flame, COLOR, 0.2)),
  light: hex(mixColour(WRAITH.cold, COLOR, 0.12)),
  pale: "#f0fffd",
};
const fire = lin([COLD.light, COLD.body, "#2c93a8"], [0, 0, 0, 1]);

/** The wisp flying left: a round head, its tongues streaming back. */
const WISP =
  "M-15 0C-15 -8.500 -8 -14 1 -14C9 -14 14 -17 23 -15.500C19 -13 17 -11 16 -8.500C22 -9 28 -7.500 37 -2C29 -2.500 23 -1.500 19 1.500C22 3.500 24 6 25.500 10.500C19 7 14 8 9 11C-3 17.500 -15 11 -15 0Z";
const WISP_LIGHT =
  "M-10.500 0C-10.500 -6 -6 -9.500 0 -9.500C6 -9.500 9 -9.500 12.500 -9C10 -6.500 11 -4.500 20 -3C14 -2 11.500 .5 13 4C8 4 6 6.500 2 7.500C-5 9.500 -10.500 6 -10.500 0Z";
/** A flame on its foot at (0, 0). */
const LICK =
  "M-1 -23C5 -17 10 -12 10 -5C10 1 5 4 0 4C-6 4 -10 0 -10 -5.500C-10 -9 -8 -11.500 -6.500 -14.500C-5 -13 -4 -11.500 -3.500 -10C-1.500 -13.500 -1 -18 -1 -23Z";
const LICK_LIGHT =
  "M0 -12C3 -8.500 5.500 -6.500 5.500 -3C5.500 0 3 2 0 2C-3.500 2 -5.500 0 -5.500 -3C-5.500 -5 -4.500 -6.500 -3.500 -7.500C-2 -7 -.5 -9 0 -12Z";
const lick = (x: number, y: number, turn: number, size: number) =>
  at(
    x,
    y,
    turn,
    size,
    solid(LICK, fire, { edge: COLD.edge, w: 1.2 }) +
      path(LICK_LIGHT, COLD.pale),
  );

/** The ghost's sheet, its hem left behind to the right; its far side. */
const SHEET =
  "M-17 -2C-17 -13 -10 -20 0 -20C10.500 -20 17 -12.500 17.500 -2C18 7 20 13 26 19C21 20.500 17.500 19 15 16.500C14 20 12.500 22.500 8.500 25C5.500 22 4 19.500 3 17C.5 19.500 -3 21.500 -8 21.500C-9 19 -9.500 17 -9.500 14.500C-14.500 11 -17 5 -17 -2Z";
const SHEET_SHADE = "M8 -22C14 -10 9 4 13 14C15 18 20 21 28 22V-22Z";

/** The shadow on the floor: its tail winds in, its paw reaches out. */
const PAW =
  "M8 56C17 58.5 26.500 56 27.500 49C28 45 25.500 42 23.500 38C20 32 20.500 28 19 24C17 18 19 13.500 23 13.500C27 13.500 28.500 17 29.500 21.500C29.500 14 30.500 6.500 36 6.500C41.500 6.500 42 14 41 21C43.500 17 46.500 14 50 16C54 18.500 52 23.500 49 28C46.500 32 46.500 36.500 43 41C39.500 45.500 39.500 49 35.500 53.500C28.500 61 15 62 8 56Z";

/** The iron of its lantern. */
const IRON = {
  edge: "#120b26",
  dark: "#3a2f58",
  mid: "#5f5283",
  lit: "#a396cf",
};
const POST: Point[] = [
  [52, 60, 5],
  [53.5, 48, 3.6],
  [50, 34, 3.6],
  [52, 20, 3.6],
  [49, 9.5, 3.6],
  [39, 5, 3.4],
  [29, 6.5, 3],
  [25.5, 12, 2.4],
];

/** The wraith, looking left, its cloak blown back by its flight. */
const HUNTER = {
  ...{ x: 0, y: 0, long: 66, drag: { x: 34, y: -4 } },
  ...{ face: -1, bow: 0, time: 0.4 },
};
const SCYTHE = scytheHeld(HUNTER, -1, HUNTER, 50);

export const DUSKVEIL: Record<string, Thing> = {
  // A will-o'-the-wisp let out of the lantern, streaming back as it flies.
  "Lantern Wisp": {
    el: "shadow",
    scene: () =>
      night(50, 8, 0.6) +
      hill(48, "#4b4290", "#1a1540") +
      hill(57, "#2c2663", "#0c0823"),
    draw: () =>
      glow(27, 36, 28, "#5fe8dc", 0.5) +
      at(
        25,
        37,
        -34,
        1.02,
        solid(WISP, fire, { edge: COLD.edge }) +
          path(WISP_LIGHT, COLD.light) +
          path(oval(-3, -0.5, 6), COLD.pale),
      ),
  },
  // Its shadow on the moonlit floor: a paw with a ghost's tail.
  "Shade Crawl": {
    el: "shadow",
    scene: () =>
      sky(["#6a5cb8", "#5a4ca4", "#3a2f78"], "#cbbcff", 34, 24, 0.75) +
      path(
        "M-2 14H66M-2 30H66M-2 46H66M12 -2V14M46 -2V14M28 14V30M58 14V30M10 30V46M48 30V46M30 46V66",
        "none",
        'stroke="#33296e" stroke-width="1" opacity=".5"',
      ),
    draw: () =>
      path(
        PAW,
        "#1a1036",
        'stroke="#b39cf5" stroke-width="3" stroke-linejoin="round" paint-order="stroke"',
      ) + path(oval(31, 31, 6.5, 4), "#3b2d74"),
  },
  // A little ghost with cold fire on its head and its tongue out.
  Ghostfire: {
    el: "shadow",
    scene: () =>
      night(14, 8, 0.55) + stones("#2e2768") + hill(52, "#453b88", "#120d30"),
    draw: () =>
      glow(34, 16, 22, "#5fe8dc", 0.5) +
      lick(33, 21, 12, 0.72) +
      at(
        29.5,
        37.5,
        0,
        0.9,
        solid(SHEET, "#f3efff", {
          edge: "#3b2d6b",
          on: path(SHEET_SHADE, "#b9aee6"),
        }) +
          path(oval(-11.5, 3, 2.8, 1.8) + oval(9, 3, 2.8, 1.8), "#ff9cc0") +
          path(oval(-6.5, -3, 2.5, 4) + oval(4, -3, 2.5, 4), "#2a1c52") +
          path(oval(-7.2, -4.6, 0.9, 1.2) + oval(3.3, -4.6, 0.9, 1.2), "#fff") +
          path("M-6 4Q-1.500 6 3 4Q3 9.500 -1.500 9.500T-6 4Z", "#2a1c52") +
          path(
            "M-3.500 6.500Q-1.500 5.500 .5 6.500V10Q.5 12.500 -1.500 12.500T-3.500 10Z",
            "#f2608f",
          ),
      ),
  },
  // An iron lantern on its crooked hook, a cold flame behind the bars.
  "Haunted Lantern": {
    el: "shadow",
    size: 0.88,
    scene: () =>
      night(26, 34, 0.35, "#5fe8dc") +
      hill(50, "#3d3580", "#120d30") +
      glow(28, 57, 22, "#5fe8dc", 0.4, 5),
    draw: () =>
      contact(52, 60, 9, 2.4) +
      solid(band(POST), lin([IRON.lit, IRON.mid, IRON.dark], [0, 0, 1, 0]), {
        edge: IRON.edge,
        w: 0.9,
      }) +
      glow(25.5, 35, 24, "#5fe8dc", 0.5) +
      at(
        25.5,
        12,
        4,
        1,
        stroke("M0 0V6", IRON.edge, 2.6) +
          path("M-10.500 15H10.500L13 36H-13Z", "#164a58") +
          glow(0, 27, 13, "#8ff5ea", 0.7) +
          lick(0, 32, 0, 0.66) +
          stroke("M-10.500 15L-13 36M10.500 15L13 36", IRON.edge, 2.6) +
          stroke("M-4 15L-5 36M4 15L5 36", IRON.edge, 1.3) +
          solid("M-3 5H3L15 16H-15Z", lin([IRON.lit, IRON.mid, IRON.dark]), {
            edge: IRON.edge,
          }) +
          solid(
            "M-15 35.500H15L11 42H-11Z",
            lin([IRON.lit, IRON.mid, IRON.dark], [0, 0, 0.4, 1]),
            { edge: IRON.edge },
          ),
      ),
  },
  // The wraith on its hunt, its scythe in both hands, the moon behind it.
  "Wraith Hunt": {
    el: "shadow",
    scene: () =>
      night(32, 26, 0.6) + moon(32, 27, 23) + hill(55, "#3d3580", "#0e0a28"),
    draw: () =>
      at(
        25,
        22,
        0,
        0.38,
        fought(hex(WRAITH.ink), (g) =>
          wraithFigure(g, HUNTER, SCYTHE.grips, 1, 1, () =>
            scythe(g, SCYTHE, 1),
          ),
        ),
      ),
  },
};
