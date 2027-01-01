import { describe, expect, it } from "vitest";
import { elementTone } from "../../packages/shared/src/element-tones";
import {
  KEEPER_NOTES,
  NOTE_IDS,
  NOTE_PACE,
  NOTE_RULES,
  fountainScore,
  keeperNote,
  type KeeperNoteId,
  nearFountain,
  notesWon,
} from "../../packages/shared/src/keeper-notes";
import { RAID_BOSSES } from "../../packages/shared/src/raid-roster";
import {
  PLAZA_FOUNTAIN,
  PLAZA_SPAWN,
  plazaCollide,
} from "../../packages/shared/src/plaza";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { KEEPER_NOTES as COMIC_NOTES } from "../../apps/client/src/story/comic/cues/notes";
import { FountainNotes, NotePace } from "../../apps/server/src/plaza-notes";

// The Keepers' notes (docs/keeper-notes.md).
const ana = { account: "ana", walker: 1 },
  bo = { account: "bo", walker: 2 };

describe("the scale", () => {
  it("is a major scale and its octave, a Keeper to each note", () => {
    expect(KEEPER_NOTES.map((n) => n.semitone)).toEqual([
      0, 2, 4, 5, 7, 9, 11, 12,
    ]);
    const keepers = KEEPER_NOTES.map((n) => n.keeper);
    expect(new Set(keepers).size).toBe(8);
    for (const boss of Object.values(RAID_BOSSES))
      expect(keepers).toContain(boss.id);
  });

  it("is the scale the comics give back, note for note", () => {
    for (const [id, semitones] of Object.entries(COMIC_NOTES))
      expect(keeperNote(id as KeeperNoteId).semitone, id).toBe(semitones);
  });

  it("wears each Keeper's element, no two the same", () => {
    for (const note of KEEPER_NOTES)
      expect(note.color, note.id).toBe(
        elementTone(note.keeper ? RAID_BOSSES[note.keeper].element : "Nature"),
      );
    expect(new Set(KEEPER_NOTES.map((n) => n.color)).size).toBe(8);
  });

  it("gives a chapter's own Keeper's note for its last stage, and only that", () => {
    for (const chapter of STORY_CHAPTERS) {
      const note = KEEPER_NOTES.find((n) => n.chapter === chapter.id)!;
      if (chapter.keeper) expect(note.keeper).toBe(chapter.keeper);
      const others = chapter.stages
        .map((s) => s.id)
        .filter((id) => id !== chapter.finale);
      expect(notesWon(others, STORY_CHAPTERS)).toEqual([]);
      expect(notesWon([chapter.finale], STORY_CHAPTERS)).toEqual([note.id]);
    }
  });

  it("is played by the fountain, all round it, not where you arrive", () => {
    expect(nearFountain(PLAZA_SPAWN)).toBe(false);
    for (let a = 0; a < 2 * Math.PI; a += 0.3) {
      // Someone leaning on the basin, kept out of it by its wall.
      const body = {
        x: PLAZA_FOUNTAIN.x + Math.cos(a) * 60,
        y: PLAZA_FOUNTAIN.y + Math.sin(a) * 40,
      };
      plazaCollide(body);
      expect(nearFountain(body), `at ${a.toFixed(1)} rad`).toBe(true);
    }
  });
});

