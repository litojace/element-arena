import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { downAt, garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { fabric } from "../../fabric";
import { foldedSleeves } from "../../folded-sleeves";
import { seam } from "../../folds";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { belt } from "../props/belt";
import { capBill } from "../props/cap-bill";
import { capPlaces, closeCap, type CloseCap } from "../props/close-cap";
import { frontOf } from "../props/open-vest";
import { seat } from "../props/seat";
import { star } from "../props/star";

const INK = "#0e1a39";
const JERSEY = fabric("cotton", "#fdfaf2", {
    light: "#ffffff",
    deep: "#a9adc6",
  }),
  NAVY = fabric("cotton", "#22397e", { light: "#7f9cf0", deep: "#101c47" }),
  RED = fabric("cotton", "#dc2f45", { light: "#ff9a8c", deep: "#7c0f27" });
const MITT = { lit: "#e8a463", mid: "#b8692c", deep: "#6e3514" };
const PIN = "#4a5fae";

/** Pinstripes down the jersey. */
const STRIPES = [-0.9, -0.72, -0.54, -0.36, -0.18, 0.18, 0.36, 0.54, 0.72, 0.9];
const jersey = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  return garment(k, dir, {
    cut: SHIRT,
    cloth: JERSEY,
    ink: INK,
    woven: () =>
      line(
        STRIPES.map((u) => downAt(on, u, 104, 152)).join(""),
        PIN,
        1.1,
        0.75,
      ),
    sewnOn: () =>
      (dir === "up"
        ? sewn(flat(star(10.4), INK) + flat(star(8), RED.base), on.spot(0, 131))
        : [-0.09, 0.09]
            .map((du) =>
              line(smooth(on.down(c + du, 108, 150), false), NAVY.base, 1.5),
            )
            .join("") + seam(on.down(c, 118, 150), JERSEY, 1.2)) +
      belt(on, dir, {
        v: 151,
        wide: 4.6,
        leather: NAVY,
        ink: INK,
        below: { fill: JERSEY.base, to: 166 },
        buckle: path("M-4 -3.4H4V3.4H-4Z", "#ffc53a", ' stroke-width="1.6"'),
      }),
  });
};
/** A round neck, bound in navy. */
const neck = (dir: RedesignView) => {
  const d =
    dir === "left" ? "M75 112Q100 125 126 112" : "M72 112Q100 126 128 112";
  return line(d, INK, 7.4) + line(d, NAVY.base, 4.6) + line(d, RED.base, 1.4);
};
/** The leather glove open toward the viewer, the ball deep in its web. */
const glove = () => {
  const ball = "#fffdf6";
  return (
    path(
      "M-12 13Q-17.6 5 -16.4 -5Q-17 -13 -12.4 -13.6Q-9.6 -19.4 -5 -17Q-1.6 -21.6 2.8 -17.8Q8 -20.6 10 -14.6Q15.6 -15 15.4 -6Q17.6 4 11.6 13Q0 18.6 -12 13Z",
      MITT.mid,
    ) +
    line(
      "M-11 -11L-8 -2M-4 -15L-3 -6M3.4 -15.6L3 -6M10 -12L7.6 -2",
      MITT.deep,
      1.5,
    ) +
    line("M-13.6 3Q-13.6 8 -10 11.4", MITT.lit, 2) +
    flat("M-10 2Q0 -8 10 2Q9 12 0 13Q-9 12 -10 2Z", MITT.deep, 0.75) +
    dot(0, 0, 9.4, 9.4, INK) +
    dot(0, 0, 7.6, 7.6, ball) +
    `<path d="M-5.4 -5.2Q-1.4 0 -5.4 5.2M5.4 -5.2Q1.4 0 5.4 5.2" fill="none" stroke="${RED.base}" stroke-width="1.3" stroke-dasharray="1.6 .9"/>` +
    line("M-3 -5.4Q-.6 -6.6 2 -6", "#ffffff", 1.4) +
    // The lacing of its web, over the ball's foot.
    path(
      "M-10.4 6.6Q0 11 10.4 6.6L9.4 12.6Q0 17 -9.4 12.6Z",
      MITT.mid,
      ' stroke-width="1.8"',
    ) +
    line(
      "M-7 8.6L-5 13.4M-2.4 9.8L-1.6 14.6M2.4 9.8L1.6 14.6M7 8.6L5 13.4",
      MITT.lit,
      1.2,
    )
  );
};
const HELD: Record<RedesignView, string> = {
  down: "translate(100 140) scale(.94)",
  left: "translate(76 140) rotate(-6) scale(.88 .94)",
  up: "",
};
const sleeves = foldedSleeves({
  cut: {
    fabric: JERSEY,
    ink: INK,
    ease: [2.6, 2.6, 3],
    worn: (spots) =>
      [-0.5, 0, 0.5]
        .map((s) =>
          line(
            smooth(
              spots.map(({ x, y, half, dx, dy }) => [
                x - dy * half * s,
                y + dx * half * s,
              ]),
              false,
            ),
            PIN,
            1.1,
            0.75,
          ),
        )
        .join(""),
    cuff: { fabric: NAVY, share: 0.16, line: RED.base },
  },
  wrist: 0.62,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});
const CAP: CloseCap = {
  head: "pyranda",
  cloth: NAVY,
  brow: 64,
  nape: 70,
  top: 46,
  past: 1.8,
  worn: (_, { rib, round }, dir) =>
    (dir === "left" ? [-0.55, 0.1, 0.7] : [-0.6, 0, 0.6])
      .map((u) => seam(rib(u), NAVY, 1.3))
      .join("") +
    (dir === "up"
      ? ""
      : sewn(
          flat(star(7.4), INK) + flat(star(5.8), "#ffffff"),
          round.spot(dir === "left" ? -0.62 : 0, 57),
        )),
};
const cap = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, CAP) +
  capBill(k, dir, capPlaces(dir, CAP), { cloth: RED, long: 19 }) +
  // The button at the top.
  dot(dir === "left" ? 98 : 100, 46, 3.4, 2.4, INK) +
  dot(dir === "left" ? 98 : 100, 45.8, 2, 1.3, RED.base);

/**
 * Pyranda "Ace Pitcher": the ace of a team of our own, in pinstripes, the ball
 * already in the glove.
 */
export const PYRANDA: TailoredCostume = {
  overTail: { hem: [157, 162], longer: 6 },
  earThrough: false,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, JERSEY),
      ...sleeves(view),
      body: {
        over: (k) =>
          seat(k, dir, JERSEY) +
          jersey(k, dir) +
          neck(dir) +
          (dir === "up" ? "" : group(glove(), HELD[dir])),
      },
      flame: { keep: "", over: (k) => cap(k, dir) },
    };
  },
};
