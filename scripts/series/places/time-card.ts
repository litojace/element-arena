/** A black card with a few white words in the middle: when, or where, what
 *  comes next is. Nothing else is in the picture. */
import { CAPTION_FONT } from "../engine/captions";
import { FRAME } from "../engine/camera";
import type { SceneScript, Stretch } from "../engine/scene";
import type { SceneFilm } from "../engine/stage";
import { ease } from "../engine/time";

export const BLACK = "#000000";
/** As large as "Earlier that night" fits the safe column (captions.ts). */
const SIZE = 94;
/** The words come and go softly, in so many seconds. */
export const SOFTLY = 0.25;

export const timeCardFilm = (
  script: SceneScript,
  words: { text: string } & Stretch,
): SceneFilm => ({
  script,
  async open({ c }) {
    return {
      castAt: () => [],
      poseAt: () => ({
        facing: "down",
        mood: "normal",
        mouth: "own",
        act: () => {},
      }),
      draw(t) {
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.fillStyle = BLACK;
        c.fillRect(0, 0, FRAME.width, FRAME.height);
        c.globalAlpha =
          ease(t, words.from, words.from + SOFTLY) *
          (1 - ease(t, words.to - SOFTLY, words.to));
        c.font = `${SIZE}px ${CAPTION_FONT}`;
        c.letterSpacing = `${SIZE * 0.02}px`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = "#ffffff";
        c.fillText(words.text, FRAME.width / 2, FRAME.height / 2);
        c.restore();
      },
    };
  },
});
/** Over a scene just drawn: its light comes up from that black, `up` from 0
 *  to 1. */
export function lightComesUp(c: CanvasRenderingContext2D, up: number) {
  if (up >= 1) return;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1 - up;
  c.fillStyle = BLACK;
  c.fillRect(0, 0, FRAME.width, FRAME.height);
  c.restore();
}
