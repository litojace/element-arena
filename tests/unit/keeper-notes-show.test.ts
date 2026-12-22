import { describe, expect, it } from "vitest";
import {
  jetRise,
  JET_S,
  LEAP,
} from "../../apps/client/src/plaza/notes/note-jets";
import {
  jetPlace,
  notePlace,
  showLift,
} from "../../apps/client/src/plaza/notes/note-places";
import { NOTE_IDS } from "../../packages/shared/src/keeper-notes";
import { PLAZA_FOUNTAIN } from "../../packages/shared/src/plaza";

// The fountain's answer (docs/keeper-notes.md): water that leaps and falls
// as water does, notes that stand apart, a camera that shows both the jets
// and you.
describe("the notes' jets", () => {
  const all = LEAP.up + LEAP.hold + LEAP.down;

  it("leap from the water, hold, and fall back into it without a jump", () => {
    expect(jetRise(0)).toBe(0);
    expect(jetRise(LEAP.up + LEAP.hold / 2)).toBe(1);
    expect(jetRise(all)).toBe(0);
    let last = 0;
    for (let age = 0; age <= all + 0.1; age += 1 / 60) {
      const now = jetRise(age);
      expect(Math.abs(now - last), `at ${age.toFixed(2)} s`).toBeLessThan(0.08);
      last = now;
    }
  });

  it("slow down as they rise and speed up as they fall, as water does", () => {
    const early = jetRise(0.1) - jetRise(0),
      late = jetRise(LEAP.up) - jetRise(LEAP.up - 0.1);
    expect(early).toBeGreaterThan(late * 3);
    const drop = LEAP.up + LEAP.hold;
    expect(jetRise(drop) - jetRise(drop + 0.1)).toBeLessThan(
      jetRise(all - 0.1) - jetRise(all),
    );
    expect(JET_S).toBeGreaterThan(all);
  });
});

describe("the marks round the rim", () => {
  it("run DO to DO, left to right, none on another", () => {
    const at = NOTE_IDS.map((id) => notePlace(PLAZA_FOUNTAIN, id, 1.13));
    for (let i = 1; i < at.length; i++) {
      expect(at[i]!.x).toBeGreaterThan(at[i - 1]!.x);
      // A mark's head is 31 px across, 33.4 with its edge.
      expect(
        Math.hypot(at[i]!.x - at[i - 1]!.x, at[i]!.y - at[i - 1]!.y),
        `${NOTE_IDS[i - 1]} to ${NOTE_IDS[i]}`,
      ).toBeGreaterThan(34);
    }
  });
});

describe("the jets in the basin", () => {
  it("rise clear of one another's names, whatever their heights", () => {
    const at = NOTE_IDS.map((id) => jetPlace(PLAZA_FOUNTAIN, id));
    for (let i = 1; i < at.length; i++)
      // Half a neighbour's head with its edge (16.7) and half a name (11).
      expect(
        at[i]!.x - at[i - 1]!.x,
        `${NOTE_IDS[i - 1]} to ${NOTE_IDS[i]}`,
      ).toBeGreaterThanOrEqual(27.7);
  });

  it("stand in the water", () => {
    const { x, y, rx, ry } = PLAZA_FOUNTAIN;
    for (const id of NOTE_IDS) {
      const at = jetPlace(PLAZA_FOUNTAIN, id);
      expect(Math.hypot((at.x - x) / (rx - 15), (at.y - y) / (ry - 11)), id)
        // Room for the foam at their feet.
        .toBeLessThan(0.92);
    }
  });
});

describe("the camera during a show", () => {
  const phone = { camera: 1000, view: 436, header: 60, keys: 130 };

  it("looks up just enough for the jets to clear the tabs", () => {
    expect(showLift({ ...phone, top: 820, feet: 900 })).toBe(22);
    expect(showLift({ ...phone, top: 900, feet: 900 })).toBe(0);
  });

  it("never puts you behind the keys for it", () => {
    expect(showLift({ ...phone, top: 740, feet: 1050 })).toBe(38);
    expect(showLift({ ...phone, top: 740, feet: 1200 })).toBe(0);
  });
});
