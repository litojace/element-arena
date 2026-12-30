/** Mossloth's skills, each as his fight draws it (skill-fx/mossloth). */
import { CHARACTERS } from "@arena/shared";
import { heap, soilOf } from "../fx-bits/soil";
import { GREEN, mossOf } from "../skill-fx/mossloth/moss";
import { stalk } from "../skill-fx/mossloth/snapper";
import { fern } from "../ultimate-fx/garden-plants";
import { GARDEN } from "../ultimate-fx/garden-tones";
import { thornVine } from "../ultimate-fx/overgrowth";
import { egg, sign } from "./emblems";
import { fought, hex } from "./fight-pen";
import type { Thing } from "./kit";
import {
  at,
  band,
  contact,
  far,
  glow,
  lin,
  path,
  rad,
  sky,
  solid,
  stroke,
  within,
  type Point,
} from "./paint";

const COLOR = CHARACTERS.mossloth.color;
const EDGE = "#16301d";
const MOSS = mossOf(COLOR);
const GREEN_LIME = hex(GREEN.lime);

/** His rainforest: deep green, the sun coming through it. */
const forest = (x = 14, y = 4, strength = 0.6, light = "#d8f59a") =>
  sky(["#2f7a58", "#1c5444", "#0d2f2c"], light, x, y, strength);
const canopy = (y: number, top: string, foot: string) =>
  far(
    `M-2 ${y + 5}Q3 ${y - 4} 11 ${y}Q17 ${y - 8} 26 ${y - 1}Q34 ${y - 6} 40 ${y + 1}Q48 ${y - 7} 56 ${y - 1}Q63 ${y - 3} 66 ${y + 4}V66H-2Z`,
    top,
    foot,
  );
const ground = (y: number, top = "#3c8a5a", foot = "#0f3a2e") =>
  far(`M-2 ${y + 2}Q32 ${y - 3} 66 ${y + 2}V66H-2Z`, top, foot);

/** One lobe of the flytrap along -y from its hinge at (0, 0), its red inside
 * toward +x, the hairs round its rim soft and round at their ends. */
const LOBE_HAIRS = Array.from({ length: 6 }, (_, i) => {
  const a = Math.PI * (0.62 - 0.115 * i),
    [u, v] = [-13 - Math.cos(a) * 13.2, -3 + Math.sin(a) * 8.6],
    lean = -1.5 - i * 0.75;
  return `M${v.toFixed(2)} ${u.toFixed(2)}l${(6.4 - i * 0.35).toFixed(2)} ${lean.toFixed(2)}`;
}).join("");
const lobe = (light: boolean) =>
  solid(egg(-3, -13, 7.4, 13.4), light ? "#74c25c" : "#55a850", {
    edge: EDGE,
    on: path(egg(-8, -13, 1.6, 8), hex(GREEN.lit)),
  }) +
  path(egg(0.8, -13.4, 4.8, 11), "#8c1c37") +
  path(egg(0, -14.2, 3.6, 9), "#d2384e") +
  stroke(
    "M-1.500 -9.500L1.200 -9M-1.800 -14L1 -14M-1.500 -18.500L1.200 -19",
    "#ffb3a8",
    0.9,
  ) +
  stroke(LOBE_HAIRS, EDGE, 2.7) +
  stroke(LOBE_HAIRS, GREEN_LIME, 1.4);

/** The clear sap of his bubble, and what is dark in it. */
const SAP = {
  ink: "#6a3a0c",
  deep: "#c07d28",
  body: "#f0b545",
  shine: "#fff0c0",
};
/** A leaf `long` from (0, 0) along -y, folded at its rib. */
const leaflet = (long: number, wide: number, tone: string) => {
  const d = `M0 0C${-wide} ${-long * 0.25} ${-wide} ${-long * 0.65} 0 ${-long}C${wide} ${-long * 0.65} ${wide} ${-long * 0.25} 0 0Z`;
  return (
    path(
      d,
      tone,
      `stroke="${EDGE}" stroke-width="1.300" stroke-linejoin="round"`,
    ) + stroke(`M0 ${-long * 0.15}V${-long * 0.8}`, EDGE, 0.7, 'opacity=".6"')
  );
};
/** A hand of his clock: a vine, a leaf at its end. */
const hand = (long: number, wide: number) => {
  const d = `M0 0C${wide * 0.7} ${-long * 0.3} ${-wide * 0.7} ${-long * 0.5} 0 ${-long * 0.75}`;
  return (
    stroke(d, EDGE, wide + 1.8) +
    stroke(d, hex(MOSS.shade), wide) +
    stroke(d, hex(MOSS.lit), wide * 0.3) +
    at(0, -long * 0.62, 0, 1, leaflet(long * 0.42, wide * 1.15, hex(MOSS.lit)))
  );
};

/** A leaf bent round the tile like an arrow, over the top to the right: its
 * stem behind, its blade broad at the back and sharp in front. */
