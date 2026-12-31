/** How each mark over a raider's head is painted (world units). */
import type { DreamRune } from "../../../../../packages/shared/src/raid";
import {
  PLAQUE_STEP,
  arrowHead,
  arrowShaft,
  callTile,
  hiddenCoin,
  pip,
  plaqueBody,
  plaqueWidth,
  runeCoin,
  sleepZ,
} from "../../raid-cloud-deck-pieces";
import { mochiCoin } from "../../story/keepers/snoozaku-dream-pieces";
import type { PlaqueSign } from "../somnara-dream-marks";
import type { Ctx } from "../../raid-map-atlas";

export interface Look {
  /** Same name, same picture: painted again only when it changes. */
  name: string;
  w: number;
  h: number;
  /** Paints it round its middle. */
  paint(ctx: Ctx): void;
}

const INK = "#0c1b32";
const TAU = Math.PI * 2;
/** How far apart pips stand. */
const PIP_STEP = 14;

const at = (ctx: Ctx, x: number, y: number, paint: (ctx: Ctx) => void) => {
  ctx.save();
  ctx.translate(x, y);
  paint(ctx);
  ctx.restore();
};
const flatPip = (color: string) => (lit: boolean) => (ctx: Ctx) => {
  ctx.beginPath();
  ctx.arc(0, 0, 5.4, 0, TAU);
  ctx.fillStyle = lit ? color : INK;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = lit ? INK : color;
  ctx.stroke();
};
/** Each count's pips: Snoozaku's Drowsy, Inkpurr's curse, Tidelotl's bubble. */
const PIPS = {
  drowsy: pip,
  curse: flatPip("#b07bff"),
  bubble: flatPip("#ffd65b"),
};

/** `lit` of `of` pips in a row. */
export const pips = (
  kind: keyof typeof PIPS,
  lit: number,
  of: number,
): Look => ({
  name: `${kind}-${lit}/${of}`,
  w: PIP_STEP * of + 2,
  h: 16,
  paint(ctx) {
    for (let i = 0; i < of; i++)
      at(ctx, (i - (of - 1) / 2) * PIP_STEP, 0, PIPS[kind](i < lit));
  },
});

export const SLEEP: Look = {
  name: "sleep",
  w: 38,
  h: 34,
  paint(ctx) {
    at(ctx, -7, 5, sleepZ(1));
    at(ctx, 10, -9, sleepZ(0.55));
  },
};

/** The rune a raider called last, on its tile. */
export const call = (rune: DreamRune): Look => ({
  name: `call-${rune}`,
  w: 56,
  h: 58,
  paint(ctx) {
    at(ctx, 2, -4, callTile);
    at(ctx, 2, -4, runeCoin(rune, 13));
  },
});

/** A coin on the plaque: a story's dream has the mochi among its runes. */
const signCoin = (sign: PlaqueSign) =>
  sign === "hidden"
    ? hiddenCoin
    : sign === "mochi"
      ? mochiCoin
      : runeCoin(sign, 11);

/** The Dreamer's code, with the arrow over it when it is read backwards. */
export const plaque = (
  signs: readonly PlaqueSign[],
  backwards: boolean,
): Look => {
  const w = plaqueWidth(signs.length),
    down = backwards ? 7 : 0;
  return {
    name: `plaque-${signs.join("-")}${backwards ? "-back" : ""}`,
    w: w + 6,
    h: 46 + down * 2,
    paint(ctx) {
      at(ctx, 0, down, (c) => plaqueBody(c, w, 40, 10));
      signs.forEach((sign, i) =>
        at(
          ctx,
          (i - (signs.length - 1) / 2) * PLAQUE_STEP,
          down,
          signCoin(sign),
        ),
      );
      if (!backwards) return;
      at(ctx, 0, -down - 14, (c) => {
        c.scale((w - 20) / 4, 1);
        arrowShaft(c);
      });
      at(ctx, -w / 2 + 10, -down - 14, arrowHead);
    },
  };
};

/** Cragmuff's charge has this raider in its sights; `locked`: for good. */
export const prey = (locked: boolean): Look => ({
  name: locked ? "prey-locked" : "prey",
  w: 50,
  h: 50,
  paint(ctx) {
    const lines = () => {
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, TAU);
      ctx.moveTo(-23, 0);
      ctx.lineTo(23, 0);
      ctx.moveTo(0, -23);
      ctx.lineTo(0, 23);
      ctx.stroke();
    };
    // Ink under the color, so it reads on a pale court.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    lines();
    ctx.strokeStyle = ctx.fillStyle = locked ? "#ff4059" : "#ffd982";
    ctx.lineWidth = 3;
    lines();
    if (!locked) return;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, TAU);
    ctx.fill();
  },
});
