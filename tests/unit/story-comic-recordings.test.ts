/** What a comic loads of its sounds before it shows (comic-screen.ts). */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  panelCues,
  recordingsOf,
  recordingsOrRecipes,
} from "../../apps/client/src/story/comic/comic-cues";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { COMIC_CUES } from "../../apps/client/src/story/comic/cues";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("a comic's recordings", () => {
  it.each(COMICS.map((c) => [c.id, c] as const))(
    "%s asks for each one a panel of it plays",
    (_, comic) => {
      const asked = recordingsOf(comic);
      for (const page of comic.pages)
        for (const panel of page.panels)
          for (const [, cue] of panelCues(panel))
            expect(asked, cue).toContain(COMIC_CUES[cue].recording);
    },
  );

  it("hold the comic back 3 s at most, when the network is slow", async () => {
    const shown = vi.fn();
    void recordingsOrRecipes(new Promise(() => {})).then(shown);
    await vi.advanceTimersByTimeAsync(2900);
    expect(shown).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(200);
    expect(shown).toHaveBeenCalled();
  });

  it("don't hold it back once they are ready, or with no sound at all", async () => {
    const shown = vi.fn();
    void recordingsOrRecipes(Promise.resolve()).then(shown);
    void recordingsOrRecipes(undefined).then(shown);
    await vi.advanceTimersByTimeAsync(0);
    expect(shown).toHaveBeenCalledTimes(2);
  });
});
