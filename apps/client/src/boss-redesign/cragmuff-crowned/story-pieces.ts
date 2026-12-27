// What a story comic draws of it: calm, its crown still whole, never up on
// its hind legs, with the story's own faces. A comic shows it far closer than
// the raid does, so its page is sharper; without the fight's pieces it is no
// heavier.
import { gazeShift, STORY_FACES, STORY_MOODS } from "../../art/story-faces";
import { eyesName } from "../cragmuff/story-face";
import type { PieceSpec } from "../kit/atlas";
import type { Ctx } from "../kit/brush";
import { paintEyes, paintStoryMouth } from "./features";
import { SIZE } from "./measures";
import { EYES, STORY_EYES, type EyeSet } from "./moods";
import { RAID } from "./palette";
import { EYES_BOX, MOUTH_BOX } from "./pieces";

/** Page pixels per unit, over the raid page's. */
const SHARPER = 1.7;
/** The fight's own: rearing, the later chapters' crowns, and what flies off it. */
const FIGHT_ONLY =
  /^(bodyR|over|overR|overd|crownd|cored|rock|steam|ember|gem_open|shade)(_|$)|^(crown|horns[BF]d?)_\d_[23]$/;
/** The ways its eyes can look aside, in a drawing, in the views with room for it. */
const ASIDE = ["left", "right"] as const,
  LOOKS_IN = [0, 1];

function facesIn(view: number, q: number): PieceSpec[] {
  const piece = (
    name: string,
    box: PieceSpec["box"],
    paint: (c: Ctx) => void,
  ): PieceSpec => ({
    name,
    box,
    q,
    paint(ctx) {
      ctx.scale(SIZE, SIZE);
      paint(ctx);
    },
  });
  const eyes = (face: string, set: EyeSet, down: boolean) =>
    [undefined, ...(LOOKS_IN.includes(view) ? ASIDE : [])].map((aside) => {
      const gaze =
        aside && down
          ? (`down-${aside}` as const)
          : (aside ?? (down ? "down" : undefined));
      return piece(
        eyesName(view, aside ? `${face}@${aside}` : face),
        EYES_BOX,
        (c) => paintEyes(c, view, set, RAID, gazeShift(gaze)),
      );
    });
  return [
    // At rest it looks ahead on the raid's own piece.
    ...eyes("idle", EYES.idle, false).slice(1),
    ...STORY_MOODS.flatMap((mood) => [
      ...eyes(mood, STORY_EYES[mood], STORY_FACES[mood].gaze === "down"),
      piece(`mouth_${view}_${mood}`, MOUTH_BOX, (c) =>
        paintStoryMouth(c, view, STORY_FACES[mood].mouth, RAID),
      ),
    ]),
  ];
}
/** The raid's pieces it keeps, and the story's faces. */
export function storyPieces(raid: readonly PieceSpec[]): PieceSpec[] {
  const pieces = raid
    .filter(({ name }) => !FIGHT_ONLY.test(name))
    .map((piece) => ({ ...piece, q: piece.q * SHARPER }));
  const { q } = pieces.find(({ name }) => name === "eyes_0_idle")!;
  return [...pieces, ...[0, 1, 2].flatMap((v) => facesIn(v, q))];
}
