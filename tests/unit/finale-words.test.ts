import { describe, expect, it } from "vitest";
import { FINALE_COMICS } from "../helpers/finale-comics";

/** What each panel with the sung note letters, in the finale. */
const SUNG = FINALE_COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.flatMap(({ sounds = [] }) => {
      const note = sounds.find(
        ({ text }) =>
          typeof text !== "string" && text.line === "story.finale.sung",
      );
      const bonk = sounds.find(({ text }) => text === "bonk.");
      return note && bonk ? [{ page: page.id, note, bonk }] : [];
    }),
  ),
);

describe('"bonk." and DO!', () => {
  it("are both lettered at the bump and on the last page", () => {
    expect(SUNG.map(({ page }) => page)).toEqual(["note", "its-manners"]);
  });

  // It takes 300 ms to fade (story.css, sc-leave).
  it.each(SUNG)('"bonk." is gone before DO! comes ($page)', (at) => {
    expect(at.bonk.until).toBeDefined();
    expect(at.bonk.until! + 300).toBeLessThanOrEqual(at.note.at!);
  });
});
