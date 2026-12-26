import { describe, expect, it } from "vitest";
import { CHARACTERS, ULT_SLOT, type Zone } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { THUNDERSTORM } from "../../apps/client/src/ultimate-fx/thunderstorm";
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

describe("Thunderstorm's cloud", () => {
  it("stays one cloud when its caster calls the next storm soon after", () => {
    const { scene, graphics, ellipses, runFrame } = fakeScene({ held: true }),
      fx = fxFor(scene),
      g = graphics();
    /** `ms` of frames with `zone` shown or none: what the last one drew. */
    const play = (ms: number, zone?: Zone) => {
      let drawn = 0;
      for (let t = 0; t < ms; t += FRAME) {
        fx.time += FRAME;
        ellipses.length = 0;
        if (zone) THUNDERSTORM.zone(g, zone, 0);
        runFrame(FRAME);
        drawn = ellipses.length;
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
    const { scene, graphics, ellipses, paints, runFrame } = fakeScene({
        held: true,
      }),
      fx = fxFor(scene),
      g = graphics(),
      rain = 0xb9d4ff;
    /** One frame with the storm or without: is the cloud there, does it rain? */
    const frame = (zone?: Zone) => {
      fx.time += FRAME;
      ellipses.length = paints.length = 0;
      if (zone) THUNDERSTORM.zone(g, zone, 0);
      runFrame(FRAME);
      return { cloud: ellipses.length > 0, rains: paints.includes(rain) };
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
