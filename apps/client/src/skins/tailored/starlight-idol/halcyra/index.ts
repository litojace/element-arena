import { bandFrontEnd, edgeOn } from "../../props/edge-on";
import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import { sewn, type Drape } from "../../drape";
import { frill } from "../../edging";
import { fabric } from "../../fabric";
import type { TiltedRing } from "../../props/tilted-ring";
import { fur } from "../../stars-stripes/props/fur";
import type { Kit, TailoredCostume } from "../../types";
import { headband } from "../props/headband";
import { softGlow } from "../props/soft-glow";
import { plume } from "./plume";

const INK = "#0a2a2b";
const MAGENTA = fabric("silk", "#d6337f", {
    light: "#ff9fcb",
    deep: "#7a1048",
  }),
  GOLD = fabric("silk", "#ffd45e", { light: "#fff6c8", deep: "#b0701a" }),
  LEMON = fabric("silk", "#fff3a8", { light: "#ffffff", deep: "#c79a4a" });
const BOA = { ink: INK, base: "#fffdfb", shade: "#dcc3da" };
const PINK = { lit: "#ffd3e6", base: "#ff6fae", deep: "#c22f78" },
  YELLOW = { lit: "#ffffff", base: "#fff3a8", deep: "#dcae4c" };

// --------------------------------------------------------------- The plumes
const RING: TiltedRing = {
  head: "halcyra",
  brow: 67,
  nape: 74,
  tall: 5.6,
  thick: 1,
};
/** Three plumes in one fan, pinned to the band over her left temple. */
const FAN = [
  { long: 35, wide: 6.6, turn: 54, tones: PINK },
  { long: 43, wide: 7.2, turn: 27, tones: YELLOW },
  { long: 52, wide: 8, turn: 0, tones: PINK },
];
const fan = (k: Kit) =>
  FAN.map(({ turn, ...cut }, i) =>
    group(plume(k, `plume${i}`, cut), `rotate(${turn})`),
  ).join("");
/** Where the fan is pinned; from behind it is turned over. */
const PINNED: Record<RedesignView, { u: number; way: 1 | -1 }> = {
  down: { u: 0.5, way: 1 },
  left: { u: -0.1, way: 1 },
  up: { u: -0.5, way: -1 },
};
const jewel =
  dot(0, 0, 4.8, 4.8, INK) +
  dot(0, 0, 3.5, 3.5, "#3fd9e0") +
  dot(-1, -1.2, 1.2, 1.2, "#ffffff");
/** The peak of the tiara, a scroll of gold on either side of its jewel. */
/** In profile the tiara stands up off the brow, not along its slope. */
const UPRIGHT = 6;
const PEAK = "M-15 1Q-13 -6 -7 -5Q-5 -12 0 -15Q5 -12 7 -5Q13 -6 15 1Z";
const peak =
  path(PEAK, GOLD.base) +
  line("M-10 -1Q-8 -3 -5 -1.6M10 -1Q8 -3 5 -1.6", GOLD.deep, 1.3);
const tiara = (k: Kit, dir: RedesignView) => {
  const { u, way } = PINNED[dir];
  const over = (art: string, at: number, lean = 0) =>
    standingRound(dir, RING, [{ art, u: at }], lean);
  const pin = dot(0, 0, 3.6, 3.6, INK) + dot(0, 0, 2.4, 2.4, GOLD.light);
  const plumes = over(group(fan(k), `scale(${way} 1)`), u);
  const front =
    dir === "up"
      ? ""
      : dir === "left"
        ? edgeOn(
            { ...bandFrontEnd(RING), turn: UPRIGHT },
            {
              shape: PEAK,
              wall: GOLD.deep,
              face: peak + softGlow(k, { r: 13, color: "#a8fbff" }, jewel),
              deep: 1.8,
              wide: 0.44,
            },
          )
        : over(peak, 0) +
          over(softGlow(k, { r: 13, color: "#a8fbff" }, jewel), 0);
  return plumes + headband(k, dir, RING, GOLD) + front + over(pin, u);
};

// --------------------------------------------------------------- The bodice
/** Diamonds of gold thread, a bead where they cross. */
const lattice = (on: Drape) => {
  const at = (u: number, v: number) => {
    const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  let net = "";
  for (let i = -5; i < 5; i++) {
    const u = i / 5;
    net += `M${at(u, 124)}L${at(u + 0.2, 137)}L${at(u, 150)}M${at(u + 0.2, 124)}L${at(u, 137)}L${at(u + 0.2, 150)}`;
  }
  return line(net, GOLD.base, 1.1, 0.85);
};
const bodice = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  const feathers = (v: number, name: string, cloth: typeof GOLD) =>
    frill(k, name, [...on.along(v, -0.98, 0.98)].reverse(), {
      cloth,
      count: 9,
      deep: 5.4,
    });
  return (
    feathers(158, "underb", LEMON) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: MAGENTA,
      ink: INK,
      sewnOn: (_, round) =>
        lattice(round) + flat(round.band(149.6, 170), MAGENTA.base),
    }) +
    feathers(153.6, "undera", { ...MAGENTA, base: PINK.base }) +
    path(on.band(148.6, 152.8), GOLD.base, ' stroke-width="1.8"') +
    line(on.level(149.9, -0.94, 0.94), GOLD.light, 1) +
    (dir === "up" ? "" : sewn(heart, on.spot(dir === "left" ? -0.5 : 0, 151)))
  );
};
const heart =
  path(
    "M0 5Q-6.6 .6 -5.6 -3Q-3.6 -6 0 -2.6Q3.6 -6 5.6 -3Q6.6 .6 0 5Z",
    "#3fd9e0",
    ' stroke-width="1.7"',
  ) + line("M-3.4 -2.4Q-2.6 -3.4 -1.6 -3", "#ffffff", 1.2);
/** The boa: round the neck, one end down the front. */
const NECK: Record<RedesignView, string> = {
  down: "M70 114Q100 129 130 114",
  left: "M73 115Q100 128 127 112",
  up: "M71 117Q100 128 129 117",
};
const boa = (dir: RedesignView) => {
  const [x, y]: Pt = dir === "left" ? [84, 121] : [84, 120];
  return (
    (dir === "up"
      ? ""
      : fur(`M${x} ${y}Q${x - 3} 130 ${x - 1} 142`, 8.4, BOA)) +
    fur(NECK[dir], 10, BOA)
  );
};

/**
 * Halcyra "Plume Showstar": the star of the grand revue, three soft plumes
 * at the side of her tiara, a white boa round her neck.
 */
export const HALCYRA: TailoredCostume = {
  dress: ({ dir }) => ({
    body: { over: (k) => bodice(k, dir) + (dir === "up" ? "" : boa(dir)) },
    // From behind it lies over the roots of the wings.
    ...(dir === "up" && { wings: { over: () => boa(dir) } }),
    flame: { keep: "", over: (k) => tiara(k, dir) },
  }),
};
