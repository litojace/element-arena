/**
 * The underside of every look's tail, from its drawing: the points of its
 * outline that can be its lowest, however it is turned. Runs in the page.
 */
import { rigAssets, rigKey } from "../../apps/client/src/animation/assets";
import type { UndersideView } from "../../apps/client/src/animation/on-ground";
import {
  lookDrawings,
  lookFingerprint,
  rigLooks,
  type RigLook,
} from "../../apps/client/src/animation/rig-drawings";
import { outlineOfPicture, type Point } from "./outline";

/** The box a tail is drawn in (art units) and its px a unit. */
const BOX = { x: -100, y: -60, side: 400 },
  FINE = 3;
/** How far a tail is turned by what moves it, at most (radians). */
const TURNS = 0.7;
/** The right view is the left one's mirror (on-ground.ts). */
const VIEWS: UndersideView[] = ["left", "down", "up"];

async function outlineOfDrawing(svg: string) {
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await image.decode();
  return outlineOfPicture(image, BOX.side * FINE, BOX.side * FINE).map(
    ([x, y]): Point => [x / FINE + BOX.x, y / FINE + BOX.y],
  );
}
/** Those that are the lowest at some turn, to a tenth of a rig unit. */
function lowestOnes(points: Point[]) {
  const kept: [number, number][] = [];
  for (let a = -TURNS; a <= TURNS; a += 0.02) {
    const height = ([x, y]: Point) => x * Math.sin(a) + y * Math.cos(a),
      most = Math.max(...points.map(height));
    if (kept.some((p) => height(p) > most - 0.1)) continue;
    const [x, y] = points.find((p) => height(p) === most)!;
    kept.push([+x.toFixed(1), +y.toFixed(1)]);
  }
  return kept;
}

/** A look's tail in each view, rig units from its joint, as seen; and the
 *  fingerprint of the drawings it was measured from. */
async function undersidesOf(look: RigLook) {
  const views: Partial<Record<UndersideView, [number, number][]>> = {},
    suffix = look.key.slice(look.id.length),
    assets = new Map(rigAssets(look.id, look.look).map((a) => [a.key, a])),
    draws = lookDrawings(look);
  for (const view of VIEWS) {
    const { draw } = draws.find((d) => d.part === "tail" && d.dir === view)!,
      joint = assets.get(rigKey(look.id, view, "tail", suffix));
    const outline = await outlineOfDrawing(
      draw[0](`${BOX.x} ${BOX.y} ${BOX.side} ${BOX.side}`),
    );
    if (!outline.length) {
      views[view] = [];
      continue;
    }
    if (!joint) throw new Error(`${look.key} has no tail's joint, ${view}`);
    views[view] = lowestOnes(
      outline.map(([x, y]) => [
        (x - 100) * 0.5 - joint.x,
        (y - 130) * 0.5 - joint.y,
      ]),
    );
  }
  return { key: look.key, views, print: lookFingerprint(look, "tail") };
}
export async function allUndersides() {
  const all = [];
  for (const look of rigLooks()) all.push(await undersidesOf(look));
  return all;
}
