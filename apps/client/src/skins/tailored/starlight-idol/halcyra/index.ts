import {
  dot,
  flat,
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
/**
 * An ostrich plume standing on its quill at (0, 0), `tall`, its tip curled
 * over to the right.
 */
const plume = (k: Kit, name: string, tall: number, tones: typeof PINK) => {
  const y = (t: number) => +(-tall * t).toFixed(1);
  const barbs = [0.24, 0.4, 0.56, 0.72, 0.86]
    .map((t) => {
      const w = 7.4 * Math.sin(Math.PI * Math.min(0.94, t + 0.1));
      return `M0 ${y(t - 0.08)}Q${-w * 0.6} ${y(t)} ${(-w).toFixed(1)} ${y(t + 0.07)}M0 ${y(t - 0.08)}Q${w * 0.6} ${y(t)} ${w.toFixed(1)} ${y(t + 0.07)}`;
    })
    .join("");
  return k.form(
    `M-1.2 0Q-4 ${y(0.1)} -6.4 ${y(0.2)}Q-10.4 ${y(0.32)} -8.6 ${y(0.42)}Q-12 ${y(0.54)} -9 ${y(0.64)}Q-11 ${y(0.78)} -7 ${y(0.85)}Q-5 ${y(1)} 2 ${y(1)}Q10 ${y(0.99)} 12 ${y(0.86)}Q12.4 ${y(0.76)} 7.6 ${y(0.76)}Q11.4 ${y(0.64)} 8.8 ${y(0.56)}Q11 ${y(0.44)} 8 ${y(0.36)}Q8.4 ${y(0.24)} 5 ${y(0.17)}Q3 ${y(0.08)} 1.2 0Z`,
    k.linear(
      name,
      [-7, y(1), 8, 0],
      [
        [0, tones.lit],
        [0.45, tones.base],
        [1, tones.deep],
      ],
    ),
    line(barbs, tones.deep, 1.1, 0.7) +
      line(`M0 0Q-1.6 ${y(0.5)} 1 ${y(0.88)}`, tones.lit, 1.5),
  );
};
const RING: TiltedRing = {
  head: "halcyra",
  brow: 67,
  nape: 74,
  tall: 5.6,
  thick: 1,
};
/** Which plumes stand where, those further off first. */
const PLUMES: Record<
  RedesignView,
  readonly (readonly [u: number, tall: number, yellow: boolean])[]
> = {
  down: [
    [-0.42, 31, false],
    [0.42, 31, false],
    [-0.22, 40, true],
    [0.22, 40, true],
    [0, 48, false],
  ],
  left: [
    [-0.34, 34, false],
    [-0.52, 41, true],
    [-0.7, 48, false],
  ],
  up: [
    [0, 48, false],
    [-0.22, 40, true],
    [0.22, 40, true],
    [-0.42, 31, false],
    [0.42, 31, false],
  ],
};
const jewel =
  dot(0, 0, 4.8, 4.8, INK) +
  dot(0, 0, 3.5, 3.5, "#3fd9e0") +
  dot(-1, -1.2, 1.2, 1.2, "#ffffff");
const headdress = (k: Kit, dir: RedesignView) => {
  const plumes = standingRound(
    dir,
    RING,
    PLUMES[dir].map(([u, tall, yellow], i) => ({
      art: plume(k, `plume${i}`, tall, yellow ? YELLOW : PINK),
      u,
    })),
    dir === "left" ? -14 : 62,
  );
  // In profile and from behind they rise beyond the band's near side.
  return (
    plumes +
    headband(k, dir, RING, GOLD) +
    standingRound(
      dir,
      RING,
      dir === "up"
        ? []
        : [
            {
              art: softGlow(k, { r: 13, color: "#a8fbff" }, jewel),
              u: dir === "left" ? -0.52 : 0,
            },
          ],
      0,
    )
  );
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
 * Halcyra "Plume Showstar": the star of the grand revue, plumes on her brow, a
 * white boa round her neck.
 */
export const HALCYRA: TailoredCostume = {
  dress: ({ dir }) => ({
    body: { over: (k) => bodice(k, dir) + (dir === "up" ? "" : boa(dir)) },
    // From behind it lies over the roots of the wings.
    ...(dir === "up" && { wings: { over: () => boa(dir) } }),
    flame: { keep: "", over: (k) => headdress(k, dir) },
  }),
};
