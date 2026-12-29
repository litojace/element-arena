/**
 * A champion's own arms at rest, measured on its everyday drawing, for a guest
 * who is new to the film: the numbers engine/resting.ts asks for. For
 * measure-own.mts.
 */
import type { CharacterId } from "@arena/shared";
import {
  rigAssets,
  type RigAsset,
} from "../../../apps/client/src/animation/assets";

/** Points a rig unit; an art unit is half of one. */
const FINE = 20;
/** Alpha from which a point is solid. */
const SOLID = 128;
/** Where along the arm its thickness is looked at: past the shoulder, before
 *  the paw. */
const BETWEEN = [0.45, 0.75] as const;

export interface OwnArm {
  view: string;
  part: string;
  /** From the joint it turns about to the paw's far end, in rig units. */
  long: number;
  wide: number;
}
async function measure(view: string, part: string, asset: RigAsset) {
  const image = new Image();
  image.src = asset.url;
  await image.decode();
  const wide = Math.round((asset.width * FINE) / 2),
    high = Math.round((wide * image.height) / image.width),
    canvas = document.createElement("canvas");
  Object.assign(canvas, { width: wide, height: high });
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  c.drawImage(image, 0, 0, wide, high);
  const { data } = c.getImageData(0, 0, wide, high),
    joint = { x: asset.originX * wide, y: asset.originY * high };
  const solid = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < wide &&
    y < high &&
    data[(Math.round(y) * wide + Math.round(x)) * 4 + 3] > SOLID;
  let end = { ...joint, far: 0 };
  for (let y = Math.ceil(joint.y); y < high; y++)
    for (let x = 0; x < wide; x++) {
      const far = Math.hypot(x - joint.x, y - joint.y);
      if (far > end.far && solid(x, y)) end = { x, y, far };
    }
  const way = {
    x: (end.x - joint.x) / end.far,
    y: (end.y - joint.y) / end.far,
  };
  /** Straight across the arm, that far down it, from its own middle. */
  const across = (k: number) => {
    let points = 0;
    for (let at = -wide; at <= wide; at++)
      if (
        solid(
          joint.x + way.x * end.far * k - way.y * at,
          joint.y + way.y * end.far * k + way.x * at,
        )
      )
        points++;
    return points / FINE;
  };
  const cuts = Array.from({ length: 7 }, (_, i) =>
    across(BETWEEN[0] + ((BETWEEN[1] - BETWEEN[0]) * i) / 6),
  );
  return {
    ...{ view, part, long: end.far / FINE },
    wide: cuts.reduce((sum, it) => sum + it, 0) / cuts.length,
  };
}
export async function measureOwnArms(id: CharacterId): Promise<OwnArm[]> {
  const assets = rigAssets(id, null),
    found: OwnArm[] = [];
  for (const view of ["down", "left", "up"])
    for (const part of ["armL", "armR"]) {
      const asset = assets.find(
        ({ key }) => key === `rig-${id}-${view}-${part}`,
      );
      if (asset) found.push(await measure(view, part, asset));
    }
  return found;
}
