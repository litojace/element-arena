/**
 * A bit of green that came along from the road: two small leaves on one
 * stem, tucked in the moss of whoever carries it. Nobody mentions it, and
 * nothing in a scene points at it.
 */
import type { CharacterId } from "@arena/shared";
import { rigAssets, rigKey } from "../../../apps/client/src/animation/assets";
import type { Facing } from "../../../apps/client/src/animation/controller";
import { framed } from "../../../apps/client/src/champion-redesign/frame";
import { placeOf, type Point } from "../engine/arms";
import { drawingOf } from "../engine/drawn-on";
import { markEnd } from "../engine/hidden-ends";
import { put, rasterize } from "../engine/paint";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";

/** Which way its bearer is seen. */
export type SprigView = "front" | "left" | "right" | "back";
/** The rig's name for that, and for the moss: it hangs where wings would. */
const FACING: Record<SprigView, Facing> = {
  ...{ front: "down", left: "left", right: "right", back: "up" },
};
const MOSS = "wings";
interface Tucked {
  /** Its foot in the moss, in the body's own art units as the game draws
   *  them: facing left from the side. */
  foot: Point;
  /** How far it leans over, in radians, in that same drawing. */
  turn: number;
  /** The moss lies over its foot; or it lies on the moss, seen from behind. */
  behind: boolean;
}
const SIDE: Tucked = { foot: { x: 151, y: 117 }, turn: 1.2, behind: true };
const TUCKED: Record<SprigView, Tucked> = {
  front: { foot: { x: 61, y: 115 }, turn: -1.45, behind: true },
  left: SIDE,
  right: SIDE,
  // (Beside its snail, above its flower.)
  back: { foot: { x: 132.5, y: 116.5 }, turn: 0.35, behind: false },
};
/** So deep in the moss its foot is, at least, in rig units. */
const DEEP = 3;
/** The end of its stem in the drawing. */
const HELD_AT = 8;
/** Half as thick as that end is, in the drawing. */
const STEM = 2.3;
/** The cast's own outline, so it sits on them as if drawn with them. */
const EDGE = `stroke="#3b2a14"`;
const leaf = (side: 1 | -1) =>
  `<path d="M0 -7C${4 * side} -14 ${11 * side} -18 ${19 * side} -17C${17 * side} -8 ${9 * side} -3 0 -7Z" fill="${side > 0 ? "#9bd45f" : "#86c24e"}" ${EDGE} stroke-width="2" stroke-linejoin="round"/><path d="M${3 * side} -8.6C${8 * side} -12 ${12 * side} -14 ${16 * side} -15" fill="none" stroke="#e3f6b8" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"/>`;
const art = `<path d="M0 ${HELD_AT}C-.6 3 .6 -2 0 -8" fill="none" ${EDGE} stroke-width="${2 * STEM}" stroke-linecap="round"/><path d="M0 ${HELD_AT}C-.6 3 .6 -2 0 -8" fill="none" stroke="#6da23c" stroke-width="2.6" stroke-linecap="round"/>${leaf(-1)}${leaf(1)}`;
/** From behind: a few blades of moss over its foot, that go over into the moss
 *  they grow from. */
const BLADES =
  "M-6.6 8.6C-6.6 6.6 -5.6 5 -4.6 3.8C-4 5.2 -3.4 6 -2.6 6.8C-2 4.6 -.8 2.8 .4 1.6C1.2 3.8 1.8 5.2 2.4 6.4C3.4 5 4.4 4 5.6 3.4C6 5.6 6.4 7 6.2 8.6";
const tuft = `<defs><linearGradient id="into-the-moss" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="10.6" y2="14"><stop offset="0" stop-color="#9ccc60"/><stop offset="1" stop-color="#9ccc60" stop-opacity="0"/></linearGradient></defs><path d="${BLADES}Q6 14 0 14Q-6.4 14 -6.6 8.6Z" fill="url(#into-the-moss)"/><path d="${BLADES}" fill="none" stroke="#5d8f3c" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`;
/** The piece of paper it is drawn on: flat, as the cast is, not painted as
 *  the props are. */
const PAPER = { x: -26, y: -32, w: 52, h: 50 } as const;
/** Drawing units a rig unit. */
const UNIT = 2.1;
/** Rig units one of the finished picture's (animation/assets.ts). */
const IN_RIG = 0.5;

/** The moss as the game draws it in that view: where it is held, and its
 *  outline, in rig units from there. */
