import { flat, group, line } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { MALLET, malletInPaw } from "../../own-mallet";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { star } from "../../stars-stripes/props/star";
import { trousersOf } from "../../trousers";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { openHelmet } from "../props/open-helmet";
import { raceSuit, SUIT } from "../props/race-suit";
import { softGlow } from "../props/soft-glow";

const INK = "#472868";
const PINK = fabric("cotton", "#ff6fae", { light: "#ffd0e6", deep: "#b83a86" }),
  WHITE = fabric("cotton", "#fffaff", { light: "#ffffff", deep: "#c3aede" });
const PAW = { lit: "#fffdff", mid: "#d2aeff", deep: "#ba92ff", ink: INK };

const { front, hold, holdSide } = ARM_POSES.astrabun;
const LONG = 0.66,
  /** On the arm with the mallet: the paw closes on it below the cuff. */
  HOLDING = 0.54;
const sleeves = pairOfSleeves(
  {
    fabric: PINK,
    ink: INK,
    ease: [2.6, 2.8, 3],
    cuff: { fabric: WHITE, share: 0.18, line: PINK.deep },
  },
  {
    front: endingAt(hold!, HOLDING),
    left: endingAt(front, LONG),
    near: endingAt(holdSide!, LONG),
  },
);
/** Its own mallet stays in its paw, whichever way it is seen. */
const arms = (view: TailorView): TailoredLayers => {
  const worn = sleeves(view);
  if (view.arms === "raised" || view.dir === "left") return worn;
  if (view.dir === "up")
    return {
      ...worn,
      armR: { ...worn.armR, keep: `${worn.armR?.keep ?? ""}${MALLET}` },
    };
  const paw = malletInPaw({
    fur: PAW,
    ink: INK,
    wood: { base: "#a8682f", ink: "#3b2412" },
    at: [139, 147.8],
    lean: 22,
    wrist: [137, 137.4],
    handle: [
      [147, 132],
      [133.7, 164.6],
    ],
  });
  return {
    ...worn,
    armR: {
      ...paw,
      over: (k) => (worn.armR?.over?.(k) ?? "") + (paw.over?.(k) ?? ""),
    },
  };
};

/** A kart driver's rib guard: padded white ribs strapped round the body. */
const RIBS = { from: 123, to: 147 };
const guard = (on: Drape, dir: RedesignView) => {
  const { from, to } = RIBS;
  const middle = (from + to) / 2;
  const star5 = (size: number, color: string) => flat(star(size), color);
  return (
    flat(on.band(from, to), WHITE.base) +
    [from + 8, from + 16]
      .map(
        (v) =>
          line(on.level(v + 1.4), "#ffffff", 2) +
          line(on.level(v), WHITE.deep, 2),
      )
      .join("") +
    line(on.level(to - 1.6), WHITE.deep, 3, 0.7) +
    line(on.level(from) + on.level(to), INK, 1.9) +
    (dir === "up"
      ? // Two straps with their buckles.
        [from + 6, from + 18]
          .map(
            (v) =>
              line(on.level(v, -0.5, 0.5), INK, 6) +
              line(on.level(v, -0.5, 0.5), PINK.base, 3.8) +
              sewn(
                flat("M-4 -4H4V4H-4Z", INK) +
                  flat("M-2.4 -2.4H2.4V2.4H-2.4Z", "#fff0b0"),
                on.spot(0, v),
              ),
          )
          .join("")
      : sewn(
          star5(9.4, INK) + star5(7.4, PINK.base),
          on.spot(dir === "left" ? -0.5 : 0, middle),
        ))
  );
};
const suit = (k: Kit, dir: RedesignView) =>
  raceSuit(k, dir, {
    cloth: PINK,
    collar: WHITE,
    ink: INK,
    sewnOn: () => guard(SUIT.on[dir === "left" ? "side" : "front"], dir),
  });

/** The one big star, painted on the front and on the back of the shell. */
const STARS: Record<
  RedesignView,
  readonly (readonly [x: number, y: number, size: number, wide: number])[]
> = {
  down: [[100, 53.4, 9.4, 1.1]],
  left: [
    [73, 57, 8.6, 0.7],
    [128, 82, 14, 0.9],
  ],
  up: [[100, 76, 25, 1]],
};
const painted = (k: Kit, dir: RedesignView) =>
  STARS[dir]
    .map(([x, y, size, wide], i) =>
      group(
        softGlow(k, `star${i}`, "#fff6c8", [0, 0, size * 1.9]) +
          flat(star(size + 2.4, 0.5), INK) +
          flat(star(size, 0.5), "#ffffff"),
        `translate(${x} ${y}) scale(${wide} 1)`,
      ),
    )
    .join("");
const helmet = (k: Kit, dir: RedesignView) =>
  openHelmet(k, dir, {
    shell: { lit: "#ffc4e0", base: PINK.base, deep: "#c04590" },
    ink: INK,
    rim: WHITE.base,
    painted: () => painted(k, dir),
  });

/**
 * Astrabun "Kart Star": small kart, big star, and a mallet for a wheel that
 * will not come off.
 */
export const ASTRABUN: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, PINK),
      ...arms(view),
      body: { over: (k) => suit(k, dir) },
      flame: { keep: "", over: (k) => helmet(k, dir) },
    };
  },
};
