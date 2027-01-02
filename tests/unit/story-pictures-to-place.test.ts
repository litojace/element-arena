import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  onlyUpTo,
  PicturesToPlace,
} from "../../apps/client/src/story/comic/pictures-to-place";

/** A canvas that knows what was drawn on it since it last had a size. */
class FakeCanvas {
  drawn: unknown[] = [];
  readonly style = {
    shape: "",
    setProperty: (_: string, shape: string) => (this.style.shape = shape),
    removeProperty: () => (this.style.shape = ""),
  };
  private size = { width: 0, height: 0 };
  get width() {
    return this.size.width;
  }
  set width(width: number) {
    this.size.width = width;
    this.drawn = [];
  }
  get height() {
    return this.size.height;
  }
  set height(height: number) {
    this.size.height = height;
    this.drawn = [];
  }
  getContext = () => ({
    drawImage: (of: unknown) => void this.drawn.push(of),
  });
}

/** Every still and prop was held twice, as it was painted and as its panel's
 *  copy: 174 MB of the heaviest comic's 650 (2 Jan 2027). */
describe("a comic's pictures on their way into its panels", () => {
  beforeEach(() => {
    vi.stubGlobal("document", { createElement: () => new FakeCanvas() });
  });
  afterEach(() => void vi.unstubAllGlobals());
  const sized = (width: number, height: number) =>
    Object.assign(new FakeCanvas(), { width, height });
  const picture = sized(4, 3);
  const wanted = (times: number) => {
    const toPlace = new PicturesToPlace();
    for (let i = 0; i < times; i++) toPlace.want("a");
    const take = (key: string, page = 0, finish?: () => void) =>
      toPlace.take(
        key,
        picture as unknown as HTMLCanvasElement,
        page,
        finish,
      ) as unknown as FakeCanvas;
    return { toPlace, take };
  };

  it("goes itself into the one panel that shows it", () => {
    expect(wanted(1).take("a")).toBe(picture);
    expect(picture.drawn).toEqual([]);
  });
  it("is copied for every panel but the last", () => {
    const { take } = wanted(3);
    const put = [1, 2, 3].map(() => take("a"));
    expect(put.map((p) => p === picture)).toEqual([false, false, true]);
    expect(put[0]).toMatchObject({ width: 4, height: 3, drawn: [picture] });
    expect(put[1].drawn).toEqual([picture]);
  });
  it("stays while a page to come still looks at it", () => {
    const { toPlace, take } = wanted(2);
    expect(take("a")).not.toBe(picture);
    toPlace.lookedAt("a");
    expect(take("a")).not.toBe(picture);
  });
  it("is never in two places, if one asks who never said it would", () => {
    const { take } = wanted(1);
    expect(take("a")).toBe(picture);
    expect(take("a")).not.toBe(picture);
    expect(take("unheard of")).not.toBe(picture);
  });
  it("never has one panel's light on it where copies are drawn from it", () => {
    const alone = vi.fn();
    expect(wanted(1).take("a", 0, alone)).toBe(picture);
    expect(alone).toHaveBeenCalledExactlyOnceWith(picture);
    const { take } = wanted(2);
    take("a");
    const last = vi.fn();
    const copy = take("a", 0, last);
    expect(copy).not.toBe(picture);
    expect(last).toHaveBeenCalledExactlyOnceWith(copy);
  });

  describe("on the pages of a comic being read", () => {
    /** A picture on pages 0 to 4, and one page more that only looks at it. */
    const book = (finish?: () => void) => {
      const { toPlace, take } = wanted(6);
      toPlace.reading(0);
      const on = [0, 1, 2, 3, 4].map((page) => take("a", page, finish));
      toPlace.emptyFar();
      const there = () => on.map((c) => (c.width ? c.drawn.length : 0));
      return { toPlace, on, there };
    };
    const atOnce = () => Promise.resolve();

    it("has pixels on the page read and the one after it", () => {
      const { there, on } = book();
      expect(there()).toEqual([1, 1, 0, 0, 0]);
      // (Its box keeps its shape, for what is measured by it.)
      expect(on[3].style.shape).toBe("4 / 3");
    });
    it("is there at once on the page turned to, and the rest waits for a quiet moment", async () => {
      const finish = vi.fn();
      const { toPlace, there, on } = book(finish);
      toPlace.reading(3);
      expect(there()).toEqual([1, 1, 0, 1, 0]);
      expect(on[3]).toMatchObject({ width: 4, height: 3 });
      expect(on[3].style.shape).toBe("");
      expect(finish).toHaveBeenLastCalledWith(on[3]);
      const steps: number[][] = [];
      await toPlace.settle(atOnce, async () => void steps.push(there()));
      // The page to come, then those far off go, then the page behind.
      expect(steps).toEqual([
        [1, 1, 0, 1, 0],
        [1, 1, 0, 1, 1],
        [0, 1, 0, 1, 1],
        [0, 0, 0, 1, 1],
      ]);
      expect(there()).toEqual([0, 0, 1, 1, 1]);
    });
    it("comes first on the page before, for who reads back", async () => {
      const { toPlace, there } = book();
      toPlace.reading(4);
      await toPlace.settle(atOnce, atOnce);
      toPlace.reading(2);
      const steps: number[][] = [];
      await toPlace.settle(atOnce, async () => void steps.push(there()));
      expect(steps[1]).toEqual([0, 1, 1, 1, 1]);
      expect(there()).toEqual([0, 1, 1, 1, 0]);
    });
    it("waits while somebody turns page after page", async () => {
      const { toPlace, there } = book();
      toPlace.reading(3);
      await toPlace.settle(async () => toPlace.reading(2), atOnce);
      // (The page to come was there before it was quiet; none has gone.)
      expect(there()).toEqual([1, 1, 1, 1, 1]);
    });
    it("stops where it is at the next turn, whose own goes on", async () => {
      const { toPlace, there } = book();
      toPlace.reading(3);
      await toPlace.settle(atOnce, async () => toPlace.reading(2));
      expect(there()).toEqual([1, 1, 1, 1, 0]);
      await toPlace.settle(atOnce, atOnce);
      expect(there()).toEqual([0, 1, 1, 1, 0]);
    });
    it("goes when the comic closes, and nothing comes after it", async () => {
      const { toPlace, there } = book();
      toPlace.reading(3);
      const settled = toPlace.settle(atOnce, atOnce);
      toPlace.close();
      await settled;
      expect(there()).toEqual([0, 0, 0, 0, 0]);
    });
    it("is lent to whoever looks at a panel far off, and goes again", () => {
      const { toPlace, there, on } = book();
      const panel = { contains: (node: unknown) => node === on[4] };
      const giveBack = toPlace.lend(panel as unknown as HTMLElement);
      expect(there()).toEqual([1, 1, 0, 0, 1]);
      toPlace.reading(1);
      expect(there()).toEqual([1, 1, 0, 0, 1]);
      giveBack();
      expect(there()).toEqual([1, 1, 0, 0, 0]);
    });
  });
});

describe("a film's pictures, once nobody comes back to them", () => {
  const pages = [["you", "sheep"], ["sea"], ["you", "pot"]];
  const upTo = (i: number) => [...onlyUpTo(i, pages)];
  it("go when no later page has them", () => {
    expect(upTo(0)).toEqual(["sheep"]);
    expect(upTo(1)).toEqual(["sheep", "sea"]);
    expect(upTo(2)).toEqual(["you", "sheep", "sea", "pot"]);
  });
  it("all stay before the first page is done with", () => {
    // (-2 once let go of all but the last page's, as the film began.)
    expect(upTo(-1)).toEqual([]);
    expect(upTo(-2)).toEqual([]);
  });
});
