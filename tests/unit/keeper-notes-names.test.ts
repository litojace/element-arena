import { describe, expect, it } from "vitest";
import {
  notePlace,
  RIM,
  rimNameBox,
} from "../../apps/client/src/plaza/notes/note-places";
import { STAND_BOXES } from "../../apps/client/src/plaza/notes/note-stand";
import { rimNames } from "../../apps/client/src/plaza/notes/rim-names";
import {
  layPlate,
  nameLine,
  plateBox,
} from "../../apps/client/src/plaza/plaza-name-plates";
import type { Figure } from "../../apps/client/src/plaza/plaza-scene-types";
import { NOTE_IDS } from "../../packages/shared/src/keeper-notes";
import { PLAZA_FOUNTAIN } from "../../packages/shared/src/plaza";

// LEAD's review of the notes, 24 Dec 2026: "Do" on the rim and a player's
// plate beside it read as one word, "DoNova".
const F = { ...PLAZA_FOUNTAIN, wall: 24 } as Parameters<typeof rimNames>[0];
const FRAME = 1 / 60;
const shown = (names: ReturnType<typeof rimNames>) =>
  NOTE_IDS.filter((id) => names.of(id) === 1);

describe("the names on the rim", () => {
  const high = rimNameBox(F, "high-do"),
    // Right beside it, as "Nova" stood.
    beside = { ...high, x0: high.x1 + 2, x1: high.x1 + 40 };

  it("fade where a walker's plate lies beside or over them, and come back", () => {
    const names = rimNames(F);
    names.step([], FRAME);
    expect(shown(names)).toEqual([...NOTE_IDS]);
    let last = 1;
    for (let i = 0; i < 30; i++) {
      names.step([beside], FRAME);
      expect(last - names.of("high-do")).toBeLessThan(0.2);
      last = names.of("high-do");
    }
    expect(last).toBe(0);
    expect(shown(names)).toEqual(NOTE_IDS.filter((id) => id !== "high-do"));
    names.step([], FRAME);
    expect(names.of("high-do")).toBeGreaterThan(0);
    expect(names.of("high-do")).toBeLessThan(0.2);
    for (let i = 0; i < 30; i++) names.step([], FRAME);
    expect(shown(names)).toEqual([...NOTE_IDS]);
  });

  it("never show for a moment under a plate that was there first", () => {
    const names = rimNames(F);
    names.step([beside], FRAME);
    expect(names.of("high-do")).toBe(0);
    // Once the marks are gone nothing is remembered.
    names.rest();
    names.step([], FRAME);
    expect(names.of("high-do")).toBe(1);
  });

  it("lie under their notes, clear of one another", () => {
    for (const id of NOTE_IDS) {
      const { x0, x1, y0 } = rimNameBox(F, id),
        at = notePlace(F, id, RIM);
      // (At the basin's ends a little outside.)
      expect(Math.abs((x0 + x1) / 2 - at.x)).toBeLessThan(8.5);
      expect(y0).toBeGreaterThan(at.y + STAND_BOXES[1].y1);
      const names = rimNames(F);
      names.step([rimNameBox(F, id)], FRAME);
      expect(names.of(id)).toBe(0);
    }
  });
});

describe("a walker's name plate", () => {
  const nova = () => ({ x: 100, y: 200, z: 0 }) as Figure;
  it("is known once drawn, and stands where its walker does now", () => {
    const b = nova();
    expect(plateBox(b)).toBeUndefined();
    layPlate(b, 40, null);
    const line = nameLine(b);
    expect(plateBox(b)).toEqual({
      x0: 80,
      x1: 120,
      y0: line - 13,
      y1: line + 4,
    });
    b.x += 30;
    b.z = 20;
    expect(plateBox(b)).toMatchObject({ x0: 110, y1: line + 4 - 20 });
  });
  it("takes in the title over the name", () => {
    const b = nova();
    layPlate(b, 40, { w: 90, h: 14 });
    expect(plateBox(b)).toMatchObject({
      x0: 55,
      x1: 145,
      y0: nameLine(b) - 23,
    });
  });
});
