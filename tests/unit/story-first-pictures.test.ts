import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { storyAfter } from "../visual/story-told";

// What a player sees first in the story, downloaded ahead in that order
// (apps/client/src/story/world/map-ahead.ts). "Start chapter 1" leads
// straight to a comic: its first page must not wait behind the trail's big
// grounds, nor bring the rest of the chapter.
const read = vi.hoisted(() => new Set<string>());
vi.mock("../../apps/client/src/story/world/comics-read", () => ({
  comicsRead: () => read,
}));
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { sceneryOf } from "../../apps/client/src/story/comic/comic-backdrops";
import { pictureUrl } from "../../apps/client/src/story/comic/scenery/pictures";
import { firstPictures } from "../../apps/client/src/story/world/map-ahead";

const srcs = (...cleared: number[]) =>
  firstPictures(storyAfter(...cleared)).map(({ src }) => src);
const opening = COMICS.find(({ id }) => id === "ch1.opening")!;
const urls = (pages: typeof opening.pages) =>
  new Set(sceneryOf({ pages }).map(pictureUrl));

/** As much of a page as picture-loads.ts asks for: its pictures' addresses. */
const template = () => ({
  innerHTML: "",
  get content() {
    const tags = this.innerHTML.match(/<img[^>]*>/g) ?? [];
    return {
      querySelectorAll: () =>
        tags.map((tag) => ({
          getAttribute: (name: string) =>
            new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? null,
        })),
    };
  },
});

beforeEach(() => {
  read.clear();
  vi.stubGlobal("document", { createElement: template });
});
afterEach(() => vi.unstubAllGlobals());

it("the first comic's first page comes before the trail's grounds", () => {
  const all = srcs();
  const page = [...urls(opening.pages.slice(0, 1))];
  expect(page.length).toBeGreaterThan(0);
  const last = Math.max(...page.map((url) => all.indexOf(url)));
  expect(page.filter((url) => !all.includes(url))).toEqual([]);
  const trail = all.findIndex((url) => /\/trail-c1-/.test(url));
  expect(trail).toBeGreaterThan(-1);
  expect(last).toBeLessThan(trail);
});

it("only that page's: the others come while it is read", () => {
  const first = urls(opening.pages.slice(0, 1));
  const later = [...urls(opening.pages)].filter((url) => !first.has(url));
  expect(later.length).toBeGreaterThan(0);
  const all = srcs();
  expect(later.filter((url) => all.includes(url))).toEqual([]);
});

it("no comic's page where the trail leads to a stage", () => {
  const ground = pictureUrl("vale-far");
  expect(srcs()).toContain(ground);
  read.add(opening.id);
  expect(srcs()).not.toContain(ground);
});
