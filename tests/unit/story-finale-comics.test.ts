import { describe, expect, it } from "vitest";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { CHARACTERS } from "../../packages/shared/src";
import { FINALE_CHAPTER } from "../../packages/shared/src/story/drafts/finale";
import { FINALE_COMICS } from "../helpers/finale-comics";

describe("the finale's comics", () => {
  // They aren't in comics.ts until chapters 2 to 7 are, so the test every
  // listed comic has doesn't see a stage id that nobody has.
  const stages = FINALE_CHAPTER.stages.map((s) => s.id);
  it.each(FINALE_COMICS)("$id is placed at a stage", (c) => {
    expect(stages).toContain(
      "before" in c.place ? c.place.before : c.place.after,
    );
  });

  // The Notebook lists a chapter's comics by title alone: seven rows said
  // "The Eighth Note" till 23 Dec.
  it.each(LOCALES)("each has its own title ($id)", ({ id: lang }) => {
    const titles = FINALE_COMICS.map((c) => MESSAGES[lang][c.title]);
    expect(titles.filter((title, i) => titles.indexOf(title) !== i)).toEqual(
      [],
    );
  });

  // Mystowl was missing from the crowd till 23 Dec: "I brought everybody".
  it("shows everybody where the words say so", () => {
    const shown = (comic: string, page: string) =>
      FINALE_COMICS.find((c) => c.id === comic)!
        .pages.find((p) => p.id === page)!
        .panels.flatMap((panel) => panel.actors.map((a) => a.who));
    const missing = (who: readonly string[]) =>
      Object.keys(CHARACTERS).filter((id) => !who.includes(id));
    // Terradon and Mossloth come down later, asleep.
    expect(missing(shown("c8.reveal", "everybody")).sort()).toEqual([
      "mossloth",
      "terradon",
    ]);
    expect(missing(shown("c8.evening", "eight-jets"))).toEqual([]);
  });
});
