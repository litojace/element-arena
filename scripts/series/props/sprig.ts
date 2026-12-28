/**
 * A bit of green that came along from the road: two small leaves on one
 * stem, tucked in the moss of whoever carries it. Nobody mentions it, and
 * nothing in a scene points at it.
 */
import type { CharacterId } from "@arena/shared";
import type { Part } from "../../../apps/client/src/animation/assets";
import { put, rasterize } from "../engine/paint";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";

/** Which way its bearer is seen. */
export type SprigView = "front" | "left" | "right" | "back";
/** Where it is tucked, from a joint, in rig units; how it leans; its size. */
const TUCKED: Record<
  SprigView,
  { part: Part; x: number; y: number; turn: number; behind: boolean }
> = {
  front: { part: "body", x: 23.5, y: 9, turn: 1.1, behind: true },
  left: { part: "body", x: 27, y: -5, turn: 0.75, behind: true },
  right: { part: "body", x: -30, y: -9, turn: -0.55, behind: true },
  back: { part: "body", x: 12, y: -14, turn: 0.3, behind: false },
};
/** The end of its stem in the drawing: deep in the moss, where it holds. */
const HELD_AT = 8;
/** The cast's own outline, so it sits on them as if drawn with them. */
const EDGE = `stroke="#3b2a14"`;
const leaf = (side: 1 | -1) =>
  `<path d="M0 -7C${4 * side} -14 ${11 * side} -18 ${19 * side} -17C${17 * side} -8 ${9 * side} -3 0 -7Z" fill="${side > 0 ? "#9bd45f" : "#86c24e"}" ${EDGE} stroke-width="2" stroke-linejoin="round"/><path d="M${3 * side} -8.6C${8 * side} -12 ${12 * side} -14 ${16 * side} -15" fill="none" stroke="#e3f6b8" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"/>`;
const art = `<path d="M0 ${HELD_AT}C-.6 3 .6 -2 0 -8" fill="none" ${EDGE} stroke-width="4.6" stroke-linecap="round"/><path d="M0 ${HELD_AT}C-.6 3 .6 -2 0 -8" fill="none" stroke="#6da23c" stroke-width="2.6" stroke-linecap="round"/>${leaf(-1)}${leaf(1)}`;
/** The piece of paper it is drawn on: flat, as the cast is, not painted as
 *  the props are. */
const PAPER = { x: -26, y: -32, w: 52, h: 46 } as const;
/** Drawing units a rig unit. */
const UNIT = 2.1;

export async function paintSprig() {
  const picture = await rasterize("sprig", art, PAPER, 8);
  /** Where its foot is on its bearer, and how it leans. */
  function where(studio: Studio, p: Placed, view: SprigView) {
    const at = TUCKED[view],
      s = studio.sizeOf(p),
      joint = studio.figures.joint(p.id as CharacterId, at.part);
    return {
      x: p.x + (joint.x + at.x) * s,
      y: p.y + (joint.y + at.y) * s,
      turn: at.turn,
    };
  }
  return {
    where,
    behind: (view: SprigView) => TUCKED[view].behind,
    /** The sprig alone, its foot at (0, 0) of the context, `size` 1 as worn. */
    alone(c: CanvasRenderingContext2D, size: number) {
      c.save();
      c.scale(size, size);
      c.translate(0, -6);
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
      const at = where(studio, p, view),
        s = studio.sizeOf(p);
      c.save();
      c.globalAlpha = 1;
      c.translate(at.x, at.y);
      c.rotate(at.turn + 0.04 * Math.sin(t * 1.7));
      c.scale(shown / UNIT, shown / UNIT);
      c.scale(s, s);
      // It quivers from where the moss holds it: that end stays in.
      c.translate(0, HELD_AT);
      c.rotate(quiver);
      c.translate(0, -HELD_AT);
      put(c, picture);
      c.restore();
    },
  };
}
