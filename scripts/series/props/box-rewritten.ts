/** The number on the box is rubbed off and another one written, with a stub of
 *  chalk that is always where the line ends. */
import { put } from "../engine/paint";
import { clamp, mix } from "../engine/time";
import { CHALK, chalkOn, digitsOf, layerLike, paintBox, type Box } from "./box";

/** How far it has come, 0 to 1 each. */
export interface Rewriting {
  rubbed: number;
  written: number;
}
/** Across from the front's middle and down from its foot, as it is drawn. */
interface OnFront {
  x: number;
  y: number;
}
/** To and fro over the old number, so often, from its top to its foot. */
const RUBS = 5;
/** What the paw's edge leaves of the old one, until the dust has settled. */
const SMEAR = 0.3;

const onlyDigit = (number: number) => {
  const [only, ...more] = digitsOf(number);
  if (more.length)
    throw new Error(`Box: ${number} has more than the one digit to rewrite`);
  return only;
};
const strokeOf = (digit: string) => {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", CHALK[digit]);
  return path;
};
/** Where the stub touches the wood while it rubs one number off, and while it
 *  writes the other. */
export function chalkTip(from: number, to: number) {
  const [was, is] = [from, to].map(onlyDigit),
    stroke = strokeOf(is.digit),
    long = stroke.getTotalLength();
  return {
    rubs: (k: number): OnFront => ({
      x: was.x + was.wide * (0.5 - 0.5 * Math.cos(k * RUBS * Math.PI)),
      y: was.y + was.tall * k,
    }),
    writes: (k: number): OnFront => {
      const { x, y } = stroke.getPointAtLength(long * clamp(k));
      return { x: is.x + x * is.wide, y: is.y + y * is.tall };
    },
  };
}
/** The box itself, however far that has come. (Its fonts are loaded.) */
export async function paintRewrittenBox(from: number, to: number) {
  const bare = await paintBox(),
    { front } = bare.sides,
    [old, next] = [from, to].map((it) => chalkOn(front, it)),
    [was, is] = [from, to].map(onlyDigit),
    long = strokeOf(is.digit).getTotalLength();
  return ({ rubbed, written }: Rewriting): Box => {
    const { c, picture } = layerLike(front);
    put(c, front);
    if (rubbed < 1) {
      c.save();
      c.beginPath();
      const gone = mix(-4, was.tall + 4, rubbed);
      c.rect(was.x - 6, was.y + gone, was.wide + 12, was.tall * 2);
      c.clip();
      put(c, old);
      c.restore();
    }
    const left = SMEAR * clamp(rubbed * 4) * (1 - written);
    if (left > 0.01) {
      c.save();
      c.filter = "blur(9px)";
      c.fillStyle = `rgba(251,247,234,${left})`;
      c.beginPath();
      const high = (was.tall * rubbed) / 2;
      c.ellipse(
        ...([was.x + was.wide / 2, was.y + high] as const),
        ...([was.wide * 0.55, high, 0, 0, 7] as const),
      );
      c.fill();
      c.restore();
    }
    if (written > 0) {
      // (Only as much of the new one as the stub has gone over.)
      const only = layerLike(front);
      put(only.c, next);
      only.c.globalCompositeOperation = "destination-in";
      only.c.translate(is.x, is.y);
      only.c.scale(is.wide, is.tall);
      only.c.lineCap = only.c.lineJoin = "round";
      only.c.lineWidth = 0.36;
      only.c.setLineDash([long * written, long * 2]);
      only.c.stroke(new Path2D(CHALK[is.digit]));
      put(c, only.picture);
    }
    return { ...bare, sides: { ...bare.sides, front: picture } };
  };
}
