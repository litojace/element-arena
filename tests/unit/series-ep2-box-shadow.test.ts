import { describe, expect, it } from "vitest";
import { shadowOfBox } from "../../scripts/series/episodes/ep2/cast/box-shadow";
import {
  alongBench,
  fromFront,
} from "../../scripts/series/episodes/ep2/clips/lenses";
import {
  lands,
  type Lens,
} from "../../scripts/series/episodes/ep2/kitchen/lens";

const HOLDER = { x: 4.4, y: 1.7, up: 0 };
const VIEW = { focal: 5000, on: { x: 540, y: 1370 } };

describe("the shadow of a held box", () => {
  // (Toward the oven it lay before the holder's feet, who seemed to float.)
  it.each<[string, Lens]>([
    ["the cupboards", fromFront(HOLDER, VIEW)],
    ["the oven", alongBench(HOLDER, VIEW)],
  ])("lies beside its holder, on their line, toward %s", (_, lens) => {
    const { shadowAt } = shadowOfBox(HOLDER, { x: 40, up: 0 });
    if (typeof shadowAt !== "function") throw new Error("one place for all");
    const shadow = lands(lens, shadowAt(lens)),
      feet = lands(lens, HOLDER);
    expect(shadow.x - feet.x).toBeGreaterThan(100);
    expect(Math.abs(shadow.y - feet.y)).toBeLessThan(12);
  });
});
