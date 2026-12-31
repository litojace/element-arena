/** Auralynx's skills, each as her fight draws it (skill-fx/auralynx). */
import { CHARACTERS } from "@arena/shared";
import { shard } from "../fx-bits/crystal";
import { pane } from "../skill-fx/auralynx/facet-guard";
import { prismBar } from "../skill-fx/auralynx/prism-bar";
import { paw } from "../skill-fx/auralynx/shatter-paw";
import { facetTones } from "../skill-fx/auralynx/splinters";
import { PRISM, crystalPoint } from "../ultimate-fx/crystal";
import { egg, sign } from "./emblems";
import { fought, hex } from "./fight-pen";
import type { Thing } from "./kit";
import { at, contact, far, glow, lin, path, sky } from "./paint";

const COLOR = CHARACTERS.auralynx.color;
const HERE = { x: 0, y: 0 };
const EDGE = "#2c2358";
const FUR = lin(["#f6f8ff", "#dfe6ff@50", "#a9b8f2"], [0.2, 0, 0.7, 1]);

/** Her cave of crystal: violet, a pink light in it. */
const cave = (x = 14, y = 6, strength = 0.6, light = "#c79bff") =>
  sky(["#4d3a94", "#2f2368", "#160f3a"], light, x, y, strength);
/** Points of crystal far off, along `y`. */
const crags = (y: number, top: string, foot: string) =>
  far(
    `M-2 ${y}L4 ${y - 10}L9 ${y - 2}L17 ${y - 15}L24 ${y - 3}L33 ${y - 9}L40 ${y - 1}L48 ${y - 14}L55 ${y - 3}L60 ${y - 9}L66 ${y}V66H-2Z`,
    top,
    foot,
  );
const floor = (y: number, top = "#5a479f", foot = "#1c1448") =>
  far(`M-2 ${y + 2}Q32 ${y - 3} 66 ${y + 2}V66H-2Z`, top, foot);

/** Her three points of crystal, the long one last (skill-fx/prism-jab.ts). */
const POINTS = [
  { x: -3, y: -9, turn: -0.42, long: 31, half: 7.4, hue: 0 },
  { x: -3, y: 9, turn: 0.42, long: 31, half: 7.4, hue: 2 },
  { x: 7, y: 0, turn: 0, long: 47, half: 10, hue: 1 },
];
/** The three bands a prism splits light into, behind (0, 0) along -x. */
const BANDS = PRISM.map((hue, i) => {
  const [a, b] = [-8 + i * 5.4, -2.6 + i * 5.4],
    wide = 1.9;
  return path(
    `M0 ${a}L-52 ${a * wide}V${b * wide}L0 ${b}Z`,
    lin([`${hex(hue)}/0`, `${hex(hue)}/.95@60`], [0, 0, 1, 0]),
  );
}).join("");

/** The floor broken under her paw: gaps that run out jagged to a point. */
const BROKEN = Array.from({ length: 10 }, (_, i) => {
  const a = ((i + 0.35) / 10) * Math.PI * 2,
    long = i % 2 ? 26 : 30,
    spot = (r: number, off: number) =>
      `${(32 + Math.cos(a) * r - Math.sin(a) * off).toFixed(2)} ${(33 + Math.sin(a) * r + Math.cos(a) * off).toFixed(2)}`,
    kink = i % 3 ? 1.6 : -1.6;
  return `M${spot(8, -3)}L${spot(long * 0.62, kink - 1.5)}L${spot(long * 0.8, -kink - 0.8)}L${spot(long, 0)}L${spot(long * 0.76, -kink + 0.9)}L${spot(long * 0.6, kink + 1.5)}L${spot(8, 3)}Z`;
}).join("");

/** A lynx crouched low: its round head, tall tufted ears, its back behind. */
const CROUCHING_LYNX =
  egg(0, 6, 14, 10) +
  egg(0, -4, 11, 9) +
  "M-10.500 -5Q-12 -14 -10.500 -20L-11.500 -27L-7.500 -21.500Q-3 -17 -1 -11Z" +
  "M10.500 -5L1 -11Q3 -17 7.500 -21.500L11.500 -27L10.500 -20Q12 -14 10.500 -5Z";

/** The cage's points round the ring, those at the back first. */
const RING = Array.from({ length: 9 }, (_, i) => {
  const a = -Math.PI / 2 + ((i + 0.5) / 9) * Math.PI * 2;
  return { i, x: Math.cos(a) * 52, y: Math.sin(a) * 20, near: Math.sin(a) };
}).sort((p, q) => p.y - q.y);

