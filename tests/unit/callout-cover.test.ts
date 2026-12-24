import { describe, expect, it } from "vitest";
import {
  behindCallout,
  plateOpacity,
  type CalloutBox,
} from "../../apps/client/src/battle/callout-cover";

// A raider's plate behind the raid's callout fades, so no name runs through
// the words that say what to do now (LEAD, 22 Dec).
const LINE: CalloutBox = { left: 200, right: 460, top: 34, bottom: 46 };
const plate = (x: number, bottom: number) => ({ x, bottom, w: 80, h: 24 });

describe("a plate and the raid's callout", () => {
  it("is behind it only where the two boxes meet", () => {
    expect(behindCallout(LINE, plate(330, 50))).toBe(true);
    expect(behindCallout(LINE, plate(170, 50))).toBe(true); // its right end
    expect(behindCallout(LINE, plate(150, 50))).toBe(false); // left of it
    expect(behindCallout(LINE, plate(330, 80))).toBe(false); // under it
    expect(behindCallout(LINE, plate(330, 30))).toBe(false); // over it
  });

  it("is never behind a line that isn't there, nor is a plate of no size", () => {
    expect(behindCallout(null, plate(330, 50))).toBe(false);
    expect(behindCallout(LINE, { ...plate(330, 50), w: 0 })).toBe(false);
  });

  it("fades the plate, a fallen raider's too", () => {
    expect(plateOpacity(true, false)).toBe("1");
    expect(plateOpacity(false, false)).toBe("0.4");
    expect(plateOpacity(true, true)).toBe("0.25");
    expect(plateOpacity(false, true)).toBe("0.25");
    // Thinned by a story's words over the court, in hundredths.
    expect(plateOpacity(true, false, 1 / 3)).toBe("0.33");
    expect(plateOpacity(false, false, 0.5)).toBe("0.2");
  });
});
