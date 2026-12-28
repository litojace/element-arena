/**
 * A flat floor seen from standing height: where a point of the floor falls
 * on the picture and back, so a circle set in it is a true circle lying
 * down, and stones shrink as they should. Floor points are (across, away),
 * with the eye over (0, 0) and the picture's middle at away = 1.
 */
export interface FloorPlane {
  /** The picture's middle column, and the floor's horizon. */
  cx: number;
  horizon: number;
  /** How far under the horizon the point (0, 1) falls, px. */
  eye: number;
  /** How wide one unit across is at away = 1, px. */
  lens: number;
}

export const onPicture = (
  p: FloorPlane,
  gx: number,
  gz: number,
): [number, number] => [p.cx + (gx * p.lens) / gz, p.horizon + p.eye / gz];

/** The floor under a picture point, and the px one floor unit spans there. */
export function onFloor(p: FloorPlane, x: number, y: number) {
  const gz = p.eye / Math.max(1, y - p.horizon);
  return {
    gx: ((x - p.cx) * gz) / p.lens,
    gz,
    across: p.lens / gz,
    away: p.eye / gz ** 2,
  };
}

/** A circle on the floor, as the closed path it makes on the picture. */
export const circleOn = (
  p: FloorPlane,
  gx: number,
  gz: number,
  r: number,
): [number, number][] =>
  Array.from({ length: 90 }, (_, i) => {
    const a = (i / 90) * Math.PI * 2;
    return onPicture(p, gx + Math.cos(a) * r, gz + Math.sin(a) * r);
  });
