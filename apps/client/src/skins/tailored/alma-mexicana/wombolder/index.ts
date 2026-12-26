import {
  dot,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { sewn, type Drape } from "../../drape";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { garment, SHIRT, sideOf } from "../garment";
import { skirt } from "../skirt";
import { COTTON, HIDE, INK, JADE, OCHRE, PALE, RED } from "./cloth";
import { helmet } from "./helmet";

/** Jade beads in rows round the neck. */
const collar = (on: Drape, dir: RedesignView) =>
  [113, 118.6, 124.2]
    .map((v, row) => {
      const count = 11 + row * 2;
      return Array.from({ length: count }, (_, i) => {
        const { x, y, narrow } = on.spot(-0.94 + (1.88 * i) / (count - 1), v);
        const r = row === 2 ? 3.5 : 3;
        const tone = (i + row) % 3 ? JADE.base : "#8ce8bd";
        return (
          dot(x, y, (r + 1) * Math.max(0.5, narrow), r + 1, INK) +
          dot(x, y, r * Math.max(0.5, narrow), r, tone) +
          dot(x - 0.8, y - 1, 0.8, 0.8, "#ffffff", 0.9)
        );
      }).join("");
    })
    .join("") +
  (dir === "up"
    ? ""
    : sewn(
        path(
          "M-6 -5H6V3Q6 9 0 9Q-6 9 -6 3Z",
          JADE.base,
          ' stroke-width="1.8"',
        ) +
          line("M-3 0Q0 -3 3 0M-2.6 4H2.6", JADE.deep, 1.3) +
          dot(-3.4, -2.6, 0.9, 0.9, "#ffffff"),
        on.spot(dir === "left" ? -0.46 : 0, 131),
      ));
/** Stepped figures in a row round it, woven in red. */
const steps = (on: Drape, v: number, count: number) =>
  Array.from({ length: count }, (_, i) =>
    sewn(
      line("M-4 2.4V0H-1.8V-2.4H1.8V0H4V2.4", RED, 1.7),
      on.spot(-0.86 + (1.72 * i) / (count - 1), v),
    ),
  ).join("");
/** The player's yoke: a thick padded hoop at the hips, quilted and corded. */
const yoke = (on: Drape, dir: RedesignView) => {
  const V = 146;
  return (
    line(on.level(V), INK, 17) +
    line(on.level(V), HIDE.base, 14) +
    line(on.level(V + 4), HIDE.deep, 5, 0.6) +
    line(on.level(V - 3.6), HIDE.light, 3, 0.85) +
    [-0.84, -0.6, -0.36, 0.36, 0.6, 0.84]
      .map((s) => {
        const p = on.spot(s, V),
          d = `M${p.x} ${p.y - 7}V${p.y + 7}`;
        return line(d, INK, 4.8) + line(d, PALE, 2.8);
      })
      .join("") +
    (dir === "up"
      ? ""
      : sewn(
          path(
            "M-9 -7Q0 -10 9 -7Q11 0 9 7Q0 10 -9 7Q-11 0 -9 -7Z",
            OCHRE.base,
            ' stroke-width="1.8"',
          ) +
            line("M-6.6 -5Q0 -7.4 6.6 -5", OCHRE.light, 1.3) +
            dot(0, 0.4, 4.6, 4.6, INK) +
            dot(0, 0.4, 3.4, 3.4, JADE.base) +
            dot(-1, -0.8, 1, 1, "#ffffff"),
          on.spot(dir === "left" ? -0.5 : 0, V),
        ))
  );
};
const clothes = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  return (
    skirt(k, dir, {
      cloth: OCHRE,
      waist: 148,
      hem: 165,
      flare: 7,
      sewnOn: (_, round) =>
        line(round.level(161.6), RED, 3.6) +
        line(round.level(157.8), PALE, 1.3),
    }) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: COTTON,
      ink: INK,
      sewnOn: (_, round) =>
        line(round.level(130.6), RED, 1.4) +
        steps(round, 134.6, 9) +
        line(round.level(138.2), RED, 1.4),
    }) +
    yoke(on, dir) +
    collar(on, dir)
  );
};
const { front, side, far } = ARM_POSES.wombolder;
const sleeves = pairOfSleeves(
  {
    fabric: COTTON,
    ink: INK,
    ease: [2.6, 3.2, 4.4],
    cuff: {
      fabric: { ...COTTON, base: RED, light: "#ff8a70", deep: "#7c1c1c" },
      share: 0.2,
      line: PALE,
    },
  },
  {
    front: endingAt(front, 0.54),
    near: endingAt(side, 0.54),
    far: endingAt(far, 0.54),
  },
);
/** A solid ball of rubber, wound from strips. */
const ball = () =>
  dot(0, 0, 13, 13, INK) +
  dot(0, 0, 11.4, 11.4, "#4a3a44") +
  dot(-2.4, -3, 7.6, 7, "#75606c") +
  line(
    "M-10 -3Q0 -9 10 -3M-10.6 3Q0 -2 10.6 3M-4 -10Q2 0 -3 10.6",
    "#2c2029",
    1.6,
    0.8,
  ) +
  dot(-4.6, -6, 2.2, 1.7, "#ffffff", 0.8);
const BALL: Record<RedesignView, Pt> = {
  down: [49, 153],
  left: [57, 149],
  up: [151.6, 153],
};
const carried = ({ armsDir, arms }: TailorView) =>
  arms === "raised"
    ? {}
    : {
        [armsDir === "up" ? "armR" : "armL"]: {
          under: () =>
            heldUp(
              slungProp(
                "ball",
                group(ball(), `translate(${BALL[armsDir].join(" ")})`),
              ),
            ),
        },
      };
/**
 * Wombolder "Olmeca": a player of the oldest ball game, in a helmet like the
 * great stone heads', a hip yoke and beads of jade.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => ({
    ...holding(sleeves(view), carried(view)),
    body: { over: (k) => clothes(k, view.dir) },
    // On the head, so the ears stand out past it.
    head: { over: (k) => helmet(k, view.dir) },
    flame: { keep: "" },
  }),
};