const SWAP_LEAF = (() => {
  const round = (from: number, to: number, widths: readonly number[]) =>
    band(
      widths.map((wide, i): Point => {
        const a =
          ((from + ((to - from) * i) / (widths.length - 1)) * Math.PI) / 180;
        return [32 + Math.cos(a) * 25.5, 32 + Math.sin(a) * 25.5, wide];
      }),
    );
  return {
    stem: round(-140, -108, [2, 2.3, 2.4]),
    blade: round(-114, -42, [0.6, 5.6, 7.6, 7.6, 6.4, 4, 0.3]),
    rib: round(-110, -52, [1, 1, 0.9, 0.7, 0.4]),
  };
})();
const swapLeaf = (tone: string) =>
  [SWAP_LEAF.stem, SWAP_LEAF.blade]
    .map((d) =>
      path(
        d,
        tone,
        `stroke="${EDGE}" stroke-width="1.200" stroke-linejoin="round"`,
      ),
    )
    .join("") + path(SWAP_LEAF.rib, EDGE, 'opacity=".6"');

/** Mossloth in the light, on his back, and round him. */
const PALE = "#f7f2cf",
  PALE_SHADE = "#c9cf95",
  PALE_EDGE = "#3f4a22";
/** He hangs under his branch, seen from the side: his back slung like a
 * hammock, and his round head with its short snout, at the left. */
const SLUNG_BODY =
    "M18 36C24 36 27 38.500 34 38.500C41 39 42 32.500 47 32.500C52 32.500 53.500 37 51.500 41C48.500 47 41 50 34 49.500C26 49 18.500 45 17.500 39C17 37.500 17 36 18 36Z",
  SLOTH_HEAD = egg(17.5, 34, 6.8, 6.4) + egg(11.6, 35.8, 3.2, 2.8);
/** The branch he hangs from. */
const BRANCH = "M-3 21.500Q32 18 67 21.500";
/** A long limb from (x, 39) up to the branch at `grip`. */
const limb = (x: number, grip: number, tone: string) => {
  const d = `M${x} 39C${x} 32 ${grip} 28 ${grip} 20`;
  return stroke(d, PALE_EDGE, 6.2) + stroke(d, tone, 3.8);
};
/** Its three long claws, hooked over the branch. */
const claws = (grip: number, tone: string) => {
  const d = [-2, 0, 2].map((x) => `M${grip + x} 17.500V22.800`).join("");
  return stroke(d, PALE_EDGE, 2.9) + stroke(d, tone, 1.3);
};
/** Where each limb leaves him and holds on: the far two, then the near. */
const FAR_LIMBS = [
    [32.5, 33],
    [41, 40.8],
  ] as const,
  NEAR_LIMBS = [
    [27, 25],
    [47.5, 49],
  ] as const;

/** The great flower: six round petals. */
const PETALS = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + 0.2;
  return egg(Math.cos(a) * 8, Math.sin(a) * 7.6, 5.6, 5.4);
}).join("");
/** The nut, its cap to go on the left. */
const NUT = "M-9 -15C2 -19 14 -14 19 -4Q21 0 24 1Q21 3 18 6C12 16 0 18 -9 15Z";
/** Its cap of moss, one soft heap, and the light on it. */
const CAP =
    egg(-9, -14, 6.4, 6.4) +
    egg(-16, -8, 6.4, 6.4) +
    egg(-18.5, 0, 6.8, 6.8) +
    egg(-16, 8, 6.4, 6.4) +
    egg(-9, 14, 6.4, 6.4) +
    egg(-8, 0, 9, 13),
  CAP_LIT = egg(-9, -15, 3.6, 3) + egg(-17, -8.5, 3.4, 3) + egg(-9, -4, 4, 5);

