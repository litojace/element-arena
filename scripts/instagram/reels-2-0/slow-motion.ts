/**
 * The end of a film in slow motion (README.md here), for a moment the game
 * passes too soon to be read: the game's time runs slowly while the camera goes
 * on at its own pace, and every frame is drawn sharp.
 */
import type { Page } from "@playwright/test";
import { FPS } from "./plan";
import type { Scene } from "./scene";

/** From second `from` of the film to its end, `seconds` long, the game runs at
 * `rate` of its own time. */
export type Slow = { from: number; seconds: number; rate: number };
type Timed = Pick<Scene, "seconds" | "slow">;

const starts = (slow: Slow) => Math.round(slow.from * FPS);

/** How many frames the film has. */
export const filmFrames = ({ seconds, slow }: Timed) =>
  slow
    ? starts(slow) + Math.round(slow.seconds * FPS)
    : Math.round(seconds * FPS);

/** Which of the game's frames the film's frame `f` shows. */
export function gameFrame({ slow }: Pick<Scene, "slow">, f: number) {
  const from = slow ? starts(slow) : Infinity;
  return f < from ? f : from + Math.floor((f - from) * slow!.rate);
}

export const isSlow = ({ slow }: Pick<Scene, "slow">, f: number) =>
  !!slow && f >= starts(slow);

/** The page's clock only calls for a frame every 16 ms: from here on it draws
 * when told to (`__draw`), however little time has passed. */
function drawsWhenTold() {
  const page = window as any;
  if (page.__draw) return;
  let waiting: FrameRequestCallback[] = [];
  window.requestAnimationFrame = (draw) => waiting.push(draw);
  window.cancelAnimationFrame = (id) => {
    waiting[id - 1] = () => {};
  };
  page.__draw = () => {
    const now = waiting;
    waiting = [];
    for (const draw of now) draw(performance.now());
  };
}

/** Before the first slow frame, while the clock still runs as ever: whatever
 * draws hands itself over on its next frame. */
export const getsReady = (page: Page) => page.evaluate(drawsWhenTold);

/** One frame of slow time, seen by `camera`. */
export async function slowStep(page: Page, { rate }: Slow, camera: unknown) {
  const ms = Math.max(1, Math.round((1000 / FPS) * rate));
  await page.clock.runFor(ms);
  await page.evaluate(
    ({ ms, camera }) => {
      const w = window as any;
      w.__previewCam = camera;
      w.__stepAnimations?.(ms);
      w.__draw();
    },
    { ms, camera },
  );
}
