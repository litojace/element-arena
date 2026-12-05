import { describe, expect, it } from "vitest";
import { clock, handAngles } from "../../apps/client/src/lobby-dens/kit";

// A den's wall clock keeps the player's own time (owner, 4 Dec): the hands
// turn from 12 o'clock by the device's hours, minutes and seconds.
describe("den clocks", () => {
  it("turns each hand by the local time", () => {
    expect(handAngles(new Date(2026, 11, 4, 15, 30, 15))).toEqual({
      h: (3 + 30.25 / 60) * 30,
      m: 30.25 * 6,
      s: 90,
    });
    expect(handAngles(new Date(2026, 11, 4, 0, 0, 0))).toEqual({
      h: 0,
      m: 0,
      s: 0,
    });
  });
  it("draws the hands at the time it is drawn, ready to be turned", () => {
    const art = clock(800, 200, 40, new Date(2026, 11, 4, 9, 0, 0));
    expect(art).toContain(
      'data-hand="h" data-c="800 200" transform="rotate(270 800 200)"',
    );
    expect(art).toContain(
      'data-hand="m" data-c="800 200" transform="rotate(0 800 200)"',
    );
    expect(art).toMatch(/class="den-hand den-sec" data-hand="s"/);
  });
});
