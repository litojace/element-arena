/**
 * A court's picture painted once for the two pages that show it: the
 * briefing paints it as the match loads and lends it, and the results stage,
 * made behind the same loading screen, copies it rather than paint it again.
 */
import type { Snapshot } from "@arena/shared";
import { groundCanvas, groundPicture, type PictureSize } from "./ground";

/** Which court, at what size (stage-plan.ts groundName). */
export interface GroundOrder {
  name: string;
  size: PictureSize;
}
interface Lent {
  key: string;
  canvas: HTMLCanvasElement;
  /** Resolves once it is whole; false when it never will be. */
  painted: Promise<boolean>;
}
/** A court's picture on its way. */
export interface Painting {
  canvas: HTMLCanvasElement;
  /** Whether it got whole: false once it was taken back. */
  painted: Promise<boolean>;
}
let lent: Lent | undefined;

const keyOf = ({ name, size }: GroundOrder) => JSON.stringify([name, size]);

/** Paints the court of `s`, and lends it until it is taken back. */
export function paintToLend(order: GroundOrder, s: Snapshot): Painting {
  const { canvas, steps } = groundPicture(s, order.size);
  // (Begun a moment later: it is lent before its first part is painted.)
  const painted = Promise.resolve().then(async () => {
    for (const step of steps) {
      if (lent?.canvas !== canvas) return false;
      await step();
    }
    return lent?.canvas === canvas;
  });
  lent = { key: keyOf(order), canvas, painted: painted.catch(() => false) };
  return { canvas, painted };
}
/** The page that lent `canvas` closes: the rest of it is never painted, and
 *  its memory can go. */
export function takeGroundBack(canvas: HTMLCanvasElement) {
  if (lent?.canvas === canvas) lent = undefined;
}

/**
 * The ground of `s`: a copy of the one lent, or painted here. (Asking for a
 * picture loads its court's own, let go once it is painted: one that is only
 * copied never asks.)
 */
export function groundFor(order: GroundOrder, s: Snapshot) {
  const from = lent;
  if (from?.key !== keyOf(order)) return groundPicture(s, order.size);
  const canvas = groundCanvas(order.size);
  const copy = async () => {
    const c = canvas.getContext("2d")!;
    // (A copy of a picture given up on, or gone by now, would be blank.)
    if ((await from.painted) && lent === from)
      return c.drawImage(from.canvas, 0, 0);
    const own = groundPicture(s, order.size);
    for (const step of own.steps) await step();
    c.drawImage(own.canvas, 0, 0);
    own.canvas.width = own.canvas.height = 0;
  };
  return { canvas, steps: [copy] };
}
