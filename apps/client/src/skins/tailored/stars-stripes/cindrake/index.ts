import { line, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { ASIDE, leanOf, stickInPaw } from "../../alma-mexicana/held";
import { clothFill } from "../../fabric";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { checks } from "../props/checks";
import { DENIM, FLAME, INK, LEATHER, PAW, TEE } from "./cloth";
import { lenses, strap } from "./goggles";
import { jacket } from "./jacket";

const LONG = 0.72;
const { front, left, side, far } = ARM_POSES.cindrake;
const sleeves = pairOfSleeves(
  {
    fabric: LEATHER,
    ink: INK,
    ease: [3, 3.4, 3.4],
    cuff: { fabric: { ...LEATHER, base: "#4a4358" }, share: 0.16 },
  },
  {
    front: endingAt(front, LONG),
    left: endingAt(left, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/**
 * The race flag, hanging limp: its hoist along the stick, the rest falling
 * straight down from the stick's top, `lean` being how the stick leans.
 */
const flagOn = (k: Kit, long: number, lean: number) => {
  const a = (lean * Math.PI) / 180,
    way = Math.sign(lean),
    hoist = 25;
  // Upright again, from the stick's top.
  const at = (s: number, t: number): Pt => [
    -Math.sin(a) * hoist * t * (1 - s) +
      way * (s * 17 + Math.sin(s * Math.PI * 2) * 1.2),
    Math.cos(a) * hoist * t +
      s * (6 + 12 * t) +
      Math.sin(s * Math.PI * 2) * 1.6 * t,
  ];
  const p = (s: number, t: number) =>
    at(s, t)
      .map((v) => v.toFixed(1))
      .join(" ");
  const run = (t: number, back = false) =>
    [0.2, 0.4, 0.6, 0.8, 1].map((s) => `L${p(back ? 1 - s : s, t)}`).join("");
  const cloth = k.form(
    `M${p(0, 0)}${run(0)}L${p(1, 1)}${run(1, true)}Z`,
    clothFill(k, "flag", TEE, [way * 18, 0, 0, 34]),
    checks(at, 5, 5, "#262130") +
      [0.3, 0.72]
        .map((s) =>
          line(`M${p(s, 0)}L${p(s, 0.5)}L${p(s, 1)}`, "#5a4a66", 3.4, 0.28),
        )
        .join(""),
  );
  const stick = `M0 0V${-long}`;
  return (
    line(stick, INK, 5.8) +
    line(stick, "#c98645", 3.4) +
    line(`M-.8 0V${-long + 2}`, "#ffdca0", 1) +
    `<g transform="translate(0 ${-long + 1}) rotate(${(-lean).toFixed(1)})">${cloth}</g>` +
    `<circle cy="${-long}" r="3.6" fill="${INK}"/><circle cy="${-long}" r="2.4" fill="${FLAME.hot}"/>`
  );
};
const flag = (view: TailorView) =>
  stickInPaw("flag", PAW, (k, long) =>
    flagOn(k, long, leanOf(ASIDE[view.armsDir])),
  )(view);

/**
 * Cindrake "Hot-Rod Racer": a drag racer of the fifties, flames painted up
 * its leather jacket and the checkered flag in its fist.
 */
export const CINDRAKE: TailoredCostume = {
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, DENIM),
      ...holding(sleeves(view), flag(view)),
      body: { over: (k) => jacket(k, dir) },
      // In profile the flame rises behind the head: they are before both. From
      // the front the hat layer keeps them still while the flame burns.
      head: {
        over: (k) => strap(dir) + (dir === "left" ? lenses(k, dir) : ""),
      },
      ...(dir === "down" && { hat: { over: (k: Kit) => lenses(k, dir) } }),
    };
  },
};
