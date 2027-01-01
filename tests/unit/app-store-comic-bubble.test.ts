import { describe, expect, it } from "vitest";
import {
  comicBubble,
  type ComicBubble,
} from "../../scripts/app-store/comic-bubble";
import type { Ctx } from "../../scripts/app-store/compose";
import { ACTS, actor, startShot } from "../../scripts/app-store/figures";

const ipad: Ctx = {
  shot: "",
  width: 2752,
  height: 2064,
  u: 20.64,
  ipad: true,
  index: 1,
  count: 10,
};
const bubble: ComicBubble = {
  line: "Bring it, friend.",
  rows: ["Bring it,", "friend."],
  x: 0.5,
  y: 0.4,
  a: 15,
  b: 7,
  tip: { x: 0.45, y: 0.6 },
  size: 2.4,
};

describe("a comic's bubble on a picture", () => {
  it("says the game's line, a row to a line", () => {
    startShot(ipad);
    expect(comicBubble(ipad, bubble)).toContain("Bring it,\nfriend.");
  });
  it("throws when its rows aren't the game's line", () => {
    startShot(ipad);
    expect(() =>
      comicBubble(ipad, { ...bubble, line: "Bring it, buddy." }),
    ).toThrow(
      /the bubble says "Bring it, friend\.", the game says "Bring it, buddy\."/,
    );
  });
});

describe("a floor of the shot's own", () => {
  const wombolder = { x: 0.3, y: 0.76, h: 36, pose: ACTS.cheer };
  it("takes a shadow the strip's floor has no room for", () => {
    startShot(ipad);
    expect(() => actor(ipad, "wombolder", wombolder)).toThrow(
      /above the floor's horizon at 0\.68/,
    );
    startShot(ipad);
    expect(() =>
      actor(ipad, "wombolder", { ...wombolder, floor: 0.6 }),
    ).not.toThrow();
  });
});
