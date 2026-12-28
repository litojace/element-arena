/**
 * Where every prop of a chapter's trail stands (owner, 21 Dec: "cảnh vật
 * men theo con đường", and nothing lying over anything else): each scene's
 * items (scene-specs.ts) set on the road's own curve, on its far or near
 * shoulder, sized by their depth (trail-camera.ts), kept out of every
 * stop's clear zone and inside their own scene's span. Pure, so
 * tests/unit/story-trail-paint.test.ts checks the rules on the very places
 * the painter draws.
 */
import { roadYAt } from "../trail-layout";
import { sceneOf, type TrailSceneId } from "../trail-scenes";
import { ROAD_W_NEAR, depthScale } from "./trail-camera";
import { SHOWN_H, TRAIL_H, toUnits, type TrailFrame } from "./trail-frame";
import { PROP_SHAPES, type PropKind } from "./trail-props";
import type { SceneItem } from "./scene-item";
import { SCENE_SPECS } from "./scene-specs";

export interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface Placement {
  kind: PropKind;
  /** Its foot, in painting units. */
  x: number;
  y: number;
  /** Drawn at this many times its kind's size. */
  k: number;
  box: Box;
  /** The stop whose scene it belongs to, and the scene. */
  stop: number;
  scene: TrailSceneId;
  /** Its overlap group within its scene, if any. */
  group: string | null;
  flip: boolean;
  /** It may cross out of its scene's span (sceneSpan). */
  between: boolean;
  seed: number;
}

/**
 * Around each stop, what no prop may enter (painting units): its disc at
 * its largest (a phone's hero stop with its picked ring, about 84 units
 * from its centre) with room each side to 1.5 times that, its stars below,
 * and its token above.
 */
export const CLEAR_ZONE = { side: 125, up: 320, down: 130 } as const;
/** Plain land left between two scenes' spans. */
export const SCENE_GAP = 15;

export const roadHalf = (y: number) => (ROAD_W_NEAR * depthScale(y)) / 2;

export function clearZone(frame: TrailFrame, i: number): Box {
  const [x, y] = toUnits(frame.layout.spots[i]);
  return {
    x0: x - CLEAR_ZONE.side,
    x1: x + CLEAR_ZONE.side,
    y0: y - CLEAR_ZONE.up,
    y1: y + CLEAR_ZONE.down,
  };
}

/**
 * Each stop's scene's span along x: halfway to its neighbours, less a gap.
 * What stands `between` two stops may reach as far as they do.
 */
export function sceneSpan(frame: TrailFrame, i: number, between = false) {
  const xs = frame.layout.spots.map(([x]) => x * TRAIL_H);
  if (between) return { x0: xs[i - 1] ?? 0, x1: xs[i + 1] ?? frame.w };
  return {
    x0: i === 0 ? 0 : (xs[i - 1] + xs[i]) / 2 + SCENE_GAP,
    x1: i === xs.length - 1 ? frame.w : (xs[i] + xs[i + 1]) / 2 - SCENE_GAP,
  };
}

export const overlaps = (a: Box, b: Box) =>
  a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

export const area = (a: Box) =>
  Math.max(0, a.x1 - a.x0) * Math.max(0, a.y1 - a.y0);

export function intersection(a: Box, b: Box): Box {
  return {
    x0: Math.max(a.x0, b.x0),
    x1: Math.min(a.x1, b.x1),
    y0: Math.max(a.y0, b.y0),
    y1: Math.min(a.y1, b.y1),
  };
}

/**
 * How much of a prop a nearer one may hide (owner, 21 Dec: two tents close
 * together may overlap a little, "cái nằm trước cái nằm sâu", but never so
 * the back one is mostly hidden): one of its own group (a camp's tents, a
 * stand of pines) up to a fifth, so its door and peak show; a landmark
 * behind something unrelated up to 15%.
 */
