import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { clothFill, fabric } from "../../fabric";
import { foldedSleeves } from "../../folded-sleeves";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { raceSuit, SUIT, zipFlap } from "../props/race-suit";
import { softGlow } from "../props/soft-glow";

const INK = "#571f14";
const BRICK = fabric("cotton", "#c8402f", {
    light: "#ff9a78",
    deep: "#7e1d1c",
  }),
  CREAM = fabric("cotton", "#f8ecc4", { light: "#ffffff", deep: "#c2a26c" });
const STEEL = "#6b4a44";

const overall = (k: Kit, dir: RedesignView) => {
  const on = SUIT.on[dir === "left" ? "side" : "front"];
  return raceSuit(k, dir, {
    cloth: BRICK,
    collar: CREAM,
    ink: INK,
    sewnOn: () =>
      flat(on.band(100, 126), CREAM.base) +
      line(on.level(126.4), BRICK.deep, 1.8) +
      zipFlap(on, dir, BRICK, [128, 164]) +
      (dir === "up"
        ? // Gathered at the waist behind, as an overall is.
          line(on.level(147), BRICK.deep, 6) +
          `<path d="${on.level(147)}" fill="none" stroke="${BRICK.base}" stroke-width="4.4" stroke-dasharray="2.4 1.4"/>`
        : ""),
  });
};
const sleeves = foldedSleeves({
  cut: {
    fabric: BRICK,
    ink: INK,
    ease: [2.6, 2.8, 3],
    cuff: { fabric: CREAM, share: 0.18, line: BRICK.deep },
  },
  wrist: 0.62,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});

/** Ear defenders: a sprung band over the crown, a padded cup on each ear hole. */
const cup = (
  k: Kit,
  name: string,
  [x, y]: readonly [number, number],
  wide: number,
) =>
  group(
    k.form(
      "M-9 -9Q0 -14 9 -9Q12 0 8.6 10Q0 14.6 -8.6 10Q-12 0 -9 -9Z",
      clothFill(k, name, CREAM, [-9, -10, 9, 11]),
      dot(0, 0.4, 6.4, 7.6, INK) +
        dot(0, 0.4, 4.8, 6, BRICK.base) +
        line("M-6.6 -7.4Q-8.4 -2 -7 4", "#ffffff", 1.8, 0.95),
    ),
    `translate(${x} ${y}) scale(${wide} 1)`,
  );
const BAND = {
  face: "M55.6 80C55 63 73 52.4 100 52.4C127 52.4 145 63 144.4 80",
  left: "M102.6 82Q103 66 99 52.6",
};
const defenders = (k: Kit, dir: RedesignView) => {
  const d = dir === "left" ? BAND.left : BAND.face;
  return (
    line(d, INK, 7.4) +
    line(d, STEEL, 4.6) +
    line(d, "#b98d7c", 1.3, 0.9) +
    (dir === "left"
      ? cup(k, "near", [102, 91], 0.94)
      : cup(k, "cupl", [54.6, 86], 0.62) + cup(k, "cupr", [145.4, 86], 0.62))
  );
};

/** A round paddle for the pit lane, red with a white bar: stop here. */
const BOARD = { r: 15 };
const paddle = (k: Kit) => {
  const { r } = BOARD;
  return (
    softGlow(k, "board", "#ffb49a", [0, 0, r + 6.5], 0.8) +
    line(`M0 ${r - 3}V32`, INK, 7.6) +
    line(`M0 ${r - 3}V31.6`, "#d9a566", 4.6) +
    line(`M-1.2 ${r}V30`, "#ffdfae", 1.4) +
    dot(0, 0, r + 1.1, r + 1.1, INK) +
    dot(0, 0, r - 0.8, r - 0.8, CREAM.base) +
    dot(
      0,
      0,
      r - 3.8,
      r - 3.8,
      k.linear(
        "board",
        [-10, -11, 10, 11],
        [
          [0, "#f4604a"],
          [1, "#b8261f"],
        ],
      ),
    ) +
    line("M-6.6 0.4H6.6", "#8e1a18", 6) +
    line("M-6.6 0H6.6", "#fffaf0", 5) +
    line(
      smooth(
        [
          [-9.6, -3.6],
          [-7, -7.6],
          [-2.8, -10],
        ],
        false,
      ),
      "#ffd0c0",
      1.5,
      0.85,
    )
  );
};
const HELD: Record<"down" | "left", string> = {
  down: "translate(100 135)",
  left: "translate(77 134) rotate(-7) scale(.86 1)",
};
/** In the near paw, which stays on it when the other one waves. */
const board = (dir: "down" | "left") => (k: Kit) =>
  heldUp(slungProp("board", group(paddle(k), HELD[dir])));

/** The radio clipped to the belt behind. */
const radio = () =>
  group(
    line("M4 -7V-15", INK, 3.6) +
      line("M4 -7V-14.6", STEEL, 1.6) +
      path("M-6.4 -8H6.4V8Q0 9.6 -6.4 8Z", STEEL, ' stroke-width="1.8"') +
      line("M-3.4 -4H3.4M-3.4 -1.4H3.4M-3.4 1.2H3.4", "#e8b8a0", 1.2) +
      dot(-2.6, 4.8, 1.3, 1.3, "#ffd86a"),
    "translate(112 146)",
  );

/**
 * Pyranda "Pit Crew Chief": the one who says stop, and when to go, with its
 * paddle hugged to the belly.
 */
export const PYRANDA: TailoredCostume = {
  overTail: { hem: [157, 162], longer: 6 },
  heldOff: true,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...trousersOf(dir, BRICK),
      ...worn,
      ...(dir !== "up" && {
        armR: {
          ...worn.armR,
          under: (k: Kit) => board(dir)(k) + (worn.armR?.under?.(k) ?? ""),
        },
      }),
      body: {
        over: (k) => overall(k, dir) + (dir === "up" ? radio() : ""),
      },
      flame: { over: (k) => defenders(k, dir) },
    };
  },
};
