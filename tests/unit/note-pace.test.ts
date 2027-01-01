import { describe, expect, it } from "vitest";
import { NotePace, SeenNotes } from "../../apps/server/src/plaza-notes";
import {
  NOTE_PACE,
  NOTE_RULES,
  type PlazaNoteHeard,
} from "../../packages/shared/src/keeper-notes";
import { arrivals, NOTE_TUNES, playedTune } from "../helpers/note-tunes";

// How fast a party may play (docs/keeper-notes.md, "How fast"): the server's
// cap is held against tunes people know, as a phone's network brings them.
const randomFrom = (seed: number) => () =>
  (seed = (seed * 16807) % 2147483647) / 2147483647;

describe("a party's pace", () => {
  for (const tune of NOTE_TUNES)
    it(`lets "${tune.name}" through whole, twice in a row, after a stall too`, () => {
      const once = playedTune(tune),
        length = tune.steps.split(" ").length * tune.stepMs,
        twice = [...once, ...once.map((n) => ({ ...n, at: n.at + length }))];
      for (let seed = 1; seed <= 40; seed++) {
        const random = randomFrom(seed * 7919),
          from = random() * length;
        const pace = new NotePace(NOTE_PACE.party);
        const lost = arrivals(twice, random, { from, to: from + 500 }).filter(
          ({ at }) => !pace.take("ana", at),
        );
        expect(lost).toEqual([]);
      }
    });

  it("still has an end: both thumbs drumming are held to it", () => {
    const pace = new NotePace(NOTE_PACE.party);
    const through = Array.from({ length: 600 }, (_, i) =>
      pace.take("ana", i * 20),
    ).filter(Boolean).length;
    // 12 seconds of 50 notes a second.
    const { most, withinMs } = NOTE_PACE.party;
    expect(through).toBe((12_000 / withinMs) * most);
  });

  it("leaves the pace for everyone near as it was", () => {
    expect(NOTE_PACE.plaza).toEqual({ gapMs: 300, most: 8, withinMs: 8000 });
  });
});

describe("what those who only see a tune are sent", () => {
  const heard = (
    note: PlazaNoteHeard["note"],
    rings: PlazaNoteHeard["note"][],
    more: Partial<PlazaNoteHeard> = {},
  ): PlazaNoteHeard => ({
    by: 1,
    note,
    party: true,
    ringing: rings.map((id) => [id, NOTE_RULES.ringMs]),
    ...more,
  });

  it("is a few notes a second, and each that changes the fountain", () => {
    const seen = new SeenNotes();
    expect(seen.take("ana", heard("do", ["do"]), 0)).toBe(true);
    // Ten a second of what rings already: one each 0.33 s.
    const shown = Array.from({ length: 30 }, (_, i) =>
      seen.take("ana", heard("do", ["do"]), (i + 1) * 100),
    ).filter(Boolean).length;
    expect(shown).toBeLessThanOrEqual(3 * 3);
    // A new note rings, or the fountain answers: always.
    expect(seen.take("ana", heard("re", ["do", "re"]), 3010)).toBe(true);
    expect(
      seen.take(
        "ana",
        heard("re", ["do", "re"], { answer: { notes: 8, crew: [1] } }),
        3020,
      ),
    ).toBe(true);
    // Somebody else's notes are their own.
    expect(seen.take("bo", heard("do", ["do", "re"]), 3030)).toBe(true);
  });

  it("is every note of one played for everyone", () => {
    const seen = new SeenNotes();
    const open = heard("do", ["do"], { party: undefined });
    expect([0, 10, 20].map((at) => seen.take("ana", open, at))).toEqual([
      true,
      true,
      true,
    ]);
  });
});
