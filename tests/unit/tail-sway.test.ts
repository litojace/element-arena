import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { tailBeat, tailSway } from "../../apps/client/src/animation/tail-sway";

const IDS = Object.keys(CHARACTERS) as CharacterId[];

describe("a tail's own beat", () => {
  it("differs between any two champions in one place", () => {
    const starts = IDS.map(
      (id) => (tailBeat(id, 200) / (2 * Math.PI)) % 1,
    ).sort((a, b) => a - b);
    starts.forEach((start, i) => {
      if (i) expect(start - starts[i - 1]!).toBeGreaterThan(0.03);
    });
  });

  it("differs between two of one champion side by side", () => {
    for (const apart of [40, 64, 90, 120, 160]) {
      let most = 0;
      for (let now = 0; now < 2200; now += 50)
        most = Math.max(
          most,
          Math.abs(
            tailSway(now, tailBeat("pyranda", 100)) -
              tailSway(now, tailBeat("pyranda", 100 + apart)),
          ),
        );
      expect(most).toBeGreaterThan(0.1);
    }
  });

  it("is the same again for the same one in the same place", () => {
    expect(tailBeat("coilemur", 200)).toBe(tailBeat("coilemur", 200));
  });
});
