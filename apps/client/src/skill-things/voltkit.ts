/** Voltkit's skills, each as his fight draws it (skill-fx/voltkit). */
import { CHARACTERS } from "@arena/shared";
import { boltTones, currentLine, drawCurrent } from "../fx-bits/current";
import { cutBolt } from "../skill-fx/voltkit/bolt";
import { drawRod } from "../skill-fx/voltkit/rod";
import { lance, winding } from "../skill-fx/voltkit/static-lance";
import { forkedBolt, strokePieces } from "../ultimate-fx/lightning";
import { thundercloud } from "../ultimate-fx/thundercloud";
import { glider } from "./emblems";
import { fought } from "./fight-pen";
import type { Thing } from "./kit";
import { at, contact, far, glow, lin, path, rad, sky } from "./paint";

/** His evening: indigo, the light warm where the bolts are. */
const evening = (light = "#8d7bff", x = 14, y = 4, strength = 0.65) =>
  sky(["#3b3488", "#231d5c", "#120e33"], light, x, y, strength);
const cloudBank = (y: number, top: string, foot: string) =>
  far(
    `M-2 ${y + 6}Q2 ${y - 3} 10 ${y}Q15 ${y - 7} 24 ${y - 2}Q31 ${y - 6} 37 ${y + 1}Q45 ${y - 6} 53 ${y - 1}Q61 ${y - 4} 66 ${y + 4}V66H-2Z`,
    top,
    foot,
  );

const GOLD_EDGE = "#8a3f06";
const COPPER_EDGE = "#4d1f0c";

/** Voltkit's own colour, as his effects get it. */
const COLOR = CHARACTERS.voltkit.color;
const TONES = boltTones(COLOR);
const HERE = { x: 0, y: 0 };
/** A bolt of static as the fight cuts it, its nose at `angle` (degrees). */
const cut = (x: number, y: number, angle: number, long: number, wide = 0.55) =>
  fought(GOLD_EDGE, (g) =>
    cutBolt(
      g,
      { x, y, angle: (angle * Math.PI) / 180, long, wide: long * wide },
      TONES,
    ),
  );

const STORM_INK = 0x17132b;
/** Its bolts, out of the cloud's base to the floor. */
const bolts = [
  forkedBolt({ x: 0, y: -10 }, { x: -6, y: 122 }, 2, 5),
  forkedBolt({ x: -56, y: -10 }, { x: -68, y: 84 }, 1, 9),
  forkedBolt({ x: 56, y: -10 }, { x: 64, y: 84 }, 1, 12),
];
/** The light the dart leaves in the air, gold round white, to a point. */
const STREAK =
  path("M0 -9L-62 0L0 9Z", lin(["#ffb52e/0", "#ffd65b/.95"], [0, 0, 1, 0])) +
  path("M0 -4L-50 0L0 4Z", lin(["#fff6c2/0", "#ffffff@80"], [0, 0, 1, 0]));

/** The ring of static standing on end: its far side, or its near. */
const ring = (front: boolean) =>
  Array.from({ length: 14 }, (_, i) => {
    const a = ((i + 0.5) / 14) * Math.PI * 2,
      [across, near] = [Math.cos(a), Math.sin(a)];
    if (near > 0 !== front) return "";
    return at(
      32 + across * 23,
      50 + near * 7,
      0,
      0.34,
      cut(0, 0, 90 + across * 22, i % 2 ? 38 : 28, 0.5),
    );
  }).join("");

