import { flat } from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import { EMBER } from "./cloth";

/** The medics' own mark, about (0, 0): a heart whose top is a flame. */
const HEART =
  "M0 1Q-1 .3 -.92 -.3Q-.8 -.8 -.36 -.7Q-.5 -1.2 .1 -1.5Q.02 -1.1 .34 -.86Q.5 -.72 .52 -.62Q.9 -.66 .94 -.24Q.96 .36 0 1Z";
const sized = (d: string, r: number) =>
  d.replace(/-?\d*\.?\d+/g, (v) => `${+(Number(v) * r).toFixed(2)}`);
export const flameHeart = (r: number, color: string = EMBER.deep) =>
  lit(
    flat(sized(HEART, r), color) +
      `<g transform="translate(0 ${(r * 0.12).toFixed(2)}) scale(.52)">${flat(sized(HEART, r), EMBER.lit)}</g>`,
    EMBER.mid,
  );
