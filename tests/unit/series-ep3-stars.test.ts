import { describe, expect, it, vi } from "vitest";
import { onThePost } from "../../scripts/series/episodes/ep3/clips/hangs-by-the-coat";
import { darkEyes } from "../../scripts/series/episodes/ep3/film/stars";

vi.hoisted(() => {
  globalThis.Path2D ??= class {} as unknown as typeof Path2D;
});
vi.mock("phaser", () => ({ default: {} }));

describe("episode 3: the stars in Voltkit's eyes", () => {
  // (They went out in profile in shots 1, 18, 19 and 27: the council, 2 Jan.)
  it("shine as it hangs on the tail by its coat", () => {
    const hangs = onThePost(
      { x: 0, y: 0, up: 0 },
      {
        ...{ swing: { right: 0, up: 0, turn: 0 }, legs: [], goggles: 0 },
        box: { x: 0, up: 0 },
      },
    );
    expect(hangs.plain).toBeFalsy();
  });
  it("are told missing by shot, name and picture, unless they are meant to be", () => {
    const starless = [[], ["voltkit"], ["voltkit"], [], ["voltkit"]] as const,
      why = "a shock";
    expect(
      darkEyes(
        [
          { shot: "18", starless },
          { shot: "11", starless: [["voltkit"]] },
        ],
        [{ shot: "11", who: "voltkit", why }],
      ),
    ).toEqual([
      { shot: "18", who: "voltkit", from: 1, to: 2, why: undefined },
      { shot: "18", who: "voltkit", from: 4, to: 4, why: undefined },
      { shot: "11", who: "voltkit", from: 0, to: 0, why },
    ]);
  });
});