describe("the fountain", () => {
  const play = (
    f: FountainNotes,
    notes: readonly (typeof NOTE_IDS)[number][],
    by = ana,
    from = 0,
  ) => notes.map((n, i) => f.sound(n, by, from + i * 1000));

  it("answers three notes, five and the whole scale, once each", () => {
    const f = new FountainNotes();
    const heard = [
      ...play(f, NOTE_IDS.slice(0, 4), ana),
      ...play(f, NOTE_IDS.slice(4), bo, 4000),
    ];
    expect(heard.map((h) => h.answer?.notes ?? 0)).toEqual([
      0, 0, 3, 0, 5, 0, 0, 8,
    ]);
    expect(heard[2]!.answer!.crew).toEqual([1]);
    expect(heard[7]!.answer!.crew).toEqual([1, 2]);
    expect(heard[7]!.ringing.map(([id]) => id)).toEqual(NOTE_IDS);
  });

  it("lets a note fade: three far apart in time wake nothing", () => {
    const f = new FountainNotes();
    const far = NOTE_RULES.ringMs / 2 + 1;
    const heard = NOTE_IDS.map((n, i) => f.sound(n, ana, i * far));
    expect(heard.every((h) => !h.answer)).toBe(true);
    expect(heard.at(-1)!.ringing).toHaveLength(2);
  });

  it("isn't woken again by the same notes while they ring", () => {
    const f = new FountainNotes();
    play(f, ["do", "re", "mi"]);
    expect(
      play(f, ["do", "re", "mi", "do"], ana, 4000).every((h) => !h.answer),
    ).toBe(true);
    // Once they have faded, it answers again.
    const later = 8000 + NOTE_RULES.ringMs;
    expect(play(f, ["do", "re", "mi"], ana, later)[2]!.answer?.notes).toBe(3);
  });

  it("rests during its show: notes sound, and none rings on", () => {
    const f = new FountainNotes();
    play(f, NOTE_IDS);
    expect(f.sound("do", bo, 8000)).toEqual({ by: 2, note: "do", ringing: [] });
    const after = f.sound("do", bo, 7000 + NOTE_RULES.restMs);
    expect(after.ringing).toEqual([["do", NOTE_RULES.ringMs]]);
  });

  it("lets a party play on: only the whole scale is answered, after the tune", () => {
    const f = new FountainNotes();
    const heard = NOTE_IDS.map((n, i) => f.sound(n, ana, i * 200, "party"));
    expect(heard.map((h) => h.answer?.notes)).toEqual([
      ...Array(7).fill(undefined),
      8,
    ]);
    expect(heard.every((h) => h.party)).toBe(true);
    // The tune goes on: the show, and so its rest, wait for its last note.
    for (let at = 1600; at <= 9600; at += 400)
      expect(f.sound("do", ana, at, "party").ringing).toEqual([]);
    const show = 9600 + NOTE_RULES.tuneEndsMs + NOTE_RULES.restMs;
    expect(f.sound("do", bo, show - 1).ringing).toEqual([]);
    expect(f.sound("do", bo, show).ringing).toHaveLength(1);
  });

  it("a note for everyone still wakes what a party's notes ring", () => {
    const f = new FountainNotes();
    for (const [i, n] of (["do", "re", "mi"] as const).entries())
      expect(f.sound(n, ana, i * 200, "party").answer).toBeUndefined();
    expect(f.sound("do", bo, 800).answer).toEqual({ notes: 3, crew: [2, 1] });
  });

  it("counts a player who comes back as a new walker once", () => {
    const f = new FountainNotes();
    play(f, NOTE_IDS.slice(0, 7));
    const last = f.sound("high-do", { account: "ana", walker: 9 }, 7000);
    expect(last.answer).toEqual({ notes: 8, crew: [9] });
  });
});

describe("a player's pace", () => {
  it("lets a scale through, not a flood, and forgets who stopped", () => {
    const pace = new NotePace();
    const taken = Array.from({ length: 40 }, (_, i) =>
      pace.take("ana", i * 100),
    );
    expect(taken.filter(Boolean)).toHaveLength(NOTE_PACE.plaza.most);
    expect(pace.take("ana", 300 * 7 + 1)).toBe(false);
    expect(pace.take("bo", 3900)).toBe(true);
    expect(pace.take("ana", 3900 + NOTE_PACE.plaza.withinMs)).toBe(true);
    expect(
      (pace as unknown as { played: Map<string, unknown> }).played.size,
    ).toBe(1);
  });
});

describe("the fountain's score", () => {
  it("plays only what rings, in time, and ends before the fountain wakes", () => {
    const small = fountainScore(3, ["mi", "do", "la"], false);
    expect(small.map((n) => n.note)).toEqual(["do", "mi", "la", "la"]);
    for (const company of [false, true]) {
      const score = fountainScore(8, NOTE_IDS, company);
      expect(new Set(score.map((n) => n.note)).size).toBe(8);
      const at = score.map((n) => n.at);
      expect([...at].sort((a, b) => a - b)).toEqual(at);
      expect(at.at(-1)! * 1000 + 3000).toBeLessThan(NOTE_RULES.restMs);
    }
    expect(fountainScore(8, NOTE_IDS, true).length).toBeGreaterThan(
      fountainScore(8, NOTE_IDS, false).length,
    );
  });
});
