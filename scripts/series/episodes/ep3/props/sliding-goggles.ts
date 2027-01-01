/**
 * Voltkit's goggles from the side, slid along its brow toward its eyes: the
 * rig's own, turned about the middle of the skull. The band stays on the head,
 * before and behind: only the two glasses stand out past it. For one whose own
 * goggles are left out of its rig (from the front: slipped-goggles.ts).
 */
import { placeOf } from "../../../engine/arms";
import { lay, turnAbout } from "../../../engine/lay-parts";
import { drawWithin } from "../../../engine/within";
import type { DrawsOn } from "../cast/roof-actors";

/** The middle of the skull from the neck, in rig units. */
const SKULL = { x: 0, y: -19 } as const,
  /** The two glasses from the neck, looking left, with their lines. */
  GLASSES = [
    { x: -7.05, y: -25.4, rx: 5.7 },
    { x: -19.2, y: -23.9, rx: 6 },
  ] as const,
  GLASS_HIGH = 5.8;

/** Both glasses' outlines, for one that looks `ahead`. */
function glassesOf(ahead: 1 | -1, size: number) {
  const both = new Path2D();
  for (const { x, y, rx } of GLASSES) {
    const at = -ahead * x * size;
    both.moveTo(at + rx * size, y * size);
    both.ellipse(at, y * size, rx * size, GLASS_HIGH * size, 0, 0, 2 * Math.PI);
  }
  return both;
}

/** `by` radians, clockwise. */
export const slidingGoggles =
  (by: number): DrawsOn =>
  ({ c, studio, p }) => {
    const neck = studio.figures.joint(p.id, "head"),
      at = placeOf(studio, p, neck),
      size = studio.sizeOf(p),
      ahead = studio.figures.facing(p.id) === "left" ? -1 : 1;
    /** The goggles slid, or the head they are on. */
    const atNeck = (
      on: CanvasRenderingContext2D,
      part: "head" | "flame",
      only?: Path2D,
    ) => {
      on.save();
      on.translate(at.x, at.y);
      on.rotate(neck.turn + (p.turn ?? 0));
      if (part === "flame")
        turnAbout(on, { x: SKULL.x * size, y: SKULL.y * size }, by);
      if (only) on.clip(only);
      lay({ ...studio, c: on }, p, [part], "head");
      on.restore();
    };
    drawWithin(
      c,
      (on) => atNeck(on, "flame"),
      (on) => atNeck(on, "head"),
    );
    atNeck(c, "flame", glassesOf(ahead, size));
    studio.figures.drawAgain();
  };
