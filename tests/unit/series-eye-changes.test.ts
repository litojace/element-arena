import { describe, expect, it } from "vitest";
import { eyeFlashes, liftedLids } from "../../scripts/series/eye-changes";
import { atLeastShut } from "../../scripts/series/engine/held-lids";
import type { MoveStage } from "../../apps/client/src/animation/champion-moves";

const SHUT = "happy, lid down",
  eyes = (...drawn: (string | undefined)[]) =>
    eyeFlashes(drawn.map((pyranda) => ({ pyranda }))).map(
      ({ frame, lasts }) => [frame, lasts],
    );

describe("eyes that flash another drawing", () => {
  // (Shot 39: a squint for one picture as a blink began, one as it ended.)
  it("are named where shut eyes are something else for a picture or two", () => {
    expect(eyes(SHUT, SHUT, "hurt", SHUT, SHUT, SHUT, "hurt", SHUT)).toEqual([
      [2, 1],
      [6, 1],
    ]);
    expect(eyes("happy", "normal", "normal", "happy")).toEqual([[1, 2]]);
  });
  it("may blink, change their look and be turned away", () => {
    expect(eyes("normal", SHUT, SHUT, "normal")).toEqual([]);
    expect(eyes("normal", SHUT, "worried", "worried")).toEqual([]);
    expect(eyes("normal", undefined, "normal")).toEqual([]);
    expect(eyes(SHUT, "normal", "normal", "normal", SHUT)).toEqual([]);
  });
});
describe("shut lids that lift", () => {
  it("are named when they are down again a picture or two later", () => {
    expect(liftedLids([-0.5, -0.5, 0.3, -0.5])).toEqual([2]);
    expect(liftedLids([-0.5, 0.2, 0.2, -0.5])).toEqual([1]);
  });
  it("may open, breathe and blink", () => {
    expect(liftedLids([-0.5, 0.3, 0.5, 0.5, -0.5])).toEqual([]);
    expect(liftedLids([-0.5, -0.49, -0.5])).toEqual([]);
    expect(liftedLids([0.5, 0.3, -0.5, -0.5, 0.3, 0.5])).toEqual([]);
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
