import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { RIG_BOUNDS } from "../../apps/client/src/animation/rig-bounds.data";
import { eyesOf } from "../../apps/client/src/story/comic/cast/champion";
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
  it("finds the eyes of every champion in every look, but from behind", () => {
    expect(new Set(looks.map((l) => l.id)).size).toBe(
      Object.keys(CHARACTERS).length,
    );
    const lost: string[] = [];
    for (const { key, id, skin } of looks) {
      const front = eyesOf(id, "down", skin as never);
      const left = eyesOf(id, "left", skin as never);
      const right = eyesOf(id, "right", skin as never);
      // In rig units: the pair's middle on the face's, one eye to its side.
      if (!front || Math.abs(front.x) > 3) lost.push(`${key} front`);
      if (!left || left.x > -5) lost.push(`${key} left`);
      if (!right || right.x < 5) lost.push(`${key} right`);
      if (front && (front.width < 30 || front.width > 56))
        lost.push(`${key} width ${front.width}`);
      if (eyesOf(id, "up", skin as never)) lost.push(`${key} back`);
    }
    expect(lost).toEqual([]);
  });

  it("slides down the nose, along a tilted face too", () => {
    const eyes = { x: 4, y: -20, rotation: 0, width: 43 };
    expect(placeGlasses(eyes)).toMatchObject({ x: 4, y: -20 });
    const slipped = placeGlasses(eyes, 0.5);
    expect(slipped.x).toBeCloseTo(4);
    expect(slipped.y).toBeGreaterThan(-20 + 5);
    const lying = placeGlasses({ ...eyes, rotation: Math.PI / 2 }, 0.5);
    expect(lying.x).toBeCloseTo(4 - (slipped.y + 20));
    expect(lying.y).toBeCloseTo(-20);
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

  it("has every pair painted, from the front and the side", () => {
    const missing = wornPairs
      .flatMap((pair) => glassesViews.map((view) => glassesPicture(pair, view)))
      .filter((name) => !PICTURE_NAMES.includes(name));
    expect(missing).toEqual([]);
  });
});
