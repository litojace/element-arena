// The Octave's sounds (story/octave/octave-sounds.ts): each Keeper's note is
// struck once and held from then on, Fawnfare hums it first, flatter than it
// is, and a miss bows down what is held.
import { describe, expect, it } from "vitest";
import {
  OCTAVE,
  type OctaveSnapshot,
} from "../../packages/shared/src/story/octave-game";
import { FINALE_CUES } from "../../apps/client/src/story/comic/cues/finale";
import { COMIC_CUES } from "../../apps/client/src/story/comic/cues";
import { comicCall } from "../../apps/client/src/story/comic/comic-sounds";
import { SOUND_FILES } from "../../apps/client/src/sounds/sound-files";
import { OctaveSounds } from "../../apps/client/src/story/octave/octave-sounds";
import type { FloorAudio } from "../../apps/client/src/story/floor/floor-drawing";

/** An AudioManager that writes down what it is asked. */
function listen({ canHold = () => true } = {}) {
  const played: { sound?: string; semitones: number }[] = [];
  const held: { sound: string; share: number; ended: boolean }[] = [];
  let song = true;
  const audio = {
    unlock() {},
    cueSong: () => false,
    endSong() {},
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
const SCALE = [0, 2, 4, 5, 7, 9, 11];
/** The chapters' small hum is recorded this far under the Keepers' DO. */
const HUM_TUNED = COMIC_CUES.fawnHum.semitones!;

describe("the Octave's sounds", () => {
  it("strikes each note once, true, and holds it; the hum before is flat, less each time", () => {
    const { audio, played, held, song } = listen();
    const sounds = new OctaveSounds(audio);
    expect(song()).toBe(false);
    SCALE.forEach((_, note) => {
      const at = note * 7;
      for (const age of [0, 0.5, 1])
        sounds.follow(told(note, "see", at), at + age);
      for (const age of [0, 0.5])
        sounds.follow(told(note, "ring", at + 5), at + 5 + age);
      expect(held.length).toBe(note + 1);
    });
    const struck = played.filter((p) => p.sound === "story-keeper-note");
    expect(struck.map((p) => p.semitones)).toEqual(SCALE);
    const flat = played
      .filter((p) => p.sound === "story-mm")
      .map((p, i) => SCALE[i] + HUM_TUNED - p.semitones);
    expect(flat).toHaveLength(7);
    flat.forEach((cents, i) => {
      expect(cents).toBeGreaterThan(0);
      if (i) expect(cents).toBeLessThan(flat[i - 1]);
    });
    expect(new Set(held.map((h) => h.sound))).toEqual(
      new Set(["story-keeper-note"]),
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

  it("plays nothing the owner hasn't heard: the chapters' own sounds, the eighth an octave over DO", () => {
    // docs/story-finale.md, "The sounds the owner hasn't heard".
    const own = Object.values(FINALE_CUES).map((cue) => cue.recording);
    expect(new Set(own)).toEqual(new Set(["story-keeper-note", "story-mm"]));
    expect(comicCall("eighthNote").pitch).toBeCloseTo(2, 6);
    expect(comicCall("heldFa").pitch).toBeCloseTo(2 ** (5 / 12), 6);
    // Nothing to go round: the rooms wait in silence.
    for (const id of own) expect(SOUND_FILES[id]).not.toHaveProperty("loop");
  });
});
