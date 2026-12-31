import { line, path, smooth } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { sewn } from "../drape";
import { fabric } from "../fabric";
import { cutTo, FRONT } from "../nova-vanguard/kit/cuts";
import type { Kit, TailoredCostume } from "../types";
import { PINK } from "./kit/cloth";
import { earmuffs } from "./kit/earmuffs";
import { drawnIn, puffed } from "./kit/puffed";
import { roundNeck } from "./kit/scarf";

const INK = "#2c4a6e";
const DOWN = fabric("cotton", "#8fd0f4", { light: "#e2f7ff", deep: "#3f7cb4" });
const VEST = cutTo({ hem: 151, wide: [31.6, 31] }),
  SEAMS = [113, 122.6, 132.2, 141.8, 151];

/** The zip's pull: a loop of cord. */
const pull =
  line("M0 0V4", INK, 3.4) +
  path(
    "M-2 3.4H2V8.4Q0 10 -2 8.4Z",
    PINK.base,
    ` stroke="${INK}" stroke-width="1.5"`,
  );
const vest = (k: Kit, dir: RedesignView) =>
  puffed(k, dir, {
    cut: VEST,
    cloth: DOWN,
    ink: INK,
    seams: SEAMS,
    swell: 1.5,
    worn: (_, on) => {
      const zip = smooth(on.down(FRONT[dir], 110, 156), false);
      return (
        SEAMS.slice(1, -1)
          .map((v) => drawnIn(on, DOWN, v))
          .join("") +
        line(on.level(150), DOWN.deep, 3, 0.6) +
        (dir === "up"
          ? ""
          : line(zip, DOWN.deep, 5) +
            line(zip, "#f4fbff", 2.6) +
            `<path d="${zip}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="butt" stroke-dasharray=".9 1.6"/>` +
            sewn(pull, on.spot(FRONT[dir], 122)))
      );
    },
  });
/** Its collar, as full of down as the rest. */
const collar = (dir: RedesignView) => {
  const round = roundNeck(dir, 0.6, 1);
  return (
    line(round, INK, 13.4) +
    line(round, DOWN.base, 9.6) +
    `<g transform="translate(0 2.6)">${line(round, DOWN.deep, 3.4, 0.5)}</g>` +
    `<g transform="translate(0 -2)">${line(round, DOWN.light, 2.4, 0.95)}</g>`
  );
};

/** Voltkit "Snowcap": a short quilted down vest, and earmuffs of real fleece. */
export const VOLTKIT: TailoredCostume = {
  overTail: { hem: [150, 156.2], longer: 10.2, level: true, rides: 5 },
  takesOff: ["scarf"],
  onShoulders: true,
  dress: ({ dir }) => ({
    body: {
      over: (k) => vest(k, dir) + (dir === "up" ? collar(dir) : ""),
    },
    // Round the neck, over the tops of its arms.
    ...(dir !== "up" && { shoulder: { over: () => collar(dir) } }),
    flame: {
      keep: "",
      over: (k) =>
        earmuffs(k, dir, {
          head: "voltkit",
          at: 78,
          top: 54,
          r: 10,
          back: 6,
          band: { cloth: PINK, wide: 6 },
          pad: { cloth: PINK, made: "fleece" },
          ink: INK,
        }),
    },
  }),
};
