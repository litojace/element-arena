// A phone too slow for a film at every pixel of its screen gets two to a CSS
// px from the next cut (story/premiere/film-ease.ts).
import { describe, expect, it } from "vitest";
import {
  EASE_UNDER_FPS,
  FilmEase,
} from "../../apps/client/src/story/premiere/film-ease";
import { TIMES } from "../../apps/client/src/story/premiere/timing";
import {
  EASED_FILM_SHARPNESS,
  FILM_SHARPNESS,
  liveDensity,
} from "../../apps/client/src/story/comic/sharpness";

/** The watch after `ms` of frames at `fps`, from `from`. */
function after(ms: number, fps: number, ease = new FilmEase(), from = 500) {
  for (let t = 0; t <= ms; t += 1000 / fps) ease.frame(from + t);
  return ease;
}
/** When the first picture gives way to the next, ms. */
const FIRST_CUT = TIMES.meadow.ms;

describe("a film on a slow phone", () => {
  it("is eased at the first cut, once", () => {
    const ease = after(FIRST_CUT, 19);
    expect(ease.atCut()).toBe(true);
    expect(ease.atCut()).toBe(false);
  });
  it("stays as it is at 30 frames a second and over", () => {
    for (const fps of [30, 45, 60, 120])
      expect(after(FIRST_CUT, fps).atCut(), `${fps} fps`).toBe(false);
    expect(EASE_UNDER_FPS).toBeLessThan(28);
  });
  it("isn't judged by its first second", () => {
    const ease = after(900, 5);
    expect(after(FIRST_CUT - 900, 60, ease, 1400).atCut()).toBe(false);
  });
  it("isn't eased later by one slow picture", () => {
    const ease = after(FIRST_CUT, 60);
    expect(after(8000, 12, ease, 7000).atCut()).toBe(false);
  });
  it("gets the same figures on a smaller canvas", () => {
    expect(EASED_FILM_SHARPNESS.zoom).toBe(FILM_SHARPNESS.zoom);
    expect(liveDensity(EASED_FILM_SHARPNESS, 852, 393, 1, 3)).toBe(2);
  });
});
