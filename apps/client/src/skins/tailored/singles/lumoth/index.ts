import {
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, GOWN } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { fabric } from "../../fabric";
import { softGlow } from "../../grand-prix/props/soft-glow";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { openVest } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { caped, capeOn } from "../props/cape";
import { onSkull } from "../props/on-skull";

const INK = "#13304a";
const NIGHT = fabric("cotton", "#24407a", {
    light: "#87a5e6",
    deep: "#12234c",
  }),
  DUSK = fabric("silk", "#3d5fa6", { light: "#a9c4f6", deep: "#1f3670" });
/** The ribbons of light, from the green at the hem up to the violet. */
const LIGHTS = ["#66f0b4", "#5fd6d8", "#a58bff"] as const;

const LONG = 0.66;
const { front, side, far } = ARM_POSES.lumoth;
const sleeves = pairOfSleeves(
  {
    fabric: DUSK,
    ink: INK,
    ease: [2.4, 3, 4],
    cuff: { fabric: NIGHT, share: 0.18, line: LIGHTS[0] },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
const gown = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: DUSK,
    ink: INK,
    sewnOn: (_, on) =>
      line(on.level(161), NIGHT.base, 5) + line(on.level(158), LIGHTS[1], 1.3),
  });

const HEM = 146;
/** One curtain of light woven across the shawl, waving as an aurora does. */
const curtain = (
  on: Drape,
  from: number,
  to: number,
  v: number,
  turn: number,
) =>
  smooth(
    Array.from({ length: 13 }, (_, i): Pt => {
      const u = from + ((to - from) * i) / 12,
        { x, y } = on.spot(u, v + 2.2 * Math.sin(u * 5.4 + turn));
      return [x, y];
    }),
    false,
  );
const shawl = (k: Kit, dir: RedesignView) => {
  const on = capeOn(dir);
  const fringe = on
    .along(HEM + 1)
    .flatMap(([x, y], i, all): Pt[] => {
      const next = all[i + 1];
      return next
        ? [0, 0.33, 0.67].map((t): Pt => [
            x + (next[0] - x) * t,
            y + (next[1] - y) * t,
          ])
        : [[x, y]];
    })
    .map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}v5`)
    .join("");
  return (
    line(fringe, INK, 3.6) +
    line(fringe, NIGHT.light, 1.5) +
    openVest(k, dir, on, {
      cloth: NIGHT,
      hem: HEM,
      gap: [0.02, 0.3],
      sewnOn: (_, u0, u1) =>
        LIGHTS.map((color, i) => {
          const d = curtain(on, u0, u1, 141 - i * 8.4, i * 1.4);
          return (
            group(line(d, color, 7, 0.3), "translate(0 -2.4)") +
            line(d, color, 3) +
            line(d, "#ffffff", 0.9, 0.55)
          );
        }).join(""),
    })
  );
};
/** A small five-pointed star, soft at its tips. */
const star = (k: Kit) => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 5 : 10.4;
    return `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
  }).join("L");
  return (
    softGlow(k, "star", "#d8fff2", [0, 0, 20], 1) +
    path(
      `M${points}Z`,
      "#effffa",
      ` stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"`,
    ) +
    flat(
      "M0 0L0 -8.6L2.8 -3.8ZM0 0L8.2 -2.6L4.4 1.6ZM0 0L5 7L-.2 4.4Z",
      "#a8e8da",
      0.7,
    )
  );
};
const BAND = {
  head: "lumoth",
  brow: 68,
  nape: 77,
  tall: 6,
  thick: 0.6,
} as const;
const STAR = {
  down: "translate(100 62)",
  left: "translate(71 63) scale(.8 1)",
};
const headband = (k: Kit, dir: RedesignView) => {
  const edges = onSkull(BAND, dir);
  return (
    path(
      `${smooth(edges(0), false)}${smooth([...edges(1)].reverse(), false).replace("M", "L")}Z`,
      NIGHT.base,
      ` stroke="${INK}" stroke-width="1.8"`,
    ) +
    line(smooth(edges(0.45).slice(1, -1), false), LIGHTS[2], 1.7) +
    (dir === "up" ? "" : group(star(k), STAR[dir]))
  );
};

/** Lumoth "Aurora": it folded one northern night into a shawl, lights and all. */
export const AURORA: TailoredCostume = {
  whole: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      ...caped(
        dir,
        (k) => gown(k, dir),
        (k) => shawl(k, dir),
      ),
      flame: { keep: "", over: (k) => headband(k, dir) },
    };
  },
};
