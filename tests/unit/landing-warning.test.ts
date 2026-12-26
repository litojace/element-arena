import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RULES,
  ULT_SLOT,
  blinkLanding,
  blocked,
  type CharacterId,
} from "@arena/shared";
import { drawWindup } from "../../apps/client/src/skill-effects";
import { landingOf } from "../../apps/client/src/ultimate-fx/solids";
import { fakeScene } from "./ultimate-scene";

/*
 * A warning stands where the move will land. The server stops these three
 * short of a wall (Arena.cast, `blinkLanding`); the rest go over it.
 */
const STOPPED: readonly CharacterId[] = ["astrabun", "lumoth", "mossloth"];
const OVER: readonly CharacterId[] = ["mystowl", "glacelle"];
const ultimate = (id: CharacterId) => CHARACTERS[id].skills[ULT_SLOT];

/** Somebody with a wall between them and where they aim, 300 to the right. */
const AIM = 300;
function behindWall() {
  for (let y = 100; y < RULES.height; y += 10)
    for (let x = 100; x < RULES.width - AIM; x += 10)
      if (!blocked(x, y) && !blocked(x + AIM, y)) {
        const lands = blinkLanding({ x, y }, 0, AIM);
        if (lands.x < x + AIM - 100) return { x, y, lands };
      }
  throw new Error("no wall to aim over on the default court");
}

describe("where a wind-up warns", () => {
  const { x, y, lands } = behindWall();
  it.each(STOPPED)("%s's ultimate is shown short of a wall", (id) => {
    const { ellipses, graphics } = fakeScene(),
      { color } = CHARACTERS[id];
    drawWindup(
      ...([graphics(), ultimate(id), x, y, 0, x + AIM, y] as const),
      ...([color, 0.9, 0] as const),
    );
    const near = (at: { x: number }) =>
      ellipses.filter(([cx, , w]) => Math.abs(cx - at.x) < 1 && w > 150).length;
    expect(near(lands)).toBeGreaterThan(0);
    expect(near({ x: x + AIM })).toBe(0);
  });
  it.each(OVER)("%s's ultimate still goes over it", (id) => {
    const at = landingOf(ultimate(id), x, y, 0, x + AIM, y);
    expect(at).toEqual({ x: x + AIM, y });
  });
});
