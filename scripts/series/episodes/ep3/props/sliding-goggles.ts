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
import { gogglesOutline } from "./goggles-outline";

/** The middle of the skull from the neck, in rig units. */
const SKULL = { x: 0, y: -19 } as const;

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
    atNeck(c, "flame", gogglesOutline("side", size, ahead));
    studio.figures.drawAgain();
  };
