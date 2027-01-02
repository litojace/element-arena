/**
 * Voltkit's goggles slipped far down one side: the rig's own two glasses,
 * turned about the upper one, and a slack band drawn here, one strap from each glass's loop to where it
 * goes behind the skull. (props/goggles.ts bends the rig's band; so far a slip
 * would tear it.) For one whose own goggles are left out of its rig.
 */
import { placeOf } from "../../../engine/arms";
import { lay } from "../../../engine/lay-parts";
import type { Studio } from "../../../engine/studio";
import { drawWithin } from "../../../engine/within";
import type { DrawsOn } from "../cast/roof-actors";
import { glassesAt, gogglesOutline, STRAP_FROM } from "./goggles-outline";

/** From the neck, in rig units: the right glass's middle, and where the band
 *  goes behind. */
const GLASS = glassesAt("front")[1],
  BEHIND = { x: 27, y: -13.4 } as const;
/** How wide the band is, its colors along its width, and its line. */
const BAND = { wide: 4.7, line: 0.9, sag: 1.6 } as const,
  COLORS = { light: "#2f8fa6", dark: "#1c5f78", line: "#4a2c10" } as const;

/** One end of the band, from under its glass; `side` -1 is the picture's left. */
function layBand(c: CanvasRenderingContext2D, side: 1 | -1, slip: DOMMatrix) {
  const from = slip.transformPoint({
      x: -side * STRAP_FROM.x,
      y: STRAP_FROM.y,
    }),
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

/** The rig's own two glasses where `movedBy` takes them from their place, in rig
 *  units from the neck, and the band from there. */
const movedGoggles =
  (movedBy: () => DOMMatrix): DrawsOn =>
  ({ c, studio, p }) => {
    const neck = studio.figures.joint(p.id, "head"),
      at = placeOf(studio, p, neck),
      size = studio.sizeOf(p),
      slip = movedBy();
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
      const { a, b, c: across, d, e, f } = slip;
      c.transform(a, b, across, d, e * size, f * size);
      c.clip(gogglesOutline("front", size));
      lay(its, p, ["flame"], "head");
    });
    studio.figures.drawAgain();
  };
/** Turned about the upper glass, in radians: the other hangs. */
export const slippedGoggles = (askew: number) =>
  movedGoggles(() => {
    const upper = askew > 0 ? -GLASS.x : GLASS.x;
    return new DOMMatrix()
      .translate(upper, GLASS.y)
      .rotate((askew * 180) / Math.PI)
      .translate(-upper, -GLASS.y);
  });
/** Still on its brow, drawn so far to the picture's right, in rig units, and
 *  turned in degrees. */
export const creepingGoggles = (right: number, turn = 0) =>
  movedGoggles(() =>
    new DOMMatrix()
      .translate(right, GLASS.y)
      .rotate(turn)
      .translate(0, -GLASS.y),
  );
