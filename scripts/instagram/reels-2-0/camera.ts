/**
 * The upright picture's camera (README.md here): the previews' director
 * (../../app-store/preview/director.ts) framed for 9:16. record.spec.ts
 * steers the game's camera by it, and cast.ts scores a fight on what it
 * would show.
 */
import type { Spot } from "../../app-store/preview/battle-sim";
import { direct, type Shot } from "../../app-store/preview/director";
import { FPS, PART } from "./plan";
import type { Look, Scene } from "./scene";

/** Room round the fighters in an upright picture, in world units. */
const ROOM = { side: 70, top: 230, bottom: 150 };

/** Each frame's camera, the warm-up's too; `z` counts from the widest view. */
export function track(
  { camera, warm }: Pick<Scene, "camera" | "warm">,
  where: Spot[][],
): Shot[] {
  if (camera.path) return along(camera.path, camera, where.length, warm);
  if (camera.over) return pushIn(camera.over, camera, where.length);
  return party(camera, where);
}

/** How long (s) before and after a frame its path is evened out over. */
const EASE = 0.25;

/** From place to place, setting off and stopping softly. */
function along(
  path: Look[],
  { widest }: Scene["camera"],
  frames: number,
  warm: number,
): Shot[] {
  const reach = Math.round(EASE * FPS);
  return Array.from({ length: frames }, (_, f) => {
    let [x, y, high, total] = [0, 0, 0, 0];
    for (let near = -reach; near <= reach; near++) {
      const weight = 1 + Math.cos((Math.PI * near) / (reach + 1));
      const at = lookAt(path, (f - warm + near) / FPS);
      x += weight * at[1];
      y += weight * at[2];
      high += weight * at[3];
      total += weight;
    }
    return { x: x / total, y: y / total, z: (widest * total) / high };
  });
}

/** Straight between the path's places; still before the first, past the last. */
function lookAt(path: Look[], seconds: number): Look {
  const next = path.findIndex(([at]) => at > seconds);
  if (next === 0) return path[0];
  if (next < 0) return path[path.length - 1];
  const [a, b] = [path[next - 1], path[next]];
  const share = (seconds - a[0]) / (b[0] - a[0]);
  return a.map((v, i) => v + (b[i] - v) * share) as Look;
}

/** Still over one spot, slowly closing in all the while. */
const pushIn = (
  [x, y]: [x: number, y: number],
  { closest, widest }: Scene["camera"],
  frames: number,
): Shot[] =>
  Array.from({ length: frames }, (_, f) => ({
    x,
    y,
    z: 1 + ((widest / closest - 1) * f) / Math.max(1, frames - 1),
  }));

/** Follows the whole party. */
const party = ({ closest, widest }: Scene["camera"], where: Spot[][]): Shot[] =>
  direct(where, {
    view: { width: (widest * PART.width) / PART.height, height: widest },
    maxZoom: widest / closest,
    wholeParty: true,
    margin: ROOM,
  });

/** Where a spot is in the picture, as shares of its width and height. */
export function inPicture(
  at: Pick<Spot, "x" | "y">,
  shot: Shot,
  { widest }: Scene["camera"],
) {
  const height = widest / shot.z;
  return {
    x: 0.5 + (at.x - shot.x) / ((height * PART.width) / PART.height),
    y: 0.5 + (at.y - shot.y) / height,
  };
}
