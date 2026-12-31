import { dot, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { downAt, garment, SHIRT } from "../../alma-mexicana/garment";
import { stickInPaw, type HeldStick } from "../../alma-mexicana/held";
import { strawHat, type StrawHat } from "../../alma-mexicana/props/straw-hat";
import { softBow } from "../../bow";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { Kit, Piece, TailoredCostume, TailorView } from "../../types";
import { seat } from "../props/seat";
import { CREAM, GOLD, INK, NIGHT, PAW, PLUM, RED } from "./cloth";
import { saxophone } from "./saxophone";

const LONG = 0.7;
const { front, side } = ARM_POSES.auralynx;
/** Shirt sleeves held up by red garters. */
const sleeves = sleevesPawOut(
  {
    fabric: CREAM,
    ink: INK,
    ease: [2.8, 4, 4],
    cuff: { fabric: CREAM, share: 0.16, line: CREAM.deep },
    worn: (spots) => {
      const { x, y, half, dx, dy } = spots[6],
        w = half + 3;
      const d = `M${(x - dy * w).toFixed(1)} ${(y + dx * w).toFixed(1)}L${(x + dy * w).toFixed(1)} ${(y - dx * w).toFixed(1)}`;
      return line(d, RED.deep, 5) + line(d, RED.base, 3.2);
    },
  },
  { front, side, long: LONG },
);
/** The waistcoat's low opening on the shirt, and the chain of its watch. */
const opening = (k: Kit, on: Drape, dir: RedesignView) => {
  const x = dir === "left" ? 84 : 100,
    u = dir === "left" ? -0.5 : 0;
  const button = (v: number) => {
    const { x: bx, y } = on.spot(u + 0.08, v);
    return dot(bx, y, 2.4, 2.4, INK) + dot(bx, y - 0.2, 1.6, 1.6, GOLD.mid);
  };
  const chain = [-0.02, 0.2, 0.42].map((d) => on.spot(u + d, 146));
  const [a, b, c] = chain;
  const hung = `M${a.x} ${a.y}Q${b.x} ${b.y + 7} ${c.x} ${c.y - 1}`;
  return (
    path(
      `M${x - 17} 104L${x} 138L${x + 17} 104Z`,
      clothFill(k, "front", CREAM, [x - 14, 112, x + 12, 132]),
      ` stroke="${PLUM.deep}" stroke-width="1.6"`,
    ) +
    line(`M${x} 122V135M${x - 5} 116V126M${x + 5} 116V126`, CREAM.deep, 1) +
    line(`M${x - 18.6} 107L${x} 142L${x + 18.6} 107`, PLUM.light, 1.5) +
    seam(on.down(u, 141, 162), PLUM, 1.4) +
    [143.4, 149, 154.6].map(button).join("") +
    line(hung, INK, 3) +
    `<path d="${hung}" fill="none" stroke="${GOLD.mid}" stroke-width="1.7" stroke-dasharray="1.6 1"/>`
  );
};
/** Pinstripes down it, and at its back the buckled half belt. */
const waistcoat = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: PLUM,
    ink: INK,
    backSeam: true,
    woven: (_, on) =>
      line(
        [-0.9, -0.74, -0.58, -0.42, -0.26, 0.26, 0.42, 0.58, 0.74, 0.9]
          .map((u) => downAt(on, u, 106, 164))
          .join(""),
        "#f0b8f5",
        0.9,
        0.5,
      ),
    sewnOn: (kit, on) =>
      dir === "up"
        ? line(on.level(143, -0.5, 0.5), PLUM.deep, 6.6) +
          line(on.level(143, -0.5, 0.5), PLUM.base, 4.4) +
          sewn(
            path("M-4 -4H4V4H-4Z", GOLD.mid, ' stroke-width="1.6"') +
              line("M0 -2.4V2.4", INK, 1.5),
            on.spot(0, 143),
          )
        : opening(kit, on, dir),
  });
/** The strap round the neck that carries the horn. */
const STRAP: Record<RedesignView, string> = {
  down: "M86 110Q79 124 70 137",
  left: "M80 110Q75 124 68 135",
  up: "",
};
const strap = (dir: RedesignView) =>
  dir === "up"
    ? ""
    : line(STRAP[dir], INK, 4.6) + line(STRAP[dir], RED.base, 2.6);
const HAT: StrawHat = {
  head: "auralynx",
  straw: NIGHT,
  y: 66,
  brim: 13,
  crown: 24,
  cut: [0.7, 0.88],
  dome: 3,
  band: { cloth: RED, wide: 6 },
  plaited: false,
  // Pinched in front, a gold note in the band.
  worn: (_, on, dir) => {
    const u = dir === "left" ? -0.5 : 0;
    const { x, y } = on.spot(u, 45);
    return (
      line(
        `M${x - 5} ${y - 2}Q${x - 1} ${y + 5} ${x - 3} ${y + 11}M${x + 6} ${y - 2}Q${x + 3} ${y + 5} ${x + 4} ${y + 10}`,
        NIGHT.deep,
        2.4,
        0.8,
      ) +
      (dir === "up"
        ? ""
        : sewn(
            line("M-2.6 4V-5.4L4 -7.4V2.4", INK, 4.2) +
              line("M-2.6 4V-5.4L4 -7.4V2.4", GOLD.mid, 2) +
              dot(-4, 4.2, 3.5, 3, INK) +
              dot(-4, 4.2, 2.3, 1.8, GOLD.mid) +
              dot(2.6, 2.6, 3.5, 3, INK) +
              dot(2.6, 2.6, 2.3, 1.8, GOLD.mid),
            on.spot(dir === "left" ? -0.05 : 0.5, 59),
            0.95,
          ))
    );
  },
};
/** At its side, the horn's body in the fist. */
const HORN: Record<RedesignView, HeldStick> = {
  down: {
    foot: [63.5, 164],
    top: [48.5, 114],
    at: [58.9, 146],
    wrist: [68.5, 135],
  },
  left: {
    foot: [64.9, 162.2],
    top: [49.9, 114.2],
    at: [59.9, 145.2],
    wrist: [70.8, 135],
  },
  up: {
    foot: [136.5, 164],
    top: [151.5, 114],
    at: [141.1, 146],
    wrist: [131.5, 135],
  },
};
const horn = (view: TailorView) =>
  stickInPaw(
    "saxophone",
    PAW,
    (k, long) =>
      view.armsDir === "up"
        ? `<g transform="scale(-1 1)">${saxophone(k, long)}</g>`
        : saxophone(k, long),
    HORN,
  )(view);
const bow =
  (dir: RedesignView): Piece =>
  (k) =>
    dir === "up"
      ? ""
      : softBow(k, {
          cloth: RED,
          edge: RED.light,
          at: dir === "left" ? [84, 122] : [100, 122],
          size: dir === "left" ? 0.62 : 0.76,
          loops: dir === "left" ? [0.7, 0.95] : [1, 1],
        });

/**
 * Auralynx "Jazz Cat": a horn player of the night clubs, in shirt sleeves and
 * a pinstriped waistcoat, its golden saxophone at its side.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [158, 163], longer: 4 },
  bareWrists: true,
  earThrough: false,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, NIGHT),
      ...holding(sleeves(view), horn(view)),
      body: {
        over: (k) =>
          seat(k, dir, NIGHT) + waistcoat(k, dir) + strap(dir) + bow(dir)(k),
      },
      flame: { keep: "", over: (k) => strawHat(k, dir, HAT) },
    };
  },
};
