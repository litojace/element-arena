import { dot, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { sewn } from "../../drape";
import { foldedSleeves } from "../../folded-sleeves";
import { seam } from "../../folds";
import { lit } from "../../glow";
import { closeCap, type CloseCap } from "../../stars-stripes/props/close-cap";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { HEAL, INK, STEEL, TEAL, WHITE } from "./cloth";
import { wrapCoat } from "./coat";
import { emberFlask, firstAid } from "./kit-bag";

const sleeves = foldedSleeves({
  cut: {
    fabric: WHITE,
    ink: INK,
    ease: [2.6, 2.8, 3.4],
    cuff: { fabric: TEAL, share: 0.18, line: HEAL },
  },
  wrist: 0.64,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});
/** Its lamp, on a round mount at the brow. */
const lamp = (wide: number) =>
  group(
    dot(0, 0, 9, 8.6, INK) +
      dot(0, 0, 7.4, 7, STEEL.mid) +
      lit(
        dot(0, 0, 5.2, 4.9, "#f2fff0") +
          `<circle r="5" fill="none" stroke="${HEAL}" stroke-width="1.6"/>`,
        HEAL,
      ) +
      line("M-2.6 -.6Q-1.8 -3 .8 -3", "#ffffff", 1.5),
    `scale(${wide} 1)`,
  );
/** A soft surgical cap, its teal band tied behind. */
const CAP: CloseCap = {
  head: "pyranda",
  cloth: WHITE,
  brow: 64,
  nape: 71,
  top: 44,
  past: 1.8,
  full: 0.62,
  worn: (_, { rib, round }, dir) =>
    (dir === "left" ? [-0.4, 0.3, 0.8] : [-0.6, 0, 0.6])
      .map((u) => seam(rib(u), WHITE, 1.3))
      .join("") +
    line(round.level(62), INK, 9.4) +
    line(round.level(62), TEAL.base, 7) +
    line(round.level(60), TEAL.light, 1, 0.8) +
    (dir === "up"
      ? ""
      : sewn(lamp(1), round.spot(dir === "left" ? -0.66 : 0, 58))),
};
/** The two ends of its ties, where they are knotted. */
const ties = (dir: RedesignView) => {
  if (dir === "down") return "";
  const ends = "M0 0Q-5 6 -4 14M1 0Q5 6 7 13";
  return group(
    line(ends, INK, 6) +
      line(ends, TEAL.base, 3.6) +
      dot(0, 0, 4.4, 3.8, INK) +
      dot(0, 0, 2.9, 2.4, TEAL.light),
    dir === "up" ? "translate(100 69)" : "translate(139 69) rotate(-14)",
  );
};
const HELD: Record<RedesignView, string> = {
  down: "translate(100 141) scale(.94)",
  left: "translate(76 141) rotate(-6) scale(.88 .94)",
  up: "",
};
const flask = (k: Kit, dir: RedesignView) =>
  dir === "up" ? "" : slungProp("ember-flask", group(emberFlask(k), HELD[dir]));

/**
 * Pyranda "Cinder Medic": the crew's doctor, whose medicine is a warm ember.
 * The mark on its kit is a heart with a flame, never a cross.
 */
export const PYRANDA: TailoredCostume = {
  overTail: { hem: [159, 163], longer: 5 },
  earThrough: false,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, TEAL),
      ...sleeves(view),
      body: {
        ...(dir === "left" && { under: (k: Kit) => firstAid(k, dir) }),
        over: (k) =>
          wrapCoat(k, dir) +
          (dir === "up" ? firstAid(k, dir) : "") +
          flask(k, dir),
      },
      flame: { keep: "", over: (k) => closeCap(k, dir, CAP) + ties(dir) },
    };
  },
};
