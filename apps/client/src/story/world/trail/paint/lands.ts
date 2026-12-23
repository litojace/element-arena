/** Which place each chapter's trail is painted in (land.ts). */
import type { TrailLand } from "./land";
import { GARDENS_LAND } from "./gardens/land";
import { ROOTS_LAND } from "./roots/land";
import { SHALLOWS_LAND } from "./shallows/land";
import { HEIGHTS_LAND } from "./heights/land";
import { VALE_LAND } from "./vale/land";

const LANDS: Readonly<Record<string, TrailLand>> = {
  c1: VALE_LAND,
  c2: SHALLOWS_LAND,
  c3: GARDENS_LAND,
  c4: HEIGHTS_LAND,
  finale: ROOTS_LAND,
};

export function landOf(chapter: string): TrailLand {
  const land = LANDS[chapter];
  if (!land)
    throw new Error(
      `story trail: chapter "${chapter}" has no painted place; add it to trail/paint/lands.ts`,
    );
  return land;
}
