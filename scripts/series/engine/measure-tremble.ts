/**
 * Where spots on each figure's lines are in the picture, for
 * check-trembles.mts: the spots its pieces should have by how they are turned,
 * and the same edges read off what is drawn.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import { placeOf } from "./arms";
import { FRAME } from "./camera";
import type { Built } from "./construction";
import { newCanvas } from "./paint";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** One spot on one line of a figure, in the picture's pixels. */
export interface LineSpot {
  who: string;
  /** Turned another way, it is another drawing. */
  facing: string;
  /** Which piece, and which way round it. */
  spot: string;
  x: number;
  y: number;
  /** How far the drawn edge is from its own piece's joint along that way, in
   *  the picture's pixels. */
  out?: number;
}
/** The pieces a figure's outline is made of. */
const PIECES: readonly Part[] = ["head", "ears", "body"];
/** Ways round a piece, from its joint, in degrees: 0 is up. */
const WAYS = [-120, -80, -40, 0, 40, 80, 120] as const;
/** A ray's length, in rig units, and its samples a pixel. */
const RAY = 75,
  FINE = 4;
const sheet = newCanvas(FRAME.width, FRAME.height);
/** Nearer to an edge than this, it is the picture's edge that was found. */
const AT_EDGE = 3;
const isInPicture = (x: number, y: number) =>
  x > AT_EDGE &&
  y > AT_EDGE &&
  x < FRAME.width - AT_EDGE &&
  y < FRAME.height - AT_EDGE;

/** Shoulder, elbow and paw of every arm the film bends itself. */
export const armSpots = (
  built: readonly Built[],
  { armsDrawn, figures }: Studio,
): LineSpot[] =>
  armsDrawn.flatMap(({ who, arm, ...bent }) => {
    const view = built.find(({ p }) => p.id === who)?.view;
    if (!view) return [];
    return (["from", "elbow", "paw"] as const).map((at) => {
      const { x, y } = view.transformPoint(bent[at]);
      return { who, facing: figures.facing(who), spot: `${arm} ${at}`, x, y };
    });
  });

/** How far along a ray the last solid paint ends, to a part of a pixel. */
function edgeAlong(
  data: Uint8ClampedArray,
  wide: number,
  high: number,
  from: { x: number; y: number },
  way: { x: number; y: number },
  long: number,
) {
  const alpha = (x: number, y: number) =>
    x < 0 || y < 0 || x >= wide || y >= high ? 0 : data[(y * wide + x) * 4 + 3];
  const at = (d: number) => {
    // (A pixel's colour is at its middle.)
    const x = from.x + way.x * d - 0.5,
      y = from.y + way.y * d - 0.5,
      x0 = Math.floor(x),
      y0 = Math.floor(y),
      fx = x - x0,
      fy = y - y0;
    return (
      (alpha(x0, y0) * (1 - fx) + alpha(x0 + 1, y0) * fx) * (1 - fy) +
      (alpha(x0, y0 + 1) * (1 - fx) + alpha(x0 + 1, y0 + 1) * fx) * fy
    );
  };
  for (let i = Math.floor(long * FINE); i > 0; i--) {
    const inside = at(i / FINE);
    if (inside < 128) continue;
    const next = at((i + 1) / FINE);
    return (i + (inside - 128) / Math.max(1, inside - next)) / FINE;
  }
  return undefined;
}

export function measureLines(
  studio: Studio,
  built: readonly Built[],
): LineSpot[] {
  const { figures } = studio,
    { canvas, c } = sheet;
  return built.flatMap(({ p, view }) =>
    PIECES.filter((part) => figures.shows(p.id, part)).flatMap((part) => {
      const joint = figures.joint(p.id, part),
        facing = figures.facing(p.id),
        at = view.transformPoint(placeOf(studio, p, joint)),
        turn = joint.turn + (p.turn ?? 0) + Math.atan2(view.b, view.a),
        size = studio.sizeOf(p) * Math.hypot(view.a, view.b);
      figures.drawOnly([part], { asPosed: true });
      c.resetTransform();
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.setTransform(view);
      c.imageSmoothingQuality = "high";
      const alone: Placed = { ...p, hiddenBelow: undefined };
      studio.drawCell(alone, 0, undefined, c);
      // (Only the square its rays can reach.)
      const reach = Math.ceil(RAY * size) + 2,
        corner = { x: Math.floor(at.x) - reach, y: Math.floor(at.y) - reach },
        side = 2 * reach + 1,
        { data } = c.getImageData(corner.x, corner.y, side, side);
      return WAYS.flatMap((degrees) => {
        const way = turn + (degrees * Math.PI) / 180,
          to = { x: Math.sin(way), y: -Math.cos(way) };
        const out = edgeAlong(
          ...([data, side, side] as const),
          ...([
            { x: at.x - corner.x, y: at.y - corner.y },
            to,
            RAY * size,
          ] as const),
        );
        if (out === undefined) return [];
        const x = at.x + to.x * out,
          y = at.y + to.y * out;
        return isInPicture(x, y)
          ? [{ who: p.id, facing, spot: `${part} ${degrees}`, out, x, y }]
          : [];
      });
    }),
  );
}
