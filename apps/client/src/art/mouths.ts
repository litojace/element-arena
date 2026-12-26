/**
 * The one feature of a champion's head that changes with how it feels: its
 * mouth. The head's drawing marks its smile (`smiling`), and `settleMouths`
 * takes the marks out again, leaving the smile as it was drawn or, on a face
 * that has just lost, a small pout in its place. Beaks have none to mark.
 */
import type { Mood } from "../creature-design";

const MOUTH = /<!--mouth (\S+) (\S+) (\S+) (\S+)-->([\s\S]*?)<!--\/mouth-->/g;

/** Marks `art` as a mouth: its middle, half its width, and its ink. */
export const smiling = (
  art: string,
  [x, y, half]: readonly [number, number, number],
  ink: string,
) => `<!--mouth ${x} ${y} ${half} ${ink}-->${art}<!--/mouth-->`;

/** The pout: a short arch with its ends turned down. */
const pout = (x: number, y: number, half: number, ink: string) => {
  const w = half * 0.72,
    n = (v: number) => +v.toFixed(2);
  return `<path d="M${n(x - w)} ${n(y + 3.4)}Q${x} ${n(y - 2.6)} ${n(x + w)} ${n(y + 3.4)}" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round"/>`;
};

const HERE = "<!--under the mouth-->";
/**
 * Draws each mouth for the mood. `marked` leaves a mark under it, for a
 * costume that lights the face there (`underMouth` takes the mark off).
 */
export const settleMouths = (svg: string, mood: Mood, marked = false) =>
  svg.replace(
    MOUTH,
    (_, x, y, half, ink, art) =>
      (marked ? HERE : "") +
      (mood === "beaten" ? pout(+x, +y, +half, ink) : art),
  );
/**
 * Puts `art` on a marked face under its mouth, so the smile stays as dark. A
 * face with no mark (from behind, an early sketch) goes without it.
 */
export const underMouth = (face: string, art: string) =>
  face.replace(HERE, () => art);
