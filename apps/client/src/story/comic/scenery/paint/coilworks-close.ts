/**
 * A Coilworks place as a close panel sees it: brought nearer about the eye
 * line and out of focus, so it runs past every side of the frame. For a
 * picture nothing shows sharp; one made from a picture that is shown is its
 * set's `soft` (build.ts).
 */
import { FRAME, HORIZON } from "../vale-frame";
import type { Ctx } from "./brush";
import { layer } from "./coilworks-frame";
import { DEN_SCALE, type ScenePicture } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** As far out of focus as every place's `soft`, in the frame's units. */
const BLUR = 9;

export const closeBy = (
  paint: (c: Ctx) => void,
  nearer: number,
): ScenePicture => ({
  ...layer((c) => {
    const sharp = document.createElement("canvas");
    sharp.width = W;
    sharp.height = H;
    const s = sharp.getContext("2d");
    if (!s) throw new Error(`story-paint: no 2D context for ${W}×${H}`);
    paint(s);
    c.save();
    c.filter = `blur(${BLUR * c.getTransform().a}px)`;
    c.translate(W / 2, HY);
    c.scale(nearer, nearer);
    c.drawImage(sharp, -W / 2, -HY);
    c.restore();
  }),
  // Blur hides the pixels: half a layer's size is enough.
  scale: DEN_SCALE / 2,
});
