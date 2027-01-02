// A champion keeps its size, and the bubble gives way (CLAUDE.md, "Comics").
// Owner, 31 Dec: "ưu tiên kích thước đúng cho tướng nha, bong bóng to thì có
// thể thu nhỏ size chữ tí xíu để nhỏ lại nhưng thay đổi size nhân vật như vậy
// là messed up".
import { describe, expect, it } from "vitest";
import { LAST_PAGE } from "../../apps/client/src/story/comic/chapters/finale-last-page";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { CHARACTERS } from "@arena/shared";

const panels = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({ where: `${comic.id} ${page.id}`, panel })),
  ),
);

/** Smaller than the row beside them, and meant: who, where and why. */
const MEANT: Record<string, string> = {
  "tidefin, ch2.wreck all-of-them": "down on the sand, past the dock",
  "shadopus, ch3.hint bring-a-light": "sits on the floor, at the tea table",
  "shadopus, ch3.teahouse spoilers": "sits on the floor, at the tea table",
};

/** Within this much of each other's feet, two stand in one row. */
const ONE_ROW = 2;
/** The smallest anybody is beside the middle height of its row. */
const LEAST = 0.75;

const isChampion = (who: string) => who === "you" || who in CHARACTERS;

describe("a champion's size in the comics", () => {
  it("is its row's, in every chapter", () => {
    const small = new Set<string>();
    let compared = 0;
    for (const { where, panel } of panels) {
      const standing = panel.actors.filter(
        (a) =>
          isChampion(a.who) &&
          (!a.noShadow || a.noShadow === "an Echo") &&
          !a.on &&
          a.spot.bottom >= 0,
      );
      for (const one of standing) {
        const row = standing
          .filter(
            (other) =>
              other !== one &&
              // The story's Terradon is a mountain: no measure for others.
              other.who !== "terradon" &&
              Math.abs(other.spot.bottom - one.spot.bottom) <= ONE_ROW,
          )
          .map((other) => other.spot.height)
          .sort((a, b) => a - b);
        if (!row.length) continue;
        compared++;
        if (one.spot.height < LEAST * row[row.length >> 1])
          small.add(`${one.who}, ${where}`);
      }
    }
    expect(compared).toBeGreaterThan(500);
    // (Both ways: a reason nobody needs any more goes, too.)
    expect([...small].sort()).toEqual(Object.keys(MEANT).sort());
  });

  // Owner, 31 Dec, on the hunt's first panel: "sao cindrake khúc này nhỏ xíu
  // vậy". It had been drawn small to leave its shout room above it. The hunt's
  // echoes stand in three rows, which give the size a row's depth asks for.
  it("draws nobody small for where they stand at night", () => {
    const asked = (bottom: number) => 31 - 0.8 * (bottom - 15);
    const standing = panels.flatMap(({ where, panel }) =>
      panel.backdrop !== "vale-night"
        ? []
        : panel.actors
            .filter((a) => !a.noShadow && !a.on && a.pose !== "sit")
            .map((a) => ({ where, who: a.who, ...a.spot })),
    );
    expect(standing.length).toBeGreaterThan(20);
    expect(standing.filter((a) => a.height < 0.88 * asked(a.bottom))).toEqual(
      [],
    );
  });

  // Owner, 1 Jan, on the last two pages: "đoạn này rùa và nai lớn quá". The
  // newcomer stood taller than you, and Fawnfare as tall.
  it("has the newcomer and Fawnfare small beside you on the last pages", () => {
    const [meets, ...close] = LAST_PAGE.map(({ panels: [panel] }) => panel);
    const tall = (panel: ComicPanel, who: string) =>
      panel.actors.find((a) => a.who === who)!.spot.height;
    const you = tall(meets, "you");
    expect(tall(meets, "newcomer") / you).toBeCloseTo(0.62);
    expect(tall(meets, "fawnfare") / you).toBeCloseTo(0.7);
    for (const panel of close) {
      expect(tall(panel, "newcomer")).toBeLessThan(tall(meets, "newcomer"));
      expect(tall(panel, "fawnfare")).toBe(tall(meets, "fawnfare"));
    }
  });
});
