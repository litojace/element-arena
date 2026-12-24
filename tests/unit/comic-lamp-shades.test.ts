/** A dark place's one light in a comic: where it stands, and which way shadows fall from it. */
import { describe, expect, it } from "vitest";
import { ROOTS_BACKDROPS } from "../../apps/client/src/story/comic/backdrops/roots";
import { lampVars } from "../../apps/client/src/story/comic/panel-lamp";
import {
  footAt,
  lampAt,
  thrown,
} from "../../apps/client/src/story/comic/panel-shades";
import { HALL } from "../../apps/client/src/story/comic/scenery/roots-frame";
import { FRAME } from "../../apps/client/src/story/comic/scenery/vale-frame";

const hall = ROOTS_BACKDROPS["root-cavern"];

describe("the hall's light", () => {
  it("is drawn where the hall is painted lit from", () => {
    expect(hall.lamp!.x / 100).toBeCloseTo(HALL.light.x / FRAME.w);
    // (Drawn a little off the floor, painted on it.)
    expect(1 - hall.lamp!.bottom / 100).toBeCloseTo(HALL.light.y / FRAME.h, 1);
  });

  it("stands on its place in the picture whatever part of it a shot shows", () => {
    const panel = { width: 800, height: 260 };
    expect(lampAt(hall, panel).x).toBe(400);
    // The east shot shows the picture 78% along: the light is left of its middle.
    const east = lampAt(ROOTS_BACKDROPS["root-east"], panel);
    const left = 0.78 * 800 - 0.78 * 260 * 4;
    expect(east.x).toBeCloseTo(left + 0.5 * 260 * 4);
    expect(east.x).toBeLessThan(400);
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

describe("who stands in the hall's picture", () => {
  const hallEast = ROOTS_BACKDROPS["root-east"];
  const spot = { x: 58, bottom: 28, height: 25 };
  it("is on the same side of the light in a shot as in the picture", () => {
    const panel = { width: 800, height: 260 };
    const at = { spot, feet: 0, place: hallEast };
    // 8% of the picture to the right of its light, whatever the shot shows.
    const { x } = footAt({ ...at, inPicture: true }, panel);
    expect(x - lampAt(hallEast, panel).x).toBeCloseTo(0.08 * 260 * 4);
    // Before the picture a spot is in percent of the panel.
    expect(footAt(at, panel).x).toBeCloseTo(0.58 * 800);
  });
});

describe("a shadow", () => {
  const light = { x: 400, y: 184 };
  const from = (x: number, y = 220) => thrown(light, { x, y }, 100, 40);
  it("falls away from the light, on either side of it", () => {
    const right = from(560),
      left = from(240);
    expect(Math.cos(right.turn)).toBeGreaterThan(0.8);
    expect(Math.cos(left.turn)).toBeLessThan(-0.8);
    // Nearer to us than the light: towards us, a little.
    expect(Math.sin(right.turn)).toBeGreaterThan(0);
    expect(left.long).toBeCloseTo(right.long);
  });
  it("is longer the further they stand, and never without end", () => {
    expect(from(460).long).toBeLessThan(from(620).long);
    expect(from(5000).long).toBeLessThanOrEqual(120);
  });
  it("comes straight at us, short and as wide as they are, in front of it", () => {
    const { turn, thick, long } = from(400);
    expect(turn).toBeCloseTo(Math.PI / 2);
    expect(thick).toBeCloseTo(40);
    expect(long).toBeLessThan(from(620).long);
  });
});
