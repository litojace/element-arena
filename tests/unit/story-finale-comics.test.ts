import { describe, expect, it } from "vitest";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { propPicturesFor } from "../../apps/client/src/story/comic/comic-backdrops";
import { CHARACTERS } from "../../packages/shared/src";
import { FINALE_CHAPTER } from "../../packages/shared/src/story/chapters/finale";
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

  it("ends on its name, after every word and sound of its last page", () => {
    const named = FINALE_COMICS.flatMap((c) =>
      c.pages.flatMap((p) =>
        p.panels.filter((panel) => panel.heading).map(() => `${c.id} ${p.id}`),
      ),
    );
    const last = FINALE_COMICS.at(-1)!;
    const page = last.pages.at(-1)!;
    expect(named).toEqual([`${last.id} ${page.id}`]);
    const [panel] = page.panels;
    const { line, at } = panel!.heading!;
    expect(MESSAGES.en[line]).toBe("The Eighth Note");
    for (const said of [...(panel!.bubbles ?? []), ...(panel!.sounds ?? [])])
      expect(said.at ?? 0).toBeLessThan(at);
  });

  // A picture missing from the list is fetched in the middle of its page.
  it("has every prop's pictures before it opens, water's second one too", () => {
    for (const comic of FINALE_COMICS) {
      const listed = propPicturesFor(comic);
      const over = comic.pages.flatMap((p) =>
        p.panels.flatMap((panel) =>
          (panel.props ?? []).flatMap((prop) =>
            "runs" in prop && prop.runs ? [prop.runs.picture] : [],
          ),
        ),
      );
      expect(listed, comic.id).toEqual(expect.arrayContaining(over));
    }
    expect(propPicturesFor(FINALE_COMICS.at(-1)!).length).toBeGreaterThan(0);
  });
});
