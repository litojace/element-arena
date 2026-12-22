import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { RIG_BOUNDS } from "../../apps/client/src/animation/rig-bounds.data";
import { glassesOnChampion } from "../../apps/client/src/story/comic/cast/champion-glasses";
import { placeGlasses } from "../../apps/client/src/story/comic/cast/sunglasses";
import {
  motionEnds,
  wornAt,
} from "../../apps/client/src/story/comic/comic-timing";
import { PICTURE_NAMES } from "../../apps/client/src/story/comic/scenery/pictures";
import {
  glassesPicture,
  glassesViews,
  wornPairs,
} from "../../apps/client/src/story/comic/scenery/worn-glasses-places";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

// Sunglasses on the Promenade's faces (cast/sunglasses.ts): they go where
// each look's own eyes were measured, whoever you play and whatever you wear.
const looks = Object.keys(RIG_BOUNDS.looks).map((key) => {
  const [id, skin, stage] = key.split("~");
  return {
    key,
    id: id as CharacterId,
    skin: skin ? { skin, stage: Number(stage ?? 1) } : null,
  };
});

describe("sunglasses in a comic", () => {
  it("finds the eyes of every champion in every look, and its head's edges from behind", () => {
    expect(new Set(looks.map((l) => l.id)).size).toBe(
      Object.keys(CHARACTERS).length,
    );
    const lost: string[] = [];
    for (const { key, id, skin } of looks) {
      const on = (facing: "down" | "left" | "right" | "up") =>
        glassesOnChampion(id, facing, skin as never);
      const front = on("down"),
        left = on("left"),
        right = on("right"),
        back = on("up");
      // In rig units: the pair's middle on the face's, one eye to its side.
      if (!front || Math.abs(front.at[0].x) > 3) lost.push(`${key} front`);
      if (!left || left.at[0].x > -5) lost.push(`${key} left`);
      if (!right || right.at[0].x < 5) lost.push(`${key} right`);
      if (front && (front.width < 30 || front.width > 56))
        lost.push(`${key} width ${front.width}`);
      // Behind: an arm's end either side, as wide apart as the eyes or more.
      const [a, b] = back?.at ?? [];
      if (!a || !b || a.x > -15 || b.x < 15) lost.push(`${key} back`);
      // Each lies along the head's edge, its end never turned away from it.
      if (a && b && (a.turn > 0 || b.turn < 0 || b.turn > 1))
        lost.push(`${key} back turned ${a.turn}, ${b.turn}`);
      if (a && b && front && b.x - a.x < front.width * 0.9)
        lost.push(`${key} back ${b.x - a.x} for eyes ${front.width}`);
    }
    expect(lost).toEqual([]);
  });

  it("slides down the nose, along a tilted face too", () => {
    const eyes = { x: 4, y: -20, rotation: 0, width: 43 };
    expect(placeGlasses(eyes)).toMatchObject({ x: 4, y: -20 });
    const slipped = placeGlasses(eyes, { slipped: 0.5 });
    expect(slipped.x).toBeCloseTo(4);
    expect(slipped.y).toBeGreaterThan(-20 + 5);
    const lying = placeGlasses(
      { ...eyes, rotation: Math.PI / 2 },
      { slipped: 0.5 },
    );
    expect(lying.x).toBeCloseTo(4 - (slipped.y + 20));
    expect(lying.y).toBeCloseTo(-20);
    // Askew, it turns about its own middle.
    const askew = placeGlasses(eyes, { crooked: 90 });
    expect(askew.rotation).toBeCloseTo(eyes.rotation + Math.PI / 2);
    expect(askew.y).toBeCloseTo(-20);
  });

  it("fades in when it is put on, never blinks on", () => {
    const actor: ComicActor = {
      who: "tidefin",
      pose: "idle",
      spot: { x: 50, bottom: 10, height: 40 },
      glasses: { pair: "gold", at: 1000 },
    };
    expect(wornAt(actor, 1000)).toBe(0);
    expect(wornAt(actor, 2000)).toBe(1);
    for (let ms = 900; ms < 1400; ms += 16)
      expect(wornAt(actor, ms + 16)! - wornAt(actor, ms)!).toBeLessThan(0.15);
    expect(wornAt({ ...actor, glasses: { pair: "gold" } }, 0)).toBe(1);
    expect(wornAt({ ...actor, glasses: undefined }, 0)).toBeUndefined();
    const panel = { backdrop: "promenade-arch", width: 1, ms: 500 } as const;
    expect(motionEnds({ ...panel, actors: [actor] })).toBeGreaterThan(1200);
  });

  it("has every pair painted, from the front, the side and behind", () => {
    const missing = wornPairs
      .flatMap((pair) => glassesViews.map((view) => glassesPicture(pair, view)))
      .filter((name) => !PICTURE_NAMES.includes(name));
    expect(missing).toEqual([]);
  });
});
