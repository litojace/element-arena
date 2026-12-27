// In the harness page: the crowned ram as one lit scene, all of it at once,
// to judge its shape before it is cut in pieces.
import { vec } from "../../../apps/client/src/boss-redesign/kit/view";
import {
  BODY_VIEWS,
  HIPS,
  SIZE,
  type Hip,
} from "../../../apps/client/src/boss-redesign/cragmuff-crowned/measures";
import {
  chest,
  coatParts,
  headOnBody,
  legAt,
} from "../../../apps/client/src/boss-redesign/cragmuff-crowned/model";
import type { Chapter } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/crown";
import { RAID } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/palette";
import { put } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/place";
import { tail } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/wool";
import { TAIL } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/measures";
import { paintScene } from "../../../apps/client/src/boss-redesign/sculpt/scene";

export const ROOM = { width: 300, height: 310, x: 150, y: 270 };

export function peekWhole(view: number, chapter: Chapter, scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = ROOM.width * scale;
  canvas.height = ROOM.height * scale;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!,
    k = scale * SIZE;
  ctx.setTransform(k, 0, 0, k, ROOM.x * scale, ROOM.y * scale);
  paintScene(
    ctx,
    [
      ...coatParts(RAID),
      chest(RAID),
      put(tail(RAID), vec(TAIL.x, TAIL.y, TAIL.z)),
      ...(Object.keys(HIPS) as Hip[]).flatMap((hip) => legAt(hip, RAID)),
      ...headOnBody(view, chapter, RAID),
    ],
    BODY_VIEWS[view],
  );
  return canvas.toDataURL("image/png");
}
