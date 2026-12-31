/**
 * The box on Voltkit's head (HANDOVER.md, "Something on a head"). It stands on
 * the crown between the ears, which have moved out beside it
 * (ears-by-box.ts), and is turned as the head is (on-crown.ts). From the back to
 * the front: the far ear, the head, the box, the near ear, the goggles; the
 * skull's line runs on before the near ear's foot.
 */
import { placeOf } from "../engine/arms";
import { grown } from "../engine/front-arms";
import { lay } from "../engine/lay-parts";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";
import { markFace, markNearEar } from "../engine/subjects";
import { drawWithin, type Draw } from "../engine/within";
import type { MovedEar } from "./ear-places";
import { atEar, atJoint, drawEar, earsOf } from "./ears-by-box";
import { restsOnHead } from "./rests-on";
import { drawRoundGoggles, drawRoundHead } from "./round-figure";

/** How the box is to be drawn: with what lies on it, and on which sheet. */
export interface BoxDrawing {
  over?: Draw;
  on?: CanvasRenderingContext2D;
}
/** Under the box's foot, on the fur: so far down, in rig units, and how dark. */
const CONTACT = [
  { down: 2.4, dark: 0.16 },
  { down: 1.1, dark: 0.24 },
] as const;
const SHADE = "38,18,8";

const drawHead = (studio: Studio, p: Placed) =>
  p.round
    ? drawRoundHead(studio, p, p.round)
    : atJoint(studio, p, "head", () => lay(studio, p, ["head"], "head"));
function drawGoggles(studio: Studio, p: Placed) {
  if (p.round) return drawRoundGoggles(studio, p, p.round);
  studio.figures.drawOnly(["flame"], { asPosed: true });
  studio.drawCell(p, 0, undefined, studio.c);
}

/** Thin and right under it: where the box meets the head. */
function drawContact(
  studio: Studio,
  p: Placed,
  drawBox: (how: BoxDrawing) => void,
) {
  const { c } = studio;
  for (const { down, dark } of CONTACT)
    drawWithin(
      c,
      (on) => {
        on.save();
        on.translate(0, down * studio.sizeOf(p));
        drawBox({ on });
        on.restore();
        on.globalCompositeOperation = "source-in";
        on.fillStyle = `rgba(${SHADE},${dark})`;
        on.save();
        on.resetTransform();
        on.fillRect(0, 0, on.canvas.width, on.canvas.height);
        on.restore();
        on.globalCompositeOperation = "source-over";
      },
      (on) => drawHead({ ...studio, c: on }, p),
    );
}
/** The near ear's shade on the box behind it, on whichever sheet that is. */
const shadeOfEar = (studio: Studio, p: Placed, ear: MovedEar) =>
  atEar(studio, p, ear, ({ rx }) => {
    const { c } = studio;
    c.translate(-0.15 * rx * Math.sign(ear.at.x), 0.13 * rx);
    const g = c.createRadialGradient(0, 0, rx * 0.8, 0, 0, rx * 1.22);
    g.addColorStop(0, `rgba(${SHADE},0.42)`);
    g.addColorStop(1, `rgba(${SHADE},0)`);
    c.fillStyle = g;
    c.fillRect(-1.6 * rx, -1.6 * rx, 3.2 * rx, 3.2 * rx);
  });
/** The box, on one that is drawn already, its ears beside it: `drawBox` puts it
 *  where `onCrown` says. Only what the box covers is drawn again. */
export function drawBoxOnHead(
  studio: Studio,
  p: Placed,
  drawBox: (how?: BoxDrawing) => void,
) {
  const { c, figures } = studio,
    near = earsOf(studio, p).find((ear) => ear.isNear),
    // (A little wider: its own edge would show through as a hairline.)
    boxShape: Draw = (on) => grown(on, () => drawBox({ on }));
  drawContact(studio, p, drawBox);
  /** With its shade under it, which is on the fur, not on the goggles. */
  const shadedToo: Draw = (on) => {
    boxShape(on);
    on.save();
    on.translate(0, CONTACT[0].down * studio.sizeOf(p));
    drawBox({ on });
    on.restore();
  };
  drawBox({
    over: near && ((on) => shadeOfEar({ ...studio, c: on }, p, near)),
  });
  if (near)
    drawWithin(
      c,
      (on) => {
        drawEar({ ...studio, c: on }, p, near);
        drawHead({ ...studio, c: on }, p);
      },
      boxShape,
      (on) => drawEar({ ...studio, c: on }, p, near),
    );
  drawWithin(c, (on) => drawGoggles({ ...studio, c: on }, p), shadedToo);
  studio.rests?.push({
    who: p.id,
    into: restsOnHead(studio, p, (on) => drawBox({ on })),
  });
  figures.drawAgain();
  if (!studio.subjects) return;
  // (What was marked on its brow may be under all this now.)
  const neck = figures.joint(p.id, "head");
  markFace(studio, p, {
    ...placeOf(studio, p, neck),
    turn: neck.turn + (p.turn ?? 0),
  });
  if (near) atEar(studio, p, near, ({ rx, ry }) => markNearEar(studio, rx, ry));
}