export const HIDE_CAP = { group: 0.2, landmark: 0.15 } as const;

/** The share of `back`'s box that `front`'s covers. */
export const hiddenShare = (back: Box, front: Box) =>
  area(intersection(back, front)) / (area(back) || 1);

/**
 * Whether two props stand as the rules allow: the farther (higher on the
 * picture) no more hidden by the nearer than its cap.
 */
export function standsClear(
  a: Pick<Placement, "kind" | "y" | "box" | "group">,
  b: Pick<Placement, "kind" | "y" | "box" | "group">,
) {
  const [back, front] = a.y <= b.y ? [a, b] : [b, a];
  const kin = !!back.group && back.group === front.group;
  const cap = kin
    ? HIDE_CAP.group
    : PROP_SHAPES[back.kind].landmark
      ? HIDE_CAP.landmark
      : 1;
  return hiddenShare(back.box, front.box) <= cap;
}

/** Where an item stands with this nudge along the road and this setback. */
function standAt(
  frame: TrailFrame,
  sx: number,
  item: SceneItem,
  nudge: number,
  setback: number,
) {
  const x = sx + item.along + nudge;
  const road = roadYAt(frame.layout.bends, x / TRAIL_H) * TRAIL_H;
  const off = roadHalf(road) + setback * depthScale(road);
  const y = item.side === "far" ? road - off : road + off;
  const shape = PROP_SHAPES[item.kind];
  const k = (item.size ?? 1) * depthScale(y);
  const box: Box = {
    x0: x - (shape.w * k) / 2,
    x1: x + (shape.w * k) / 2,
    y0: y - shape.h * k,
    y1: y,
  };
  return { x, y, k, box };
}

export interface Placed {
  placements: Placement[];
  /** Items that found no place clear of the stops (a scene to fix). */
  unplaced: { stop: number; item: SceneItem }[];
}

/**
 * Every scene's items in place. An item that would enter a stop's clear
 * zone, leave its scene's span or hide another prop past its cap (HIDE_CAP)
 * moves away from its stop along the road, then farther back from it; one
 * that still finds no room is left out and listed.
 */
export function placeScenes(frame: TrailFrame): Placed {
  const zones = frame.ids.map((_, i) => clearZone(frame, i));
  const placements: Placement[] = [];
  const unplaced: Placed["unplaced"] = [];
  frame.ids.forEach((id, i) => {
    const scene = sceneOf(id);
    const [sx] = toUnits(frame.layout.spots[i]);
    SCENE_SPECS[scene].forEach((item, n) => {
      const { backdrop = false } = PROP_SHAPES[item.kind];
      const between = !!(item.between ?? PROP_SHAPES[item.kind].between);
      const span = sceneSpan(frame, i, between);
      const group = item.group ?? null;
      const fits = (at: { y: number; box: Box }) =>
        at.box.x0 >= span.x0 &&
        at.box.x1 <= span.x1 &&
        at.box.y1 <= SHOWN_H &&
        zones.every((z, j) => (backdrop && j === i) || !overlaps(at.box, z)) &&
        placements.every((p) =>
          standsClear(p, { kind: item.kind, y: at.y, box: at.box, group }),
        );
      const away = Math.sign(item.along) || 1;
      // Farther back from the road the item is smaller (its depth): tried
      // after nudging it along.
      for (const extra of [0, 20, 40, 70, 100]) {
        for (let nudge = 0; nudge <= 80; nudge += 10) {
          const at = standAt(
            frame,
            sx,
            item,
            nudge * away,
            item.setback + extra,
          );
          if (!fits(at)) continue;
          placements.push({
            kind: item.kind,
            ...at,
            stop: i,
            scene,
            group,
            flip: !!item.flip,
            between,
            seed: 700 + i * 31 + n * 7,
          });
          return;
        }
      }
      unplaced.push({ stop: i, item });
    });
  });
  return { placements, unplaced };
}
