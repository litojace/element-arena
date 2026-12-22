/**
 * A story room's closer shot: while the scene is between you and Fawnfare
 * (the first seconds of "Shh", the hit and the last note of First Tussle),
 * the camera comes in and frames the two of you, so their faces read on a
 * phone. The fight's own camera has the rest.
 *
 * It only ever shows a part of what that camera shows, so it needs no
 * bounds of its own. It eases in and out; with Reduce motion there is none.
 */
import type { Snapshot } from "../../../../packages/shared/src/index";
import {
  SHY_START,
  shyTogether,
} from "../../../../packages/shared/src/story/shy-start";
import type { CameraView } from "../follow-camera";

/** Room kept round the two (world px), and how far in it may come. */
export const STORY_SHOT = {
  besideThem: 300,
  overThem: 210,
  most: 2,
  /**
   * How long it takes to come in, and to go out again (ms): the first wave
   * of "Shh" waits until it is out.
   */
  inMs: 700,
  outMs: SHY_START.out * 1000,
};

type At = { x: number; y: number };
const clamp = (n: number, lo: number, hi: number) =>
  lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, n));

/** The scene is close now, and whether it opens the room. */
export function closeScene(
  story: Snapshot["story"],
): "opening" | "later" | undefined {
  if (story?.shy) return shyTogether(story.shy.step) ? undefined : "opening";
  const step = story?.tussle?.step;
  return step === "bonk" || step === "note" ? "later" : undefined;
}

/** `view`, `k` (0–1) of the way to framing `a` and `b`. */
export function frameTwo(
  view: CameraView,
  screen: { width: number; height: number },
  a: At,
  b: At,
  k: number,
): CameraView {
  const wide = screen.width / view.zoomX,
    high = screen.height / view.zoomY;
  const fit = Math.min(
    wide / (Math.abs(a.x - b.x) + STORY_SHOT.besideThem),
    high / (Math.abs(a.y - b.y) + STORY_SHOT.overThem),
  );
  const zoom = 1 + (clamp(fit, 1, STORY_SHOT.most) - 1) * k;
  const spareX = (wide - wide / zoom) / 2,
    spareY = (high - high / zoom) / 2;
  const to = (from: number, middle: number, spare: number) =>
    clamp(from + (middle - from) * k, from - spare, from + spare);
  return {
    ...view,
    x: to(view.x, (a.x + b.x) / 2, spareX),
    y: to(view.y, (a.y + b.y) / 2, spareY),
    zoomX: view.zoomX * zoom,
    zoomY: view.zoomY * zoom,
  };
}

export class StoryShot {
  private room = "";
  /** How far in it is (0–1), before easing. */
  private in = 0;
  /** Where the two last stood, to ease out from. */
  private two?: [At, At];

  view(
    view: CameraView,
    screen: { width: number; height: number },
    state: Snapshot | undefined,
    where: (id: string) => At | undefined,
    delta: number,
    reduced: boolean,
  ): CameraView {
    const scene = closeScene(state?.story);
    const room = state?.code ?? "";
    if (room !== this.room) {
      this.room = room;
      this.in = scene === "opening" ? 1 : 0;
      this.two = undefined;
    }
    if (reduced) this.in = 0;
    else {
      const { inMs, outMs } = STORY_SHOT;
      this.in = clamp(this.in + (scene ? delta / inMs : -delta / outMs), 0, 1);
    }
    if (scene && state) {
      const [you, other] = [false, true].map((body) =>
        state.players.find((p) => !!p.body === body),
      );
      const a = you && where(you.id),
        b = other && where(other.id);
      if (a && b)
        this.two = [
          { x: a.x, y: a.y },
          { x: b.x, y: b.y },
        ];
    }
    if (!this.in || !this.two) return view;
    const k = this.in * this.in * (3 - 2 * this.in);
    return frameTwo(view, screen, ...this.two, k);
  }
}
