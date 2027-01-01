import { afterEach, describe, expect, it, vi } from "vitest";
import { createBackdrop } from "../../apps/client/src/plaza/fight/backdrop";
import * as pictures from "../../apps/client/src/plaza/fight/fight-pictures";
import type { Scene } from "../../apps/client/src/plaza/fight/scene";

afterEach(() => vi.restoreAllMocks());

/** The pictures laid at your feet, in their order. */
function laid(night: number) {
  const names: string[] = [];
  vi.spyOn(pictures, "fightPicture").mockImplementation(
    (name) => ({ name }) as unknown as HTMLImageElement,
  );
  const g = {
    globalAlpha: 1,
    save() {},
    restore() {},
    translate() {},
    scale() {},
    drawImage: (img: { name: string }) => names.push(img.name),
  } as unknown as CanvasRenderingContext2D;
  createBackdrop().near(g, { w: 1440, h: 900, night } as Scene);
  return names;
}

describe("what stands at your feet while you fight a fish", () => {
  // All the night pictures over all the day ones showed the jetty's shape
  // through the stone in front of it at dusk.
  it("goes from day to night piece by piece", () => {
    expect(laid(0.5)).toEqual([
      "jetty-day",
      "jetty-night",
      "stones-left-day",
      "stones-left-night",
      "stones-day",
      "stones-night",
    ]);
  });
  it("draws one picture of each when it is wholly day or night", () => {
    expect(laid(0)).toEqual(["jetty-day", "stones-left-day", "stones-day"]);
    expect(laid(1)).toEqual([
      "jetty-night",
      "stones-left-night",
      "stones-night",
    ]);
  });
});
