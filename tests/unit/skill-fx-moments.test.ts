import { describe, expect, it, vi } from "vitest";
import { CHARACTERS } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { shotOn } from "../../apps/client/src/fx-kits";
import { skillFxKit } from "../../apps/client/src/skill-fx";
import { flare } from "../../apps/client/src/ultimate-fx/flames";
import { fakeScene } from "./ultimate-scene";

/** How the redrawn moves begin and end (skill-fx/). */

describe("a flame that goes out", () => {
  it("fades at its full height and never shrinks to a speck", () => {
    const over = Array.from({ length: 41 }, (_, i) => flare(i / 40, 0.15, 0.5));
    over.slice(1).forEach(({ tall }, i) => {
      expect(tall).toBeGreaterThanOrEqual(over[i].tall);
    });
    expect(over.filter(({ alpha }) => alpha < 1).map((f) => f.tall)).toEqual(
      over.filter(({ alpha }) => alpha < 1).map(() => 1),
    );
    expect(over.at(-1)!.alpha).toBe(0);
  });
});

describe("Daybreak", () => {
  it("has its petals out on the frame it hits", () => {
    const { scene, outlines } = fakeScene({ moments: [0] }),
      daybreak = CHARACTERS.sunbara.skills.find((a) => a.id === "daybreak")!;
    skillFxKit.cast.daybreak(scene, daybreak, 0, 0, 0, 0xffc23d, shotOn(scene));
    // Only the petals reach down the floor: the sun stands above its horizon.
    const lowest = Math.max(0, ...outlines.flat().map((p) => p.y));
    expect(lowest).toBeGreaterThan(daybreak.radius * 0.15);
  });
});

describe("Static Clamp", () => {
  it("throws its clips behind fighters level with whoever wore them", () => {
    const { scene } = fakeScene(),
      clamp = CHARACTERS.coilemur.skills.find((a) => a.id === "static-clamp")!,
      fx = fxFor(scene),
      stand = vi.spyOn(fx, "stand"),
      fighterDepth = (y: number) => 2 + y / 10000;
    fx.setOccluders([], fighterDepth);
    // Standing things sort in steps: every place within one must hold.
    for (let y = 200; y < 216; y++) {
      stand.mockClear();
      skillFxKit.impact["static-clamp"](
        scene,
        clamp,
        100,
        y,
        0xffd54a,
        shotOn(scene),
      );
      const depths = stand.mock.calls.map(([ground]) => fx.standDepth(ground));
      expect(depths.length).toBeGreaterThan(0);
      expect(Math.max(...depths)).toBeLessThan(fighterDepth(y));
    }
  });
});
