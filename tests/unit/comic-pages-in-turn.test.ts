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
  const troubles: string[] = [];
  const pages = new PagesInTurn(count, make, pace, (page, error) =>
    troubles.push(`${page}: ${(error as Error).message}`),
  );
  return {
    pages,
    pace,
    begun,
    troubles,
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

  it("go on past one that fails, whoever waits is let go, and it is told", async () => {
    const { pages, begun, troubles, end } = pagesOf(4);
    void pages.start();
    await end();
    const there: number[] = [];
    for (const page of [1, 3])
      void pages.until(page).then(() => there.push(page));
    // Its making fails…
    await end(new Error("no picture"));
    expect([pages.ready(1), there]).toEqual([true, [1]]);
    // …or whoever puts it on the page does.
    pages.onReady((page) => {
      if (page === 2) throw new Error("no canvas");
    });
    await end();
    await end();
    expect([begun, there, pages.whole]).toEqual([[0, 1, 2, 3], [1, 3], true]);
    expect(troubles).toEqual(["1: no picture", "2: no canvas"]);
  });

  it("are made behind the reader again once they no longer wait", async () => {
    const { pages, pace, end } = pagesOf(4);
    void pages.start();
    await end();
    const [back, other] = [new AbortController(), new AbortController()];
    const left = expect(pages.until(2, back.signal)).rejects.toThrow();
    const stayed = pages.until(3, other.signal);
    back.abort();
    await left;
    // (Somebody else still waits.)
    expect(pace.waitedFor).toBe(true);
    const gone = expect(stayed).rejects.toThrow();
    other.abort();
    await gone;
    expect(pace.waitedFor).toBe(false);
    // Called off after it came: nothing to ease.
    const late = new AbortController();
    const came = pages.until(1, late.signal);
    void pages.until(2);
    await end();
    await came;
    late.abort();
    expect(pace.waitedFor).toBe(true);
  });

  it("fail to open when the first is dropped", async () => {
    const { pages, end } = pagesOf(2);
    const opening = expect(pages.start()).rejects.toBeInstanceOf(ComicDropped);
    await end(new ComicDropped());
    await opening;
  });
});
