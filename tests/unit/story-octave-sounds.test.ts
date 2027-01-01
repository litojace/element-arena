// The Octave's sounds (story/octave/octave-sounds.ts): each Keeper's note is
// struck once and held from then on, Fawnfare hums it first, flatter than it
// is, and a miss bows down what is held.
import { describe, expect, it } from "vitest";
import {
  OCTAVE,
  type OctaveSnapshot,
} from "../../packages/shared/src/story/octave-game";
import { OctaveSounds } from "../../apps/client/src/story/octave/octave-sounds";
import type { FloorAudio } from "../../apps/client/src/story/floor/floor-drawing";

/** An AudioManager that writes down what it is asked. */
function listen({ canHold = () => true } = {}) {
  const played: { sound?: string; semitones: number }[] = [];
  const held: { sound: string; share: number; ended: boolean }[] = [];
  let song = true;
  const audio = {
    unlock() {},
    holdMusic: (on: boolean) => void (song = !on),
    sfx(call: { pitch?: number } | null, sound?: string) {
      const semitones = 12 * Math.log2(call?.pitch ?? 1);
      played.push({ sound, semitones: Math.round(semitones * 100) / 100 });
    },
    hold(sound: string) {
      if (!canHold()) return undefined;
      const one = { sound, share: 1, ended: false };
      held.push(one);
      return {
        level: (share: number) => void (one.share = share),
        end: () => void (one.ended = true),
      };
    },
  } as unknown as FloorAudio;
  return { audio, played, held, song: () => song };
}
const told = (
  note: number,
  step: OctaveSnapshot["step"],
  since: number,
): OctaveSnapshot => ({ note, step, since, misses: 0 });
const NAMES = ["do", "re", "mi", "fa", "sol", "la", "ti"];

describe("the Octave's sounds", () => {
  it("strikes each note once, true, and holds it, after Fawnfare has tried it", () => {
    const { audio, played, held, song } = listen();
    const sounds = new OctaveSounds(audio);
    expect(song()).toBe(false);
    NAMES.forEach((_, note) => {
      const at = note * 7;
      for (const age of [0, 0.5, 1])
        sounds.follow(told(note, "see", at), at + age);
      for (const age of [0, 0.5])
        sounds.follow(told(note, "ring", at + 5), at + 5 + age);
      expect(held.length).toBe(note + 1);
    });
    // Each Keeper's own, as it was made.
    const struck = played.filter((p) => p.sound.startsWith("story-gives-"));
    expect(struck.map((p) => p.sound)).toEqual(
      NAMES.map((n) => `story-gives-${n}`),
    );
    expect(struck.every((p) => !p.semitones)).toBe(true);
    // Fawnfare tries each in a take of its own, as it was sung: how flat is
    // in the recording (story-voices.test.ts).
    const tries = played.filter((p) => p.sound.startsWith("story-fawn-tries-"));
    expect(tries.map((p) => p.sound)).toEqual(
      NAMES.map((n) => `story-fawn-tries-${n}`),
    );
    expect(tries.every((p) => !p.semitones)).toBe(true);
    expect(held.map((h) => h.sound)).toEqual(
      NAMES.map((n) => `story-held-${n}`),
    );
  });

  it("a miss hums sour once and bows down what is held, then it comes back", () => {
    const { audio, played, held } = listen();
    const sounds = new OctaveSounds(audio);
    sounds.follow(told(0, "ring", 5), 5);
    sounds.follow(told(1, "sour", 12), 12);
    sounds.follow(told(1, "sour", 12), 12.1);
    expect(played.filter((p) => p.sound === "story-sour")).toHaveLength(1);
    expect(held[0].share).toBeLessThan(0.5);
    expect(held).toHaveLength(1);
    sounds.follow(told(1, "see", 12 + OCTAVE.sour), 12 + OCTAVE.sour);
    expect(held[0].share).toBe(1);
  });

  it("holds a note as soon as it can, and lets all go and the song back at the end", () => {
    let ready = false;
    const { audio, held, song } = listen({ canHold: () => ready });
    const sounds = new OctaveSounds(audio);
    sounds.follow(told(6, "hang", 50), 50);
    expect(held).toHaveLength(0);
    ready = true;
    sounds.follow(told(6, "hang", 50), 50.1);
    sounds.follow(told(6, "hang", 50), 50.2);
    expect(held).toHaveLength(7);
    // They join the chord at its own level, late or not.
    expect(new Set(held.map((h) => h.share)).size).toBe(1);
    expect(held[0].share).toBeGreaterThan(1);
    sounds.end();
    expect(held.every((h) => h.ended)).toBe(true);
    expect(song()).toBe(true);
  });

  it("sounds a Keeper's own move at its time in every go, once", () => {
    const { audio, played } = listen();
    const sounds = new OctaveSounds(audio);
    const lands = OCTAVE.see + OCTAVE.meteor.lands;
    /** One go at DO, from `at`: it ends as the meteor lands. */
    const go = (at: number, ends: "sour" | "ring") => {
      for (let age = 0; age < lands + 0.9; age += 1 / 60)
        sounds.follow(
          age < OCTAVE.see
            ? told(0, "see", at)
            : age < lands
              ? told(0, "do", at + OCTAVE.see)
              : told(0, ends, at + lands),
          at + age,
        );
    };
    const heard = () => played.filter((p) => p.sound === "story-burst").length;
    go(10, "sour");
    expect(heard()).toBe(1);
    go(20, "ring");
    expect(heard()).toBe(2);
    // One who comes in after it landed hears no meteor.
    const late = listen();
    new OctaveSounds(late.audio).follow(told(1, "see", 40), 43);
    expect(late.played.map((p) => p.sound)).not.toContain("story-bubble");
  });
});