export const MOSSLOTH: Record<string, Thing> = {
  // A round nut in a cap of moss, spat.
  "Seed Spit": {
    el: "nature",
    scene: () =>
      forest(50, 8, 0.7) +
      canopy(46, "#2f7a55", "#14463a") +
      canopy(56, "#1d5a45", "#0b2c28"),
    draw: () =>
      at(
        38,
        27,
        -38,
        1,
        path(
          "M0 -13L-46 -2L-30 4L-44 10L0 14Z",
          lin(["#e2ffa6/0", "#e2ffa6/.7"], [0, 0, 1, 0]),
        ),
      ) +
      at(
        36,
        29,
        -38,
        1,
        solid(NUT, lin(["#e0a45c", "#b07a3f", "#7d4d27"], [0.2, 0, 0.4, 1]), {
          edge: "#3a2210",
        }) + sign(CAP, hex(MOSS.leaf), EDGE, path(CAP_LIT, hex(MOSS.lit))),
      ),
  },
  // A flytrap yawning on its stalk, out of a mound of earth.
  Seedling: {
    el: "nature",
    scene: () =>
      forest(14, 6, 0.75) + canopy(42, "#2f7a55", "#17503f") + ground(52),
    draw: () =>
      contact(32, 57, 20, 4) +
      at(
        32,
        56,
        0,
        0.68,
        fought(EDGE, (g) => {
          stalk(g, { x: 0, y: -4 }, { x: 0, y: -34 }, 2, 24, 1);
          heap(g, { x: 0, y: 0 }, 50, 13, 1, 3, 1, soilOf(0x6e4c30));
        }),
      ) +
      at(31.5, 35, -46, 1, lobe(true)) +
      at(32.5, 35, 46, "-1 1", lobe(false)),
  },
  // A bubble of amber sap, a clock of leaves and vines in it.
  "Sloth Time": {
    el: "nature",
    scene: () =>
      forest(32, 30, 0.7, "#ffe08a") +
      canopy(44, "#2f7a55", "#14463a") +
      ground(56, "#1d5a45", "#0b2c28"),
    draw: () =>
      `<circle cx="32" cy="32" r="27.500" fill="${rad(["#f3bd52/.95", "#dd9430/.9", "#b86a1c/.95"], 0.4, 0.35, 0.72)}" stroke="${SAP.ink}" stroke-width="1.300"/>` +
      `<circle cx="32" cy="32" r="25" fill="none" stroke="${SAP.body}" stroke-width="3.400"/><circle cx="32" cy="32" r="22.800" fill="none" stroke="${SAP.deep}" stroke-width="1.400"/>` +
      stroke("M8.600 24.500A24.600 24.600 0 0 1 24 8.700", SAP.shine, 2) +
      stroke("M27.500 7.700L28.500 7.600", SAP.shine, 2) +
      Array.from({ length: 12 }, (_, i) =>
        at(
          32,
          32,
          i * 30,
          1,
          at(
            0,
            -22,
            180,
            1,
            i % 3
              ? leaflet(5, 2, hex(MOSS.leaf))
              : leaflet(8, 3.4, hex(MOSS.lit)),
          ),
        ),
      ).join("") +
      at(32, 32, -58, 1, hand(12.5, 3.8)) +
      at(32, 32, 45, 1, hand(18, 3.2)) +
      `<circle cx="32" cy="32" r="3.400" fill="${hex(MOSS.lit)}" stroke="${EDGE}" stroke-width="1.300"/>`,
  },
  // Mossloth hanging under a branch, two leaves changing places round him.
  "Lazy Swap": {
    el: "nature",
    scene: () => forest(32, 30, 0.8) + canopy(50, "#2a7050", "#0f3a2e"),
    draw: () =>
      swapLeaf(hex(MOSS.lit)) +
      at(64, 64, 180, 1, swapLeaf(hex(MOSS.leaf))) +
      FAR_LIMBS.map(([x, grip]) => limb(x, grip, PALE_SHADE)).join("") +
      NEAR_LIMBS.map(([x, grip]) => limb(x, grip, PALE)).join("") +
      stroke(BRANCH, "#3a2210", 5.4) +
      stroke(BRANCH, "#a06a38", 3.4) +
      FAR_LIMBS.map(([, grip]) => claws(grip, PALE_SHADE)).join("") +
      NEAR_LIMBS.map(([, grip]) => claws(grip, PALE)).join("") +
      sign(
        SLUNG_BODY,
        PALE,
        PALE_EDGE,
        // His near arm and leg grow out of him, no line between.
        NEAR_LIMBS.map(([x]) => stroke(`M${x} 38.500V36`, PALE, 3.8)).join("") +
          within(
            SLUNG_BODY,
            path("M14 41C24 47 42 48 55 37V54H14Z", PALE_SHADE),
          ),
      ) +
      sign(SLOTH_HEAD, PALE, PALE_EDGE),
  },
  // Thorn vines closing over a great coral flower.
  Overgrowth: {
    el: "nature",
    scene: () =>
      forest(32, 14, 0.75) + canopy(40, "#2f7a55", "#14463a") + ground(52),
    draw: () =>
      contact(32, 56, 28, 5) +
      glow(32, 34, 18, "#ffb09a", 0.35) +
      at(
        32,
        56,
        0,
        0.56,
        fought(EDGE, (g) => {
          fern(g, { x: -16, y: -2 }, 1, 1.1, -8);
          fern(g, { x: 16, y: -2 }, 2, 1.1, 8);
          thornVine(g, { x: -31, y: 0 }, 40, 74, 1, 1);
          thornVine(g, { x: 31, y: 0 }, -40, 74, 1, 1);
        }),
      ) +
      at(
        32,
        42,
        0,
        1,
        sign(
          PETALS,
          hex(GARDEN.coral),
          "#6d2436",
          at(-0.6, -0.8, 0, 0.72, path(PETALS, "#ff9d8a")),
        ) +
          `<circle r="4.600" fill="#ffd65a" stroke="#8a4a1c" stroke-width="1.600"/>`,
      ),
  },
};
