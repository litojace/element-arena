import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PicturesToPlace } from "../../apps/client/src/story/comic/pictures-to-place";

/** Every still and prop was held twice, as it was painted and as its panel's
 *  copy: 174 MB of the heaviest comic's 650 (2 Jan 2027). */
describe("a comic's pictures on their way into its panels", () => {
  const copies: unknown[] = [];
  beforeEach(() => {
    copies.length = 0;
    vi.stubGlobal("document", {
      createElement: () => ({
        getContext: () => ({ drawImage: (of: unknown) => copies.push(of) }),
      }),
    });
  });
  afterEach(() => void vi.unstubAllGlobals());
  const picture = { width: 4, height: 3 } as HTMLCanvasElement;
  const wanted = (times: number) => {
    const toPlace = new PicturesToPlace();
    for (let i = 0; i < times; i++) toPlace.want("a");
    return toPlace;
  };

  it("goes itself into the one panel that shows it", () => {
    expect(wanted(1).take("a", picture)).toBe(picture);
    expect(copies).toEqual([]);
  });
  it("is copied for every panel but the last: that one may draw on it", () => {
    const toPlace = wanted(3);
    const put = [1, 2, 3].map(() => toPlace.take("a", picture));
    expect(put.map((p) => p === picture)).toEqual([false, false, true]);
    expect(copies).toEqual([picture, picture]);
    expect(put[0]).toMatchObject({ width: 4, height: 3 });
  });
  it("stays while a page to come still looks at it", () => {
    const toPlace = wanted(2);
    expect(toPlace.take("a", picture)).not.toBe(picture);
    toPlace.lookedAt("a");
    expect(toPlace.take("a", picture)).not.toBe(picture);
  });
  it("is never in two places, if one asks who never said it would", () => {
    const toPlace = wanted(1);
    expect(toPlace.take("a", picture)).toBe(picture);
    expect(toPlace.take("a", picture)).not.toBe(picture);
    expect(toPlace.take("unheard of", picture)).not.toBe(picture);
  });
});
