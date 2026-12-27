import { describe, expect, it } from "vitest";
import { CHARACTERS, ULT_SLOT, type Zone } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { drawZone, playImpact } from "../../apps/client/src/skill-effects";
import { fakeScene } from "./ultimate-scene";

const ability = CHARACTERS.lumoth.skills[ULT_SLOT],
  zone = {
    ...{ id: 5, owner: "me", x: 500, y: 400, radius: ability.radius },
    ...{ born: 0, nextTick: 0, until: ability.duration },
    ...{ ability, color: CHARACTERS.lumoth.color },
  } as unknown as Zone;
/** The lantern's paper: the big rounds up in the air. */
const paper = (made: ReturnType<typeof fakeScene>) =>
  made.ellipses.filter(
    ([, y, w, h]) => y < 330 && w > 40 && w < 90 && h > 40 && h < 110,
  ).length;

describe("Radiant Flare's lantern", () => {
  /** Drawn as it hangs, then by the burst: its first frame and `moment` of it. */
  const drawn = (moment: number) => {
    const made = fakeScene({ moments: [moment] });
    for (let i = 0; i < 20; i++) {
      made.ellipses.length = 0;
      drawZone(made.graphics(), zone, 0.95, 5000, false);
      fxFor(made.scene).time += 16;
    }
    const hung = paper(made);
    made.ellipses.length = 0;
    playImpact(made.scene, ability, 500, 400, CHARACTERS.lumoth.color, false);
    return { hung, burst: paper(made) };
  };

  it("is still there as it bursts, and goes with a fade", () => {
    const { hung, burst } = drawn(0.1);
    expect(hung).toBeGreaterThan(0);
    // It swells: a small part of it can count as paper too.
    expect(burst).toBeGreaterThanOrEqual(2 * hung);
    // By the middle of the burst only its first frame had one.
    expect(drawn(0.5).burst).toBe(hung);
  });
});
