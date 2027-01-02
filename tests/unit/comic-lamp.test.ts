/** A dark place's one light in a comic: where it stands, and how brightly it burns. */
import { describe, expect, it } from "vitest";
import { ROOTS_BACKDROPS } from "../../apps/client/src/story/comic/backdrops/roots";
import { lampVars } from "../../apps/client/src/story/comic/panel-lamp";
import { HALL } from "../../apps/client/src/story/comic/scenery/roots-frame";
import { FRAME } from "../../apps/client/src/story/comic/scenery/vale-frame";

const hall = ROOTS_BACKDROPS["root-cavern"];

describe("the hall's light", () => {
  it("is drawn where the hall is painted lit from", () => {
    expect(hall.lamp!.x / 100).toBeCloseTo(HALL.light.x / FRAME.w);
    // (Drawn a little off the floor, painted on it.)
    expect(1 - hall.lamp!.bottom / 100).toBeCloseTo(HALL.light.y / FRAME.h, 1);
  });
});

describe("how brightly a lamp burns", () => {
  it("is full where a panel doesn't say", () => {
    expect(lampVars()).toMatchObject({ "--lamp-from": "1", "--lamp-to": "1" });
  });
  it("stays as it is unless the panel says what it comes to, and when", () => {
    expect(lampVars({ from: 0.4 })).toMatchObject({
      "--lamp-from": "0.4",
      "--lamp-to": "0.4",
    });
    expect(lampVars({ from: 0, to: 1, at: 800, ms: 500 })).toEqual({
      "--lamp-from": "0",
      "--lamp-to": "1",
      "--lamp-at": "800ms",
      "--lamp-ms": "500ms",
    });
  });
});
