/**
 * Voltkit's goggles slipped far down one side: the rig's own two glasses,
 * turned about the upper one, and a slack band drawn here, one strap from each glass to where it
 * goes behind the skull. (props/goggles.ts bends the rig's band; so far a slip
 * would tear it.) For one whose own goggles are left out of its rig.
 */
import { placeOf } from "../../../engine/arms";
import { lay, turnAbout } from "../../../engine/lay-parts";
import type { Studio } from "../../../engine/studio";
import { drawWithin } from "../../../engine/within";
import type { DrawsOn } from "../cast/roof-actors";

/** From the neck, in rig units, measured on the rig's own: a glass's middle and
 *  half width and height with its line, and where the band goes behind. */
const GLASS = { x: 9.4, y: -19, rx: 7.3, ry: 6.3 } as const,
  BEHIND = { x: 27, y: -13.4 } as const;
/** How wide the band is, its colors along its width, and its line. */
const BAND = { wide: 4.7, line: 0.9, sag: 1.6 } as const,
  COLORS = { light: "#2f8fa6", dark: "#1c5f78", line: "#4a2c10" } as const;

/** One end of the band, from under its glass; `side` -1 is the picture's left. */
function layBand(c: CanvasRenderingContext2D, side: 1 | -1, slip: DOMMatrix) {
  const from = slip.transformPoint({ x: side * GLASS.x, y: GLASS.y + 1 }),
    to = { x: side * BEHIND.x, y: BEHIND.y },
    path = new Path2D();
  path.moveTo(from.x, from.y);
  path.quadraticCurveTo(
    (from.x + to.x) / 2,
    (from.y + to.y) / 2 + BAND.sag,
    ...([to.x, to.y] as const),
  );
  const strokes = [
    [COLORS.line, BAND.wide + 2 * BAND.line],
    [COLORS.dark, BAND.wide],
    [COLORS.light, BAND.wide * 0.55],
  ] as const;
  for (const [color, wide] of strokes) {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.stroke(path);
  }
}

/** Both glasses and what is between them. */
function glasses(size: number) {
  const own = new Path2D(),
    all = new Path2D();
  for (const x of [-GLASS.x, GLASS.x]) {
    own.moveTo(x + GLASS.rx, GLASS.y);
    own.ellipse(x, GLASS.y, GLASS.rx, GLASS.ry, 0, 0, 7);
  }
  own.rect(-GLASS.x, GLASS.y - 3.4, 2 * GLASS.x, 7);
  all.addPath(own, new DOMMatrix().scale(size));
  return all;
}

export const slippedGoggles =
  (askew: number): DrawsOn =>
  ({ c, studio, p }) => {
    const neck = studio.figures.joint(p.id, "head"),
      at = placeOf(studio, p, neck),
      size = studio.sizeOf(p),
      upper = askew > 0 ? -GLASS.x : GLASS.x,
      slip = new DOMMatrix()
        .translate(upper, GLASS.y)
        .rotate((askew * 180) / Math.PI)
        .translate(-upper, -GLASS.y);
    /** With the pen at its neck, turned as its head is. */
    const atNeck = (
      on: CanvasRenderingContext2D,
      draw: (itsStudio: Studio) => void,
    ) => {
      on.save();
      on.translate(at.x, at.y);
      on.rotate(neck.turn + (p.turn ?? 0));
      draw({ ...studio, c: on });
      on.restore();
    };
    drawWithin(
      c,
      (on) =>
        atNeck(on, () => {
          on.scale(size, size);
          for (const side of [-1, 1] as const) layBand(on, side, slip);
        }),
      (on) => atNeck(on, (its) => lay(its, p, ["head"], "head")),
    );
    atNeck(c, (its) => {
      turnAbout(c, { x: upper * size, y: GLASS.y * size }, askew);
      c.clip(glasses(size));
      lay(its, p, ["flame"], "head");
    });
    studio.figures.drawAgain();
  };
