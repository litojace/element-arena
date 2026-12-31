import frame from "./sandstorm-canyon/frame.json";
import around from "./sandstorm-canyon/around.webp?url";
import beyond from "./sandstorm-canyon/beyond.webp?url";
import blocks from "./sandstorm-canyon/blocks.webp?url";
import court from "./sandstorm-canyon/court.webp?url";
import { CourtPictures, paintedCourt } from "./court-pictures";

/**
 * Sandstorm Canyon, modelled in Blender and painted over
 * (scripts/court-blender): red banded cliffs and buttes round a floor of
 * wind-packed sand.
 */
export const SANDSTORM_CANYON = paintedCourt(
  new CourtPictures(
    "sandstorm-canyon",
    { court, beyond, around, blocks },
    "#b3896a",
  ),
  frame,
);
