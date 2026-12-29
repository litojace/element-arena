import { describe, expect, it } from "vitest";
import {
  COURT_LIGHTS,
  LIGHT_SHEET,
  WHOLE_HALL,
} from "../../apps/client/src/story/comic/scenery/roots-court-lights-frame";
import { OCTAVE_NOTES } from "../../packages/shared/src/story/octave";
import { lightHall } from "../../apps/client/src/story/octave/hall-light";
import {
  lightCourt,
  placeLights,
} from "../../apps/client/src/story/court/court-lights";
import {
  EIGHTH_COLOUR,
  NOTE_COLOURS,
} from "../../apps/client/src/story/octave/note-colours";

/** A scene that already has the lights' sheet, and keeps what is set on them. */
function fakeScene() {
  const lights: Record<string, unknown>[] = [];
  const scene = {
    textures: { exists: () => true },
    add: {
      image: () => {
        const set: Record<string, unknown> = {};
        const image: unknown = new Proxy(set, {
          get: (_, name: string) => (value: unknown) => {
            set[name] = value;
            return image;
          },
        });
        lights.push(set);
        return image;
      },
    },
  };
  return { scene: scene as never, lights };
}

describe("the root court's lights", () => {
  it("are one for each note and the whole hall for the eighth, each its own part of the sheet", () => {
    expect(COURT_LIGHTS).toHaveLength(OCTAVE_NOTES.length + 1);
    expect(WHOLE_HALL).toBe(OCTAVE_NOTES.length);
    COURT_LIGHTS.forEach(({ on }, i) => {
      expect(on.y + on.h).toBeLessThanOrEqual(LIGHT_SHEET.h);
      expect(on.x + on.w).toBeLessThanOrEqual(LIGHT_SHEET.w);
      const next = COURT_LIGHTS[i + 1];
      if (next) expect(next.on.x).toBeGreaterThan(on.x + on.w);
    });
  });

  it("wake in their note's colour, only ever brighter, and stay", () => {
    const { scene, lights } = fakeScene();
    placeLights(scene, "roots");
    const alphas = [undefined, 0, 0.4, 0.8, 1.2, 5, Infinity].map((held) => {
      lightHall(scene, 2, held);
      return lights[2].setAlpha as number;
    });
    expect(alphas[0]).toBe(0);
    expect(alphas).toEqual([...alphas].sort((a, b) => a - b));
    expect(alphas.at(-1)).toBe(alphas.at(-2));
    expect(lights[2].setTint).toBe(NOTE_COLOURS[2]);
    expect(lights[3].setTint).toBeUndefined();
    lightHall(scene, WHOLE_HALL, 5);
    expect(lights[WHOLE_HALL].setTint).toBe(EIGHTH_COLOUR);
  });

  it("are nothing on a court without them", () => {
    expect(() => lightCourt({} as never, 0, 0xffffff, 1)).not.toThrow();
  });
});
