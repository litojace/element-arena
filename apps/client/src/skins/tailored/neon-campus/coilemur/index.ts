import { edgeOn, roundShape } from "../../props/edge-on";
import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { flapOverTail } from "../../over-tail/flap";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { browBand } from "../props/brow-band";
import { dungarees } from "../props/dungarees";
import { inked } from "../props/inked";
import { shirtCollar } from "../props/shirt-collar";
import { BRASS, DENIM, INK, SIGNAL, STEEL, STRAP, WORK_SHIRT } from "./cloth";
import { heldRobot } from "./robot";
import { softLight } from "../props/soft-light";

const { front, side } = ARM_POSES.coilemur;
/** Turned up above the coils it wears on its arms. */
const sleeves = sleevesPawOut(
  {
    fabric: WORK_SHIRT,
    ink: INK,
    ease: [2.6, 3, 3.4],
    cuff: { fabric: WORK_SHIRT, share: 0.3, line: WORK_SHIRT.light },
  },
  { front, side, long: 0.4 },
);
/** The bib's pocket, a spanner and a pencil in it. */
const pocket =
  line("M-3 -4V-8.6", INK, 4.4) +
  line("M-3 -4V-8.6", STEEL.mid, 2.2) +
  `<path d="M-6 -11.6A3.4 3.4 0 1 0 0 -11.6" fill="none" stroke="${INK}" stroke-width="4.4"/>` +
  `<path d="M-6 -11.6A3.4 3.4 0 1 0 0 -11.6" fill="none" stroke="${STEEL.mid}" stroke-width="2.2"/>` +
  line("M4 -4V-10", INK, 4.4) +
  line("M4 -4V-10", SIGNAL, 2.4) +
  inked(path("M-8 -4.6H8V5Q0 8.4 -8 5Z", DENIM.base), DENIM.deep) +
  line("M-7 -2H7", DENIM.light, 1.1);
/** The dungarees' seat, buttoned on: a drop seat, top-stitched. */
const SEAT_POCKET = flapOverTail({
  top: 150,
  out: [81.6, 152.4],
  foot: 165.4,
  wide: [18.4, 19],
  cut: "round",
  cloth: DENIM,
  worn: (_, on, edge) =>
    line(edge, DENIM.light, 4.4, 0.35) +
    `<path d="${edge}" fill="none" stroke="#ffd08a" stroke-width="5.6" stroke-dasharray="2.6 2"/>` +
    line(edge, DENIM.base, 3.6) +
    line(on.level(157.4, -0.66, 0.66), DENIM.deep, 1.6),
  hungBy: () =>
    [86, 114]
      .map((x) => dot(x, 154.4, 3, 3, INK) + dot(x, 154.4, 1.9, 1.9, BRASS))
      .join(""),
});
const clothes = (k: Kit, dir: RedesignView) =>
  seat(k, dir, DENIM) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: WORK_SHIRT,
    ink: INK,
    sewnOn: (kit, on) =>
      dungarees(kit, on, dir, {
        cloth: DENIM,
        thread: "#ffd08a",
        button: BRASS,
      }) + (dir === "up" ? "" : sewn(pocket, on.spot(frontOf(dir), 143))),
  }) +
  shirtCollar(k, dir, WORK_SHIRT);
/** The top of its head, which hides the antenna's foot from behind. */
const SKULL = 52;
/** The steel plate that holds the antenna's foot. */
const plate =
  dot(0, 0, 7, 7, INK) +
  dot(0, 0, 5.4, 5.4, STEEL.mid) +
  flat("M-5 -1Q-4 -5 0 -5.2Q-2.6 -2 -5 -1Z", STEEL.lit) +
  dot(0, 0, 2.4, 2.4, INK) +
  dot(0, 0, 1.4, 1.4, BRASS);
/** Up from the band over its brow: a spring with a signal lamp at the end. */
const antenna = (
  k: Kit,
  x: number,
  y: number,
  tall: number,
  base?: "facing" | "edge-on",
) => {
  const top = y - tall,
    foot = base ? y : SKULL;
  const spring = Array.from({ length: 5 }, (_, i) => {
    const at = y - 8 - i * 2.6;
    return `M${x - 3} ${at}L${x + 3} ${at - 1.6}`;
  }).join("");
  return (
    softLight(k, [x, top - 3, 15], "#ff8f80") +
    line(`M${x} ${foot}V${top}`, INK, 4.4) +
    line(`M${x} ${foot}V${top}`, STEEL.mid, 2.2) +
    line(spring, INK, 3.6) +
    line(spring, STEEL.mid, 1.7) +
    dot(x, top - 3, 5.2, 5.2, INK) +
    dot(x, top - 3, 3.9, 3.9, SIGNAL) +
    dot(x - 1.2, top - 4.4, 1.2, 1.2, "#ffffff") +
    (base === "edge-on"
      ? edgeOn(
          { at: [x - 0.6, y + 1], turn: 32 },
          {
            shape: roundShape(6.2),
            wall: STEEL.deep,
            face: plate,
            deep: 2.4,
            wide: 0.5,
          },
        )
      : base
        ? group(plate, `translate(${x} ${y})`)
        : "")
  );
};
const headband = (k: Kit, dir: RedesignView) => {
  const band = browBand(k, dir, {
    head: "coilemur",
    brow: 67,
    nape: 72,
    tall: 6.6,
    thick: 1.2,
    cloth: STRAP,
    stripes: [[0.5, SIGNAL, 1.4]],
  });
  return dir === "up"
    ? band
    : band +
        (dir === "left"
          ? antenna(k, 65, 64, 30, "edge-on")
          : antenna(k, 100, 65, 31, "facing"));
};

/**
 * Coilemur "Robotics Whiz": dungarees with the tools still in the pocket, an
 * antenna over the brow and the little robot it built on its palm.
 */
export const COILEMUR: TailoredCostume = {
  overTail: SEAT_POCKET,
  earThrough: false,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, DENIM),
      ...holding(sleeves(view), heldRobot(view)),
      body: { over: (k) => clothes(k, dir) },
      flame: {
        keep: "",
        over: (k) => headband(k, dir),
        // From behind only its end is seen, over the skull.
        ...(dir === "up" && {
          under: (k: Kit) => antenna(k, 100, 65, 31),
        }),
      },
    };
  },
};