function mossOf(id: CharacterId, view: SprigView) {
  const facing = view === "right" ? "left" : FACING[view],
    key = rigKey(id, facing, MOSS),
    asset = rigAssets(id, null).find((it) => it.key === key);
  if (!asset) throw new Error(`${key}: nothing there to tuck a sprig in`);
  const joint = { x: 100 + asset.x / IN_RIG, y: 130 + asset.y / IN_RIG },
    fromJoint = (at: Point): Point => {
      const [x, y] = framed(at.x, at.y);
      return { x: (x - joint.x) * IN_RIG, y: (y - joint.y) * IN_RIG };
    },
    first = new DOMParser()
      .parseFromString(drawingOf(asset), "image/svg+xml")
      .querySelector<SVGPathElement>("path[fill^='url(']");
  if (!first) throw new Error(`${key}: no outline of the moss in it`);
  return { fromJoint, outline: first };
}
/** How deep inside that outline a spot is, in rig units; below 0 outside. */
function deepIn(outline: SVGPathElement, at: Point) {
  const SPOTS = 240,
    long = outline.getTotalLength(),
    near = Math.min(
      ...Array.from({ length: SPOTS }, (_, i) => {
        const spot = outline.getPointAtLength((i / SPOTS) * long);
        return Math.hypot(spot.x - at.x, spot.y - at.y);
      }),
    ),
    pen = document.createElement("canvas").getContext("2d")!,
    inside = pen.isPointInPath(
      new Path2D(outline.getAttribute("d")!),
      ...([at.x, at.y] as const),
    ),
    [zero] = framed(0, 0),
    [far] = framed(1000, 0);
  return ((inside ? near : -near) * (far - zero) * IN_RIG) / 1000;
}

export async function paintSprig(on: CharacterId = "mossloth") {
  const picture = await rasterize("sprig", art, PAPER, 8),
    blades = await rasterize("sprig's tuft", tuft, PAPER, 8);
  /** Its foot from the moss's own joint, in rig units, in each view. */
  const feet = Object.fromEntries(
    Object.entries(TUCKED).map(([view, { foot }]) => {
      const { fromJoint, outline } = mossOf(on, view as SprigView),
        deep = deepIn(outline, foot);
      if (deep < DEEP)
        throw new Error(
          `The sprig from the ${view}: its foot is ${deep.toFixed(1)} deep in the moss, not ${DEEP}`,
        );
      return [view, fromJoint(foot)];
    }),
  ) as Record<SprigView, Point>;
  /** Where its foot is on its bearer, and how it leans: it goes with the moss,
   *  however that turns or gives. */
  function where(studio: Studio, p: Placed, view: SprigView) {
    const { figures } = studio,
      joint = figures.joint(on, MOSS),
      { wide, high } = figures.stretched(on, MOSS),
      side = view === "right" ? -1 : 1,
      x = feet[view].x * wide * side,
      y = feet[view].y * high,
      cos = Math.cos(joint.turn),
      sin = Math.sin(joint.turn);
    return {
      ...placeOf(studio, p, {
        x: joint.x + x * cos - y * sin,
        y: joint.y + x * sin + y * cos,
      }),
      turn: TUCKED[view].turn * side + joint.turn + (p.turn ?? 0),
    };
  }
  return {
    where,
    behind: (view: SprigView) => TUCKED[view].behind,
    /** The sprig alone, its foot at (0, 0) of the context, `size` 1 as worn. */
    alone(c: CanvasRenderingContext2D, size: number) {
      c.save();
      c.scale(size, size);
      c.translate(0, -HELD_AT);
      put(c, picture);
      c.restore();
    },
    /** On its bearer's back, `shown` of the way out of the moss. */
    draw(
      c: CanvasRenderingContext2D,
      t: number,
      studio: Studio,
      p: Placed,
      view: SprigView,
      shown: number,
      quiver = 0,
    ) {
      const { x, y, turn } = where(studio, p, view),
        size = (shown * studio.sizeOf(p)) / UNIT,
        // It sways and quivers from where the moss holds it.
        leans = turn + 0.04 * Math.sin(t * 1.7) + quiver;
      c.save();
      c.globalAlpha = 1;
      c.translate(x, y);
      c.rotate(leans);
      c.scale(size, size);
      c.translate(0, -HELD_AT);
      put(c, picture);
      c.restore();
      markEnd(studio, {
        ...{ who: p.id, part: "sprig", at: { x, y }, half: STEM * size },
        goes: { x: Math.sin(leans), y: -Math.cos(leans) },
        ...{ spread: Math.PI / 2, size },
      });
      if (TUCKED[view].behind) return;
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.scale(size, size);
      c.translate(0, -HELD_AT);
      put(c, blades);
      c.restore();
    },
  };
}
