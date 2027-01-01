import type { BodyPaint } from "../pets/pet-bodies";
import { eyes, f, stroke } from "./kit";
import type { KeptPart } from "./moves/kept";

/** An eye as a view shows it; `brow`: a tuft over it, raised on that side. */
export interface EyeAt {
  x: number;
  y: number;
  rx: number;
  ry: number;
  brow?: 1 | -1;
}
/** A tuft of a brow, `up` above its place. */
export const brow = (
  p: BodyPaint,
  { x, y, rx, ry, brow: out }: EyeAt,
  up = 0,
) =>
  out
    ? `<path class="pet-brow" d="M${f(x - out * rx * 0.6)} ${f(y - ry * 1.36 - up)}Q${f(x + out * rx * 0.3)} ${f(y - ry * 1.84 - up)} ${f(x + out * rx * 1.05)} ${f(y - ry * 1.36 - up)}" fill="none" stroke="${p.line}" stroke-width="1.6" stroke-linecap="round"/>`
    : "";

/** Shut in a smile: a full arch, its brow up with it. */
const joy = (p: BodyPaint, e: EyeAt) =>
  stroke(
    `M${f(e.x - e.rx)} ${f(e.y + e.ry * 0.36)}C${f(e.x - e.rx * 0.76)} ${f(e.y - e.ry * 0.66)} ${f(e.x + e.rx * 0.76)} ${f(e.y - e.ry * 0.66)} ${f(e.x + e.rx)} ${f(e.y + e.ry * 0.36)}`,
    p.ink,
    2.5,
  ) + brow(p, e, 1.5);
/** Shut softly: the lid's edge, a curve that hangs, one small lash at its outer end. */
const shut = (p: BodyPaint, e: EyeAt) =>
  stroke(
    `M${f(e.x - e.rx)} ${f(e.y + e.ry * 0.12)}Q${f(e.x)} ${f(e.y + e.ry * 0.86)} ${f(e.x + e.rx)} ${f(e.y + e.ry * 0.12)}`,
    p.ink,
    2.2,
  ) + brow(p, e, -0.8);

const OPEN = /<g class="pet-eyes">.*?<\/g>/s;
/**
 * A pet's closed eyes, from its eyes as they are drawn (`open`, with what is
 * worn on them): the same picture, each eye's curve in the eye's place.
 */
export function closedEyes(
  p: BodyPaint,
  open: string,
  at: readonly EyeAt[],
): KeptPart[] {
  if (!OPEN.test(open)) throw new Error("closed eyes: no pet-eyes group");
  const as = (one: typeof joy) =>
    open.replace(OPEN, () => eyes(...at.map((e) => one(p, e))));
  return [
    { layer: "eyesJoy", svg: as(joy), over: "eyes" },
    { layer: "eyesShut", svg: as(shut), over: "eyes" },
  ];
}
