import { flat, line, smooth } from "../../../../champion-redesign/kit";
import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, SHIRT_HEM, sideOf } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";

import { edgeGlow } from "../props/soft-glow";
const INK = "#2d1106";
const BLACK = fabric("silk", "#262238", { light: "#8f88c4", deep: "#0c0a16" }),
  IVORY = fabric("silk", "#fff9ee", { light: "#ffffff", deep: "#b9a8bd" });
const CYAN = "#59f0ff",
  MAGENTA = "#ff4fd8";

/** Short in the sleeve: past the cuff its arms are bare, suckers and all. */
const SLEEVE: SleeveCut = {
  fabric: BLACK,
  ink: INK,
  ease: [2.6, 3.4, 2.2],
  cuff: { fabric: BLACK, share: 0.24, line: MAGENTA },
  crush: 0.6,
};
const LONG = 0.44;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const FRONT = onArm(REACH);
const arms = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: sleeved("near", onArm(NEAR_REACH), SLEEVE, "across"),
        armL: sleeved("far", onArm(FAR_REACH), SLEEVE, "under"),
      }
    : {
        armR: sleeved("r", FRONT, SLEEVE, "under"),
        armL: sleeved("l", otherArm(FRONT), SLEEVE, "under"),
      };

/** Where the keyboard goes round the hem, and how far down its black keys. */
const KEYS = { top: 146, foot: 158, black: 152.6, count: 21 };
const keyboard = (on: Drape) => {
  const { top, foot, black, count } = KEYS,
    step = 2 / count;
  const at = (u: number, v: number) => {
    const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  let gaps = "",
    blacks = "";
  for (let i = 1; i < count; i++) {
    const u = -1 + i * step,
      w = step * 0.3;
    gaps += `M${at(u, top)}L${at(u, foot)}`;
    // Twos and threes, as on every piano.
    if (![0, 3].includes(i % 7))
      blacks += `M${at(u - w, top)}L${at(u + w, top)}L${at(u + w, black)}L${at(u - w, black)}Z`;
  }
  return (
    flat(on.band(top, foot + 6), IVORY.base) +
    line(gaps, INK, 1, 0.75) +
    flat(blacks, BLACK.deep) +
    line(on.level(top), INK, 4) +
    line(on.level(top), CYAN, 2)
  );
};
/** A stand collar, open in a narrow V, lit along its edge. */
const COLLAR: Record<RedesignView, { shape: string; edge: string }> = {
  down: {
    shape:
      "M70 104L72 117Q84 123 97.6 126L93 104ZM130 104L128 117Q116 123 102.4 126L107 104Z",
    edge: "M94 108L97.6 126M106 108L102.4 126",
  },
  left: {
    shape:
      "M76 104L76.6 117L81 123L82 104ZM86 104L85 124Q106 124 127 115L124 104Z",
    edge: "M85.8 108L85 124",
  },
  up: {
    shape: "M71 104L72 118Q100 126 128 118L129 104Z",
    edge: "M72 118Q100 126 128 118",
  },
};
const jacket = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir),
    { shape, edge } = COLLAR[dir];
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: BLACK,
      ink: INK,
      backSeam: true,
      sewnOn: () =>
        keyboard(on) +
        (dir === "up"
          ? ""
          : line(smooth(on.down(c, 124, KEYS.top - 1), false), MAGENTA, 1.8)),
    }) +
    k.form(
      shape,
      clothFill(k, "stand", BLACK, [74, 106, 126, 122]),
      line(edge, CYAN, 5),
    )
  );
};

/** Clear over the top of the head, whole from every side. */
const RING = { x: 100, y: 22.6, wide: 27, deep: 6.2 };
const neonRing = (dir: RedesignView) => {
  const { y, wide, deep } = RING,
    x = dir === "left" ? 98 : RING.x;
  const arc = (over: 0 | 1) =>
    `M${x - wide} ${y}A${wide} ${deep} 0 0 ${over} ${x + wide} ${y}`;
  const ring = `${arc(1)}A${wide} ${deep} 0 0 1 ${x - wide} ${y}Z`;
  return (
    edgeGlow(ring, CYAN) +
    line(ring, INK, 6.6) +
    line(arc(1), "#2fb4d8", 4) +
    line(arc(0), CYAN, 4) +
    line(
      `M${x - wide * 0.8} ${y + deep * 0.6}A${wide} ${deep} 0 0 0 ${x + wide * 0.4} ${y + deep * 0.92}`,
      "#ffffff",
      1.6,
      0.95,
    )
  );
};

/**
 * Shadopus "Neon Octave": eight arms for eight notes, in a black jacket with a
 * keyboard round its hem and a ring of neon over its head.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: SHIRT_HEM },
  dress: ({ dir }) => ({
    ...arms(dir),
    body: { over: (k) => jacket(k, dir) },
    flame: { keep: "", over: () => neonRing(dir) },
  }),
};
