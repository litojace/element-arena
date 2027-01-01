import { describe, expect, it } from "vitest";
import { eyeFlashesIn } from "../../scripts/series/continuity/eye-flashes";
import { atLeastShut } from "../../scripts/series/engine/held-lids";
import type { MoveStage } from "../../apps/client/src/animation/champion-moves";

/** Which frames flash, of eyes so shut and with such a look. */
const flashes = (...eyes: [shut: number, eyes?: string, side?: string][]) =>
  eyeFlashesIn({
    shot: "1",
    frames: eyes.map(([shut, eyes = "worried", side = "left"]) => ({
      staged: [{ who: "pyranda", shut, eyes, side }],
      view: { at: { x: 0, y: 0 }, looks: 0, half: 30 } as never,
    })),
  }).map(({ frame }) => frame);

describe("eyes that flash another drawing", () => {
  // (Shot 39: open for one picture as a blink began, and one as it ended.)
  it("are named where shut ones open for a picture or two", () => {
    expect(flashes([1], [1], [0.03], [0.7], [1], [0.1], [1])).toContain(2);
    expect(flashes([1], [1], [0.03], [0.7], [1], [0.1], [1])).toContain(5);
    // (Half shut is the same drawing, wider open.)
    expect(flashes([0.42], [0.42], [0.05], [0.5], [0.5])).toEqual([2]);
  });
  it("are named where a lid comes over a squeeze, or a look is gone", () => {
    expect(flashes([0, "hurt"], [0.9, "hurt"], [0, "hurt"])).toEqual([1]);
    expect(flashes([0], [0, "sad"], [0, "sad"], [0])).toEqual([1]);
  });
  it("may blink, change their look and be turned away", () => {
    expect(flashes([0], [0.6], [1], [0.6], [0])).toEqual([]);
    expect(flashes([0], [0.9], [0], [0])).toEqual([]);
    expect(flashes([0], [0.9], [0, "sad"], [0, "sad"])).toEqual([]);
    expect(flashes([0], [0, "worried", "up"], [0])).toEqual([]);
    expect(flashes([1], [0], [0], [0], [1])).toEqual([]);
  });
});
describe("lids that are down already", () => {
  const lidsOn = (least: number, ...asked: number[]) => {
    let shut = 0;
    const s = { shut: (k: number) => (shut = k) } as unknown as MoveStage,
      { stage, lids } = atLeastShut(s, least);
    for (const it of asked) stage.shut(it);
    return { shut, lids: lids() };
  };
  it("are told, so that a blink can leave them down", () => {
    expect(lidsOn(0, 1)).toEqual({ shut: 1, lids: 1 });
    expect(lidsOn(0, 1, 0.4)).toEqual({ shut: 0.4, lids: 0.4 });
  });
  it("don't go up under a blink", () => {
    expect(lidsOn(0.6, 0.2)).toEqual({ shut: 0.6, lids: 0.6 });
  });
});
