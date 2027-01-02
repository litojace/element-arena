import { bandFrontEnd, edgeOn, onEdge } from "../../props/edge-on";
import {
  dot,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { BLOUSE, garment, sideOf } from "../../alma-mexicana/garment";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import { skirt, skirtDrape } from "../../alma-mexicana/skirt";
import { bladeStrap } from "../../costumes/tidefin/blade-strap";
import { sewn, type Drape } from "../../drape";
import { fabric, type Fabric } from "../../fabric";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { TiltedRing } from "../../props/tilted-ring";
import type { Kit, TailoredCostume } from "../../types";
import { headband } from "../props/headband";
import { softGlow } from "../props/soft-glow";

const INK = "#2c0e3b";
const FOAM = fabric("silk", "#7fd8e0", { light: "#e6fffa", deep: "#3b86a8" }),
  MIST = fabric("silk", "#bff3ee", { light: "#ffffff", deep: "#67b3c0" }),
  PEARL = fabric("silk", "#fff6f0", { light: "#ffffff", deep: "#c9a3b8" }),
  SHELL = fabric("silk", "#ffb3cf", { light: "#fff0f5", deep: "#c4638f" });
const { front, side, far } = ARM_POSES.tidefin;
const SHORT = 0.4;
/** Short puffs gathered into a band of pearl. */
const sleeves = pairOfSleeves(
  {
    fabric: MIST,
    ink: INK,
    ease: [3, 5.4, 3.4],
    crush: 0,
    cuff: { fabric: PEARL, share: 0.22, line: SHELL.base },
  },
  {
    front: endingAt(front, SHORT),
    near: endingAt(side, SHORT),
    far: endingAt(far, SHORT),
  },
);
const pearl = (x: number, y: number, r: number) =>
  dot(x, y, r + 1, r + 1, INK) +
  dot(x, y, r, r, PEARL.base) +
  dot(x - r * 0.3, y - r * 0.35, r * 0.4, r * 0.4, "#ffffff");
/** A scallop standing on its hinge at (0, 0), `r` tall. */
const scallop = (k: Kit, name: string, r: number) => {
  const RAYS = 7;
  const rim = Array.from({ length: RAYS + 1 }, (_, i): Pt => {
    const a = Math.PI * (1.12 + (0.76 * i) / RAYS) * 1;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  const p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const lobes = rim
    .slice(1)
    .map((to, i) => {
      const [ax, ay] = rim[i];
      return `Q${p([((ax + to[0]) / 2) * 1.2, ((ay + to[1]) / 2) * 1.2])} ${p(to)}`;
    })
    .join("");
  return k.form(
    `M0 2L${p(rim[0])}${lobes}Z`,
    k.linear(
      name,
      [0, -r, 0, 2],
      [
        [0, SHELL.light],
        [0.55, SHELL.base],
        [1, SHELL.deep],
      ],
    ),
    line(
      rim
        .slice(1, -1)
        .map((to) => `M0 0L${p(to)}`)
        .join(""),
      SHELL.deep,
      1.2,
      0.8,
    ),
  );
};
const RING: TiltedRing = {
  head: "tidefin",
  brow: 67,
  nape: 73,
  tall: 5,
  thick: 0.5,
};
/** In profile the front shell stands up off the brow, not along its slope. */
const UPRIGHT = 4;
/** The outline of a shell 22 tall, for its thickness. */
const FAN = "M0 2L-19 -8Q-19 -20 -8 -22Q0 -27 8 -22Q19 -20 19 -8Z";
/** Five shells on a band of pearl, the largest over the brow. */
const tiara = (k: Kit, dir: RedesignView) => {
  // In profile the brow is ahead; from behind only the band shows.
  const shells: readonly (readonly [u: number, r: number])[] =
    dir === "up"
      ? []
      : dir === "left"
        ? [
            [-0.16, 12],
            [-0.6, 16],
          ]
        : [
            [-0.62, 12],
            [0.62, 12],
            [-0.34, 16],
            [0.34, 16],
            [0, 23],
          ];
  return `<g>${
    standingRound(
      dir,
      RING,
      shells.map(([u, r], i) => ({ art: scallop(k, `shell${i}`, r), u })),
      30,
    ) +
    headband(k, dir, RING, PEARL) +
    standingRound(
      dir,
      RING,
      shells.map(([u, r]) => ({
        art:
          r > 18
            ? softGlow(k, { r: 13, color: "#fffbe6" }, pearl(0, 0, 4.4))
            : pearl(0, 0, 2.4),
        u,
      })),
      0,
    ) +
    (dir === "left"
      ? edgeOn(
          { ...bandFrontEnd(RING), turn: UPRIGHT },
          {
            shape: FAN,
            wall: SHELL.deep,
            face: scallop(k, "front", 22),
            deep: 2.6,
            wide: 0.44,
          },
        ) +
        onEdge(
          bandFrontEnd(RING),
          softGlow(k, { r: 13, color: "#fffbe6" }, pearl(0, 0, 4)),
        )
      : "")
  }</g>`;
};
/** Overlapping scales of cloth along a hem, each one a small scallop. */
const scallops = (on: Drape, v: number, count: number, cloth: Fabric) =>
  Array.from({ length: count }, (_, i) => {
    const u = -1 + (2 * (i + 0.5)) / count,
      { x, y, narrow } = on.spot(u, v),
      w = 7.6 * Math.max(0.35, narrow);
    return (
      path(
        `M${x - w} ${y - 4}Q${x - w} ${y + 5} ${x} ${y + 5}Q${x + w} ${y + 5} ${x + w} ${y - 4}Z`,
        cloth.base,
        ' stroke-width="1.6"',
      ) +
      line(
        `M${x} ${y - 3}V${y + 3}M${x - w * 0.5} ${y - 3}L${x - w * 0.42} ${y + 2}M${x + w * 0.5} ${y - 3}L${x + w * 0.42} ${y + 2}`,
        cloth.deep,
        1,
        0.7,
      )
    );
  }).join("");
/** The lower of its two tiers. */
const LOWER = { waist: 143, hem: 160.4, flare: 10 };
const dress = (k: Kit, dir: RedesignView) => {
  const on = BLOUSE.on[sideOf(dir)];
  return (
    // Sewn under the hem, so that only their rounds show.
    scallops(skirtDrape(dir, LOWER), 161.6, 9, SHELL) +
    skirt(k, dir, {
      cloth: FOAM,
      ...LOWER,
    }) +
    skirt(k, dir, {
      cloth: MIST,
      name: "upper",
      waist: 141,
      hem: 152,
      flare: 6,
    }) +
    garment(k, dir, {
      cut: BLOUSE,
      cloth: FOAM,
      ink: INK,
      sewnOn: (_, round) =>
        // A sweetheart yoke of pearl satin.
        line(round.level(123), PEARL.deep, 1.4) +
        line(round.level(121.4), PEARL.base, 1.6),
    }) +
    bladeStrap(dir) +
    path(on.band(138.4, 143.6), PEARL.base) +
    (dir === "up"
      ? ""
      : sewn(
          group(scallop(k, "brooch", 15), "translate(0 7)") + pearl(0, 6, 3),
          on.spot(dir === "left" ? -0.5 : 0, 126),
        ))
  );
};

/**
 * Tidefin "Pearl Popstar": a singer risen from the foam, in satin edged with
 * scallops, a shell on her tiara and a pearl in the shell.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [167, 171] },
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => dress(k, view.dir) },
    flame: { keep: "", over: (k) => tiara(k, view.dir) },
  }),
};
