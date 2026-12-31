import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, ULT_SLOT, type Zone } from "@arena/shared";
import type { PicturePlace } from "../../apps/client/src/battle/fx-pictures";
import { fxFor } from "../../apps/client/src/fx-engine";
import { THUNDERSTORM } from "../../apps/client/src/ultimate-fx/thunderstorm";
import {
  ROOT,
  thundercloud,
} from "../../apps/client/src/ultimate-fx/thundercloud";
import { fakeScene } from "./ultimate-scene";

const FRAME = 16,
  ability = CHARACTERS.voltkit.skills[ULT_SLOT];
/** The storm itself: a zone without an area, which only keeps its cloud. */
const stormZone = (id: number): Zone => ({
  id,
  owner: "me",
  x: 500,
  y: 400,
  radius: 0,
  born: 0,
  until: 9,
  nextTick: 0,
  ability,
  color: 0xffd02e,
});

/** How many pictures of the cloud itself a frame shows. */
const seen = (calls: [PicturePlace][]) =>
  calls.filter(([p]) => /^(heap|belly)$/.test(p.frame) && p.alpha! > 0.01)
    .length;

describe("Thunderstorm's cloud", () => {
  it("is lit from inside on the side its bolt leaves, its body as it was", () => {
    const fx = fxFor(fakeScene({ held: true }).scene),
      put = vi.spyOn(fx, "picture"),
      /** Each picture's strength, by its name. */
      drawn = (charge: number, root: number) => {
        put.mockClear();
        thundercloud(fx, 0, 0, 1, {
          ...{ wide: 100, heap: 1, charge, root, apart: 0, alpha: 1, time: 0 },
        });
        return Object.fromEntries(
          put.mock.calls.map(([p]) => [p.frame, p.alpha]),
        );
      };
    const body = { heap: 1, belly: 1 },
      dark = { "heap-left": 0, "belly-left": 0 };
    expect(drawn(1, ROOT)).toMatchObject({
      ...body,
      ...dark,
      ...{ "heap-right": 1, "belly-right": 1 },
    });
    expect(drawn(1, -ROOT)).toMatchObject({
      ...body,
      ...{ "heap-left": 1, "belly-left": 1, "heap-right": 0 },
    });
    expect(drawn(0, 0)).toMatchObject({ ...body, ...dark, "heap-right": 0 });
    // The light lies over the whole body, in the layer the cloud hangs in.
    const { calls } = put.mock;
    expect(calls.slice(0, 2).map(([p]) => p.frame)).toEqual(["heap", "belly"]);
    for (const [p] of calls) expect(p.depth).toBeCloseTo(1, 6);
  });

  it("stays one cloud when its caster calls the next storm soon after", () => {
    const { scene, graphics, runFrame } = fakeScene({ held: true }),
      fx = fxFor(scene),
      put = vi.spyOn(fx, "picture"),
      g = graphics();
    /** `ms` of frames with `zone` shown or none: what the last one drew. */
    const play = (ms: number, zone?: Zone) => {
      let drawn = 0;
      for (let t = 0; t < ms; t += FRAME) {
        fx.time += FRAME;
        put.mockClear();
        if (zone) THUNDERSTORM.zone(g, zone, 0);
        runFrame(FRAME);
        drawn = seen(put.mock.calls);
      }
      return drawn;
    };
    const one = play(600, stormZone(1));
    expect(one).toBeGreaterThan(0);
    // The first storm is over and thinned out, the next one called at once.
    expect(play(800)).toBe(0);
    expect(play(600, stormZone(2))).toBe(one);
  });

  it("stops raining before it has thinned out", () => {
    const { scene, graphics, paints, runFrame } = fakeScene({ held: true }),
      fx = fxFor(scene),
      put = vi.spyOn(fx, "picture"),
      g = graphics(),
      rain = 0xb9d4ff;
    /** One frame with the storm or without: is the cloud there, does it rain? */
    const frame = (zone?: Zone) => {
      fx.time += FRAME;
      put.mockClear();
      paints.length = 0;
      if (zone) THUNDERSTORM.zone(g, zone, 0);
      runFrame(FRAME);
      return { cloud: seen(put.mock.calls) > 0, rains: paints.includes(rain) };
    };
    for (let i = 0; i < 40; i++) frame(stormZone(1));
    expect(frame(stormZone(1))).toEqual({ cloud: true, rains: true });
    const going = Array.from({ length: 60 }, () => frame()),
      lastRain = going.findLastIndex((f) => f.rains),
      lastCloud = going.findLastIndex((f) => f.cloud);
    expect(lastCloud).toBeLessThan(59);
    // At least a tenth of a second of cloud with no rain under it.
    expect(lastCloud - lastRain).toBeGreaterThan(100 / FRAME);
  });
});
