import { describe, expect, it } from "vitest";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicPage } from "../../apps/client/src/story/comic/comic-types";

// Chapter 7's pictures agree with its words about where everyone is and
// which half of town has power. A cold read found close panels behind which
// the town was still lit after it "went dark", and the Ring stood before
// anyone had climbed it (#320, 23 Dec).

const comic = (id: string) => {
  const found = COMICS.find((c) => c.id === id);
  if (!found) throw new Error(`no comic ${id}`);
  return found;
};
/** Each panel of `pages`, as "page: backdrop", with the pictures it shows. */
const shown = (pages: readonly ComicPage[]) =>
  pages.flatMap(({ id, panels }) =>
    panels.map(({ backdrop }) => ({
      panel: `${id}: ${backdrop}`,
      pictures: Object.values(BACKDROPS[backdrop].layers).flatMap((pieces) =>
        (pieces ?? []).map(({ picture }) => picture),
      ),
    })),
  );
const showing = (pages: readonly ComicPage[], pictures: readonly string[]) =>
  shown(pages)
    .filter((p) => p.pictures.some((name) => pictures.includes(name)))
    .map(({ panel }) => panel);

/** Coilworks with a half of it, or all of it, lit. */
const LIT = [
  "coilworks-sky",
  "coilworks-sky-soft",
  "coilworks-street",
  "coilworks-street-soft",
  "coilworks-street-whole",
];
/** The Ring's top deck. */
const TOP = ["ring-top", "ring-top-soft", "ring-top-live"];

describe("chapter 7's places", () => {
  it("keeps the town dark once it went dark", () => {
    const { pages } = comic("ch7.listen");
    expect(pages[0].id).toBe("out");
    // The depot's roof is the next stage's own court, its signs lit.
    expect(showing(pages, LIT)).toEqual(["one-is-mine: neon-roof"]);
  });

  it("shows the Ring's top only once they have climbed to it", () => {
    const ids = COMICS.map((c) => c.id).filter((id) => id.startsWith("ch7."));
    const before = ids.slice(0, ids.indexOf("ch7.ring"));
    expect(before).toContain("ch7.beat");
    expect(before.flatMap((id) => showing(comic(id).pages, TOP))).toEqual([]);
  });

  it("lights both sides of the street once both halves of town are lit", () => {
    const { pages } = comic("ch7.answer");
    const after = pages.slice(pages.findIndex((p) => p.id === "town-lit") + 1);
    expect(showing(after, ["coilworks-street-whole"])).toEqual([
      "a-pair: coilworks-street-clear",
    ]);
    expect(showing(after, ["coilworks-street"])).toEqual([]);
  });

  it("brings Auralynx up to the Ring before something answers", () => {
    const { pages } = comic("ch7.lastNote");
    const first = pages.find(({ panels }) =>
      panels.some(({ actors }) => actors.some((a) => a.who === "auralynx")),
    );
    expect(first?.id).toBe("listen-now");
    expect(
      first?.panels[0].actors.find((a) => a.who === "auralynx")?.walkIn,
    ).toBeDefined();
  });
});
