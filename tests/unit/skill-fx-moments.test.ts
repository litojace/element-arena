import { describe, expect, it } from "vitest";
import { CHARACTERS } from "@arena/shared";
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
