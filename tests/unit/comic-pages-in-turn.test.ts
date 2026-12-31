// A comic's pages are made one after the other, in the order they are read
// (story/comic/pages-in-turn.ts).
import { describe, expect, it } from "vitest";
import { PagesInTurn } from "../../apps/client/src/story/comic/pages-in-turn";
import { ComicDropped, Pace } from "../../apps/client/src/story/comic/pace";

const turns = () => new Promise((go) => setTimeout(go, 5));

/** Pages whose making the test ends, one by one. */
function pagesOf(count: number) {
  const pace = Pace.quiet();
  const begun: number[] = [];
  let end!: (error?: Error) => void;
  const make = (page: number) => {
    begun.push(page);
    return new Promise<void>((done, fail) => {
      end = (error) => (error ? fail(error) : done());
    });
  };
  const pages = new PagesInTurn(count, make, pace);
  return {
    pages,
    pace,
    begun,
    end: async (error?: Error) => {
      end(error);
      await turns();
    },
  };
}

describe("a comic's pages", () => {
  it("open on the first, and the others follow one at a time", async () => {
    const { pages, begun, end } = pagesOf(3);
    let open = false;
    void pages.start().then(() => (open = true));
    await turns();
    expect([open, begun, pages.ready(0)]).toEqual([false, [0], false]);
    await end();
    expect([open, begun, pages.ready(0)]).toEqual([true, [0, 1], true]);
    expect(pages.ready(1)).toBe(false);
    await end();
    await end();
    expect(begun).toEqual([0, 1, 2]);
    expect(pages.ready(2)).toBe(true);
  });

  it("hurry for a reader who waits, and only until their page is there", async () => {
    const { pages, pace, end } = pagesOf(4);
    void pages.start();
    await end();
    expect(pace.waitedFor).toBe(false);
    let there = false;
    void pages.until(2).then(() => (there = true));
    expect(pace.waitedFor).toBe(true);
    await end();
    // (The page before theirs is theirs to wait for too.)
    expect([there, pace.waitedFor]).toEqual([false, true]);
    await end();
    expect([there, pace.waitedFor]).toEqual([true, false]);
    // One that is there already hurries nothing.
    await pages.until(1);
    expect(pace.waitedFor).toBe(false);
  });

  it("are told of before the reader who waits goes on to them", async () => {
    const { pages, end } = pagesOf(2);
    void pages.start();
    await end();
    const said: string[] = [];
    pages.onReady((page) => said.push(`built ${page}`));
    void pages.until(1).then(() => said.push("turned to 1"));
    await end();
    expect(said).toEqual(["built 1", "turned to 1"]);
  });

  it("stop when the comic is dropped, and so does whoever waits", async () => {
    const { pages, begun, end } = pagesOf(3);
    void pages.start();
    await end();
    const waiting = pages.until(2);
    const gone = expect(waiting).rejects.toBeInstanceOf(ComicDropped);
    await end(new ComicDropped());
    await gone;
    expect(begun).toEqual([0, 1]);
  });

  it("fail to open when the first is dropped", async () => {
    const { pages, end } = pagesOf(2);
    const opening = expect(pages.start()).rejects.toBeInstanceOf(ComicDropped);
    await end(new ComicDropped());
    await opening;
  });
});
