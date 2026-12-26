// The colors of every fire, and whose it is.
import { mixColour } from "../animation/colour-cycle";
import type { Burns } from "./shapes";

export interface FireTones {
  /** How it burns: which sheet it is drawn from. */
  burns: Burns;
  ink: number;
  deep: number;
  body: number;
  gold: number;
  pale: number;
}
/** Cindrake's. */
export const FIRE: FireTones = {
  burns: "molten",
  ink: 0x5a1208,
  deep: 0xd8391a,
  body: 0xff7a22,
  gold: 0xffc23c,
  pale: 0xfff0b0,
};
/** Pyranda's: charcoal, a shade redder. */
export const COALS: FireTones = {
  burns: "coals",
  ink: 0x4f100a,
  deep: 0xc93018,
  body: 0xff6a20,
  gold: 0xffb636,
  pale: 0xffeba6,
};

/** A warm one burns as its owner's does, a skin's
 * cold one in its own tones. */
const toned = (color: number, burns: Burns): FireTones =>
  color >> 16 > (color & 0xff) * 1.4
    ? burns === "coals"
      ? COALS
      : { ...FIRE, burns }
    : {
        burns,
        ink: mixColour(color, 0x120818, 0.78),
        deep: mixColour(color, 0x1c0c30, 0.42),
        body: color,
        gold: mixColour(color, 0xffffff, 0.5),
        pale: mixColour(color, 0xffffff, 0.86),
      };

/** One for each color, as its flames ask for it every frame. */
const known = new Map<string, FireTones>();
/** The fire of `burns` in a fighter's color. */
export function fireTones(color: number, burns: Burns) {
  const key = `${burns} ${color}`;
  let tones = known.get(key);
  if (!tones) known.set(key, (tones = toned(color, burns)));
  return tones;
}
