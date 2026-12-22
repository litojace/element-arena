/**
 * Before the Sun Atrium's doors on the first real evening (chapter 5;
 * painted by scenery/paint/atrium-front.ts).
 */
import type { Backdrop, ScenePiece } from "./backdrop";

const SKY: ScenePiece = { picture: "atrium-front-sky" };
const FRONT: ScenePiece = { picture: "atrium-front" };

export const ATRIUM_FRONT_BACKDROPS = {
  "atrium-front": {
    layers: { far: [SKY], mid: [FRONT] },
    ground: "painted",
    light: "dusk",
  },
  /** For the photo: Prismell's rainbow over everyone, its gray stripe in it. */
  "atrium-front-photo": {
    layers: {
      far: [SKY],
      mid: [FRONT, { picture: "atrium-front-rainbow" }],
    },
    ground: "painted",
    light: "dusk",
  },
} satisfies Record<string, Backdrop>;