export const VOLTKIT: Record<string, Thing> = {
  // One bolt, cut like a gem, two sparks shed from it.
  "Spark Dart": {
    el: "electric",
    scene: () =>
      evening("#8d7bff", 52, 6, 0.75) +
      cloudBank(48, "#4a3f9e", "#231c5a") +
      cloudBank(56, "#2f2870", "#150f3c"),
    draw: () =>
      glow(39, 26, 22, "#ffd65b", 0.45) +
      at(
        41,
        24,
        -38,
        0.7,
        STREAK +
          fought(GOLD_EDGE, (g) => {
            cutBolt(
              g,
              { ...HERE, angle: 0, long: 50, wide: 30, heart: 0.95 },
              TONES,
            );
          }),
      ),
  },
  // A lance of light, brightest at its core, a quieter arc wound round it.
  "Static Lance": {
    el: "electric",
    scene: () =>
      evening("#9a86ff", 50, 8, 0.7) +
      far(
        "M-2 46L8 36L16 42L27 30L38 43L48 35L66 47V66H-2Z",
        "#443a96",
        "#221b58",
      ) +
      far("M-2 56Q16 47 34 54T66 52V66H-2Z", "#2b2468", "#130e38"),
    draw: () =>
      glow(38, 26, 24, "#ffd65b", 0.35) +
      at(
        54,
        11,
        -45,
        "0.56 0.86",
        fought(GOLD_EDGE, (g) => {
          const flies = { ...HERE, angle: 0 };
          winding(g, flies, 0, false);
          lance(g, flies, TONES);
          winding(g, flies, 0, true);
        }),
      ),
  },
  // Copper and porcelain on three feet, an arc coming home to its ball.
  "Lightning Rod": {
    el: "electric",
    scene: () =>
      evening("#8d7bff", 12, 6, 0.8) +
      cloudBank(20, "#4d43a3/.75", "#2a2368/.2") +
      far("M-2 50Q14 43 32 46T66 45V66H-2Z", "#3f3690", "#17113f") +
      glow(32, 55, 24, "#ffb84a", 0.4, 7),
    draw: () =>
      contact(32, 56, 16, 3.4) +
      glow(32, 14, 20, "#ffd65b", 0.45) +
      at(
        32,
        54,
        0,
        0.74,
        fought(COPPER_EDGE, (g, fx) => drawRod(fx, 0, 0, 1, 1)),
      ) +
      // The current from his paw, running into its ball.
      at(
        0,
        0,
        0,
        1,
        fought(GOLD_EDGE, (g) =>
          drawCurrent(
            g,
            currentLine(
              { x: 5, y: 40 },
              { x: 28, y: 15 },
              { now: 0, seed: 3, step: 8, stray: 3, sag: 4 },
            ),
            2.4,
            { ...TONES, lit: 0xffffff },
            1,
          ),
        ),
      ),
  },
  // A glider over the ring of static that threw it up.
  "Static Glide": {
    el: "electric",
    scene: () =>
      evening("#a99bff", 50, 8, 0.7) +
      `<circle cx="50" cy="12" r="6.500" fill="${rad(["#fdf6ff", "#cfc4ff"])}" opacity=".75"/>` +
      cloudBank(48, "#6a5fc4", "#2c2570") +
      cloudBank(56, "#3b338a", "#17113f"),
    draw: () =>
      glow(32, 50, 26, "#ffd65b", 0.4, 11) +
      ring(false) +
      at(32, 28, -10, 0.87, glider()) +
      ring(true),
  },
  // The cloud he calls, three bolts out of its lit belly.
  Thunderstorm: {
    el: "electric",
    scene: () =>
      evening("#8d7bff", 14, 4, 0.7) +
      far("M-2 54Q18 48 34 51T66 50V66H-2Z", "#3f3690", "#140f3a") +
      glow(32, 57, 27, "#ffc24a", 0.65, 7),
    draw: () =>
      at(
        32,
        27,
        0,
        0.27,
        fought(GOLD_EDGE, (g) =>
          bolts.forEach((bolt) => {
            strokePieces(g, bolt, 27, STORM_INK, 1);
            strokePieces(g, bolt, 17, COLOR, 1);
            strokePieces(g, bolt, 10.5, 0xfff6c2, 1);
            strokePieces(g, bolt, 5, 0xffffff, 1);
          }),
        ),
      ) +
      at(
        32,
        27,
        0,
        0.27,
        fought("#1b1547", (g) =>
          thundercloud(g, 0, 0, {
            wide: 104,
            heap: 1,
            charge: 0.6,
            apart: 0,
            alpha: 1,
            time: 0,
          }),
        ),
      ),
  },
};
