import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CHARACTERS } from "@arena/shared";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { quipWidth } from "../../apps/client/src/lobby-quips";
import {
  COMICS,
  COMIC_LINE_MAX,
  comicLines,
} from "../../apps/client/src/story/comic/comics";
import { CHAPTER_1_OPENING as comic } from "../../apps/client/src/story/comic/chapters/chapter-1-opening";
import {
  canStepBack,
  pagesOnPath,
  pick,
  showsReplies,
  startReading,
  stepBack,
  stepOn,
  waitsForReply,
} from "../../apps/client/src/story/comic/comic-reader";
import { STORY_MODE_ON } from "../../apps/client/src/story/story-flag";

// The story comic (story/comic/): reading it, its data in six languages,
// and the flag that keeps it out of players' reach.

describe("reading a comic", () => {
  it("shows a page's panels one at a time, then the next page", () => {
    let s = startReading();
    expect(s).toMatchObject({ page: 0, shown: 1, done: false });
    expect(canStepBack(s)).toBe(false);
    s = stepOn(comic, s); // the road has one panel: on to the next page
    expect(s).toMatchObject({ page: 1, shown: 1 });
    s = stepOn(comic, s);
    s = stepOn(comic, s);
    expect(s).toMatchObject({ page: 1, shown: 3 });
    expect(waitsForReply(comic, s)).toBe(true);
    // A reply waits: stepping on does nothing until one is picked.
    expect(stepOn(comic, s)).toBe(s);
  });
  it("steps back across panels and pages", () => {
    let s = stepOn(comic, stepOn(comic, startReading()));
    expect(s).toMatchObject({ page: 1, shown: 2 });
    s = stepBack(comic, s);
    expect(s).toMatchObject({ page: 1, shown: 1 });
    s = stepBack(comic, s);
    expect(s).toMatchObject({ page: 0, shown: 1 });
    expect(stepBack(comic, s)).toBe(s);
  });
  it("a reply's own page is read only after that reply", () => {
    const asking = stepOn(comic, stepOn(comic, stepOn(comic, startReading())));
    expect(pagesOnPath(comic, asking).map((p) => p.id)).toEqual([
      "road",
      "wake",
    ]);
    const rock = pick(comic, asking, "rockOkay");
    expect(rock).toMatchObject({ page: 2, shown: 1, done: false });
    expect(pagesOnPath(comic, rock).map((p) => p.id)).toEqual([
      "road",
      "wake",
      "rock",
    ]);
    expect(stepOn(comic, rock).done).toBe(true);
    const bring = pick(comic, asking, "bringIt");
    expect(bring.done).toBe(true);
    expect(bring.picked).toEqual({ wake: "bringIt" });
  });
  it("going back to the replies keeps the pick, and it can change", () => {
    const asking = stepOn(comic, stepOn(comic, stepOn(comic, startReading())));
    const back = stepBack(comic, pick(comic, asking, "rockOkay"));
    expect(back).toMatchObject({ page: 1, shown: 3 });
    expect(showsReplies(comic, back)).toBe(true);
    expect(waitsForReply(comic, back)).toBe(false);
    expect(stepOn(comic, back)).toMatchObject({ page: 2 });
    expect(pick(comic, back, "bringIt")).toMatchObject({
      done: true,
      picked: { wake: "bringIt" },
    });
  });
  it("refuses a reply that is not on show, saying which", () => {
    expect(() => pick(comic, startReading(), "bringIt")).toThrow(
      /reply "bringIt" is not on page "road"/,
    );
  });
});

describe("the comics' data", () => {
  it("every line is in all six languages and fits three lines of a panel", () => {
    for (const c of COMICS) {
      const keys = [c.kicker, c.title, ...comicLines(c)];
      for (const { id: lang } of LOCALES)
        for (const key of keys) {
          const line = MESSAGES[lang][key];
          expect(line?.trim(), `${c.id} ${lang} ${key}`).toBeTruthy();
          expect(
            quipWidth(line, ["zh-Hans", "ja", "ko"].includes(lang)),
            `${c.id} ${lang} ${key}: "${line}"`,
          ).toBeLessThanOrEqual(COMIC_LINE_MAX);
        }
    }
  });
  it("is whole: speakers, pages, replies and sizes", () => {
    for (const c of COMICS) {
      expect(new Set(c.pages.map((p) => p.id)).size, c.id).toBe(c.pages.length);
      const replies = c.pages.flatMap((p) =>
        (p.replies ?? []).map((r) => r.id),
      );
      expect(new Set(replies).size, c.id).toBe(replies.length);
      expect(
        c.pages[0].after,
        `${c.id}: the first page is always read`,
      ).toBeUndefined();
      for (const page of c.pages) {
        expect(page.panels.length, `${c.id} ${page.id}`).toBeGreaterThan(0);
        if (page.after)
          expect(replies, `${c.id} ${page.id}`).toContain(page.after);
        for (const panel of page.panels) {
          expect(panel.width, `${c.id} ${page.id}`).toBeGreaterThan(0);
          for (const a of panel.actors)
            if (a.who !== "you")
              expect(
                CHARACTERS[a.who],
                `${c.id} ${page.id} ${a.who}`,
              ).toBeTruthy();
          for (const b of panel.bubbles ?? []) {
            expect(CHARACTERS[b.who], `${c.id} ${b.line}`).toBeTruthy();
            expect(b.left + b.right, `${c.id} ${b.line}`).toBeLessThan(100);
          }
        }
      }
    }
  });
  it("chapter 1 opens on the road, with Wombolder's two Lobby lines word for word", () => {
    expect(comic.pages.map((p) => p.id)).toEqual(["road", "wake", "rock"]);
    expect(comicLines(comic)).toContain("quips.terradon.fiveMore");
    expect(comicLines(comic)).toContain("quips.wombolder.tunnel");
  });
});

describe("the story flag", () => {
  it("is off: no player can open a story screen", () => {
    expect(STORY_MODE_ON).toBe(false);
  });
  it("only development builds open the comic, from main.ts alone", () => {
    const src = join(__dirname, "../../apps/client/src");
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.ts$/.test(name)) files.push(path);
      }
    };
    walk(src);
    const opening = files.filter((f) => {
      if (f.includes(`${join("src", "story")}`)) return false;
      return /story\/(story-dev|comic\/comic-screen)/.test(
        readFileSync(f, "utf8"),
      );
    });
    expect(opening.map((f) => f.slice(src.length + 1))).toEqual(["main.ts"]);
    const main = readFileSync(join(src, "main.ts"), "utf8");
    expect(main).toMatch(
      /if \(import\.meta\.env\.DEV\)\s*void import\("\.\/story\/story-dev"\)/,
    );
  });
});
