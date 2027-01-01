/**
 * The set as it is uploaded: the ten subjects side by side on one strip, each
 * page cut from it. SWAP puts a proposal in a subject's place (proposals.ts).
 */
import {
  SUBJECTS,
  panorama,
  seamMedallions,
  type Ctx,
  type Shot,
} from "./compose";
import { finishShot, startShot } from "./figures";
import { FONT_FACES } from "./fonts";
import { proposalFor } from "./proposals";
import { road } from "./road";
import { checkRoadEnds, clearSigns } from "./road-ends";
import { story } from "./story-shot";
import { token } from "./tokens";

const INK = token("ink");

/** The ten scenes, in upload order. */
const ORDER = [
  "raid",
  "story",
  "duel",
  "roster",
  "teams",
  "ffa",
  "spire",
  "plaza",
  "shop",
  "pets",
];

/** The set, in upload order. */
export const SHOTS: Shot[] = ORDER.map((scene) => {
  const shot =
    proposalFor(scene) ?? [...SUBJECTS, story].find((s) => s.scene === scene);
  if (!shot) throw new Error(`app store shots: no subject draws "${scene}"`);
  return shot;
});

/** One upload: the panorama slice, the shot's own composition, and over its backdrop the road and the seams' medallions. */
export function page(c: Ctx) {
  startShot(c);
  clearSigns();
  const colors = SHOTS.map((s) => s.color);
  const shot = SHOTS[c.index].compose(c);
  finishShot(c);
  checkRoadEnds(c);
  return `<!doctype html><meta charset="utf-8"><style>
    ${FONT_FACES}
    html, body { margin: 0; width: ${c.width}px; height: ${c.height}px; overflow: hidden; background: ${INK}; }
    body { position: relative; }
    img { display: block; }
  </style>${panorama(c, colors)}${shot}${road(c)}${seamMedallions(c)}`;
}