export const AURALYNX: Record<string, Thing> = {
  // Three points of crystal in one thrust, the light they split behind them.
  "Prism Jab": {
    el: "aura",
    scene: () =>
      cave(14, 10, 0.75) +
      crags(50, "#5a479f", "#251b56") +
      floor(57, "#3b2d78", "#140e36"),
    draw: () =>
      at(
        38,
        40,
        -131,
        0.92,
        at(4, 0, 0, "0.7 0.8", BANDS) +
          fought(EDGE, (g) =>
            POINTS.forEach(({ x, y, turn, long, half, hue }) =>
              shard(
                g,
                { x: x + 6, y: y * 1.3 },
                turn,
                long,
                half * 1.15,
                0.3,
                facetTones(COLOR, hue),
              ),
            ),
          ),
      ),
  },
  // A bar of glass flung end over end, the light it splits behind it.
  "Prism Shot": {
    el: "aura",
    scene: () =>
      cave(14, 8, 0.7) +
      far("M-2 40L14 28L26 40L42 24L66 44V66H-2Z", "#4a3a8c", "#21184f") +
      floor(56, "#3b2d78", "#140e36"),
    draw: () =>
      at(
        40,
        26,
        -38,
        0.94,
        BANDS +
          fought(EDGE, (g) =>
            prismBar(
              g,
              HERE,
              0.55,
              0.8,
              Math.PI / 2 + 0.2,
              38,
              14,
              facetTones(COLOR, 1),
              1,
            ),
          ),
      ),
  },
  // A lynx's paw of crystal, slapped down, the floor broken under it.
  "Shatter Paw": {
    el: "aura",
    scene: () =>
      `<rect width="64" height="64" fill="${lin(["#a08ade", "#7f68c4", "#56439c"], [0.2, 0, 0.6, 1])}"/>`,
    draw: () =>
      path(BROKEN, EDGE) +
      at(
        32,
        34,
        0,
        0.5,
        fought(EDGE, (g) => {
          paw(
            g,
            (along, side) => ({ x: side * 1.1, y: -along * 1.1 + 2 }),
            -Math.PI / 2,
            COLOR,
            1.1,
            1,
          );
        }),
      ),
  },
  // A ring of tall crystals shut round a lynx, its ears just above them.
  "Facet Guard": {
    el: "aura",
    scene: () =>
      cave(32, 22, 0.85) +
      crags(44, "#4a3a8c", "#251b56") +
      floor(46, "#5a479f", "#1c1448"),
    draw: () => {
      const stands = Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return {
          i,
          x: Math.cos(a) * 38,
          y: Math.sin(a) * 13,
          near: Math.sin(a),
        };
      }).sort((p, q) => p.y - q.y);
      const crystals = (front: boolean) =>
        at(
          32,
          48,
          0,
          0.6,
          fought(EDGE, (g, fx) =>
            stands
              .filter(({ near }) => near > 0 === front)
              .forEach(({ i, x, y, near }) =>
                pane(
                  fx,
                  { x, y },
                  near,
                  front ? 40 : 62,
                  0,
                  facetTones(COLOR, i),
                  1,
                ),
              ),
          ),
        );
      return (
        contact(32, 50, 27, 8) +
        crystals(false) +
        at(32, 35, 0, 0.92, sign(CROUCHING_LYNX, FUR, "#4a4a96")) +
        crystals(true)
      );
    },
  },
  // A ring of tall crystal shut all round, light in the middle of it.
  "Crystal Cage": {
    el: "aura",
    scene: () => cave(32, 30, 0.9, "#ffb3ec") + floor(48, "#5a479f", "#1c1448"),
    draw: () =>
      contact(32, 50, 30, 9) +
      glow(32, 38, 24, "#ffd9f6", 0.55) +
      at(
        32,
        47,
        0,
        0.44,
        fought(EDGE, (g) =>
          RING.forEach(({ i, x, y, near }, n) => {
            // Glass between it and the next, behind both.
            const next = RING.find((p) => p.i === (i + 1) % RING.length)!;
            if (n < 6)
              g.fillStyle(0xe6f4ff, 0.45).fillPoints([
                { x, y },
                { x: next.x, y: next.y },
                { x: next.x * 0.66, y: next.y - 48 },
                { x: x * 0.66, y: y - 48 },
              ]);
            crystalPoint(
              g,
              x,
              y,
              12,
              near > 0.3 ? 32 : 66 - 14 * near,
              -x * 0.4,
              facetTones(COLOR, i),
              1,
            );
          }),
        ),
      ),
  },
};
