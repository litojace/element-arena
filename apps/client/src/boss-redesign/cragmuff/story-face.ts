// The story's faces on Cragmuff (art/story-faces.ts), for his comics' page
// alone: how far each lets his lids down and sets his heavy brows, and its
// mouth on his muzzle.
import {
  gazeShift,
  STORY_FACES,
  STORY_MOODS,
  type Gaze,
  type StoryMood,
} from "../../art/story-faces";
import type { Ctx } from "../kit/brush";
import type { PieceSpec } from "../kit/atlas";
import { faceViewAt } from "../kit/view";
import { paintEyesAs, paintMouthLine, REST, type EyeSet } from "./face";
import type { HeadShape } from "./head";
import type { Materials } from "./palette";

const SETS: Record<StoryMood, EyeSet> = {
  sad: { lid: [0.42, 0.86], corners: [0.24, 0], frown: -1.35, rise: 1.08 },
  worried: { lid: [0.78, 1.04], corners: [0.1, 0], frown: -1.4, rise: 1.24 },
  gentle: { lid: [0.7, 0.7], corners: [0.06, 0.08], frown: -0.3, rise: 1.18 },
  surprised: { lid: [1.06, 1.04], corners: [0, 0.06], frown: -0.5, rise: 1.56 },
  ashamed: { lid: [0.24, 0.6], corners: [0.26, 0.04], frown: -1.1, rise: 0.98 },
  listening: { lid: [0.9, 0.86], corners: [0, 0.1], frown: -0.25, rise: 1.24 },
  determined: { lid: [0.72, 0.26], frown: 0.95, rise: 1.02 },
};
/** The ways his eyes can look aside, in a drawing: his page has no more. */
const ASIDE = ["left", "right"] as const;
type Aside = (typeof ASIDE)[number];
/** The views with room for a look aside: in profile there is none. */
const LOOKS_IN = [0, 1];

/** Whether a piece of his story page is one of these faces, by its name: a
 *  sticker has none (story/stickers/paint/keeper-figure.ts). */
export const isStoryFace = (name: string) =>
  /^eyes_\d_\w+@/.test(name) ||
  STORY_MOODS.some((mood) => name.endsWith(`_${mood}`));

export const eyesName = (view: number, face: string) => `eyes_${view}_${face}`;

/** The name of the eyes that look `gaze` (on the reader's screen), after
 *  `eyes_<view>_`. `mirrored`: he is drawn turned over. */
export function gazing(
  face: string,
  gaze: Gaze | undefined,
  mirrored: boolean,
) {
  const across = gaze?.split("-").at(-1);
  if (across !== "left" && across !== "right") return face;
  const turned: Aside = across === "left" ? "right" : "left";
  return `${face}@${mirrored ? turned : across}`;
}

interface Face {
  faceYaw: readonly number[];
  head: HeadShape;
  materials: Materials;
  quality: number;
}
/** What the story page has over the raid's. */
export function storyFacePieces({
  faceYaw,
  head,
  materials,
  quality,
}: Face): PieceSpec[] {
  const views = faceYaw.map((yaw, view) => faceViewAt(yaw, view));
  const piece = (
    name: string,
    box: PieceSpec["box"],
    paint: (c: Ctx) => void,
  ): PieceSpec => ({ name, box, q: quality, paint });
  return [0, 1, 2].flatMap((v) => {
    const eyes = (face: string, set: EyeSet & { gaze?: Gaze }) => {
      const looks = [undefined, ...(LOOKS_IN.includes(v) ? ASIDE : [])];
      return looks.map((aside) => {
        const down = set.gaze === "down",
          gaze =
            aside && down ? (`down-${aside}` as const) : (aside ?? set.gaze);
        return piece(
          eyesName(v, aside ? `${face}@${aside}` : face),
          [-90, -60, 90, 60],
          (c) =>
            paintEyesAs(
              c,
              views[v],
              head,
              { ...set, looks: gazeShift(gaze) },
              materials,
            ),
        );
      });
    };
    return [
      ...eyes("idle", REST).slice(1),
      ...STORY_MOODS.flatMap((mood) => [
        ...eyes(mood, { ...SETS[mood], gaze: STORY_FACES[mood].gaze }),
        piece(`mouth_${v}_${mood}`, [-80, -30, 90, 70], (c) =>
          paintMouthLine(c, views[v], head, STORY_FACES[mood].mouth, materials),
        ),
      ]),
    ];
  });
}
