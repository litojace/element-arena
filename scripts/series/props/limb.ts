/** An arm where the rig has none: one soft bend from end to end, with the
 *  cast's own pen round it. Its paw is laid over its end. */
export interface LimbPath {
  from: { x: number; y: number };
  /** The bend's pull; none is straight. */
  bend?: { x: number; y: number };
  to: { x: number; y: number };
}
export interface LimbLook {
  wide: number;
  fill: string;
  pen: string;
  /** How thick its outline is, on each side. */
  edge: number;
}

export function drawLimb(
  c: CanvasRenderingContext2D,
  { from, bend, to }: LimbPath,
  { wide, fill, pen, edge }: LimbLook,
) {
  c.save();
  c.lineCap = "round";
  for (const [color, width] of [
    [pen, wide + edge * 2],
    [fill, wide],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(from.x, from.y);
    if (bend) c.quadraticCurveTo(bend.x, bend.y, to.x, to.y);
    else c.lineTo(to.x, to.y);
    c.stroke();
  }
  c.restore();
}
/** Which way a limb runs where it ends, radians, down being 0. */
export const limbEnds = ({ from, bend = from, to }: LimbPath) =>
  Math.atan2(to.y - bend.y, to.x - bend.x) - Math.PI / 2;
