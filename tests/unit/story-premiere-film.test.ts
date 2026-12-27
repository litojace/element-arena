/**
 * The premiere's film (story/premiere/film.ts; owner's LEAD, 27 Dec): your
 * champion reacts to the wrong note instead of laughing at it with its blade
 * out, the notes are heard over the hum and the wrong one over the notes,
 * and the title has a tail of its own that ends on a finished note.
 */
import { describe, expect, it, vi } from "vitest";
import {
  PREMIERE_FILM,
  TITLE_CUES,
} from "../../apps/client/src/story/premiere/film";
import { LIGHTS_FALTER } from "../../apps/client/src/story/comic/backdrops/hum";
import { comicRecordings } from "../../apps/client/src/story/comic/comic-cues";
import {
  facingAt,
  moodAt,
} from "../../apps/client/src/story/comic/comic-timing";
import { COMIC_CUES } from "../../apps/client/src/story/comic/cues";
import { KEEPER_NOTES } from "../../apps/client/src/story/comic/cues/notes";
import { FaceChange } from "../../apps/client/src/animation/face-change";
import { fakeRig } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));

const [vale, seven, reaction] = PREMIERE_FILM.pages.map((p) => p.panels[0]);

describe("your champion as the note goes wrong", () => {
  const [you] = reaction.actors;
  const faces = Array.from({ length: reaction.ms! / 10 }, (_, i) => i * 10);

  it("is startled facing you, then worried as it looks where it came from", () => {
    expect(moodAt(you, 700)).toBe("surprised");
    expect(facingAt(you, 700)).toBe("down");
    expect(moodAt(you, Infinity)).toBe("worried");
    expect(facingAt(you, Infinity)).toBe("right");
    for (const ms of faces)
      expect(["normal", "surprised", "worried"], `${ms} ms`).toContain(
        moodAt(you, ms),
      );
  });

  it("turns while its eyes are shut on the change of face", () => {
    const change = new FaceChange();
    const turn = you.turns![0].at;
    let open = 1;
    for (const ms of faces.filter((at) => at <= turn))
      open = change.at({ mood: moodAt(you, ms)! }, ms).open;
    expect(open).toBeLessThan(0.2);
  });

  it("holds what it holds at rest", () => {
    expect(you.pose).toBe("idle");
    expect(you.beats ?? []).toEqual([]);
    expect(you.armsLow).toBe(true);
  });
});

describe("arms that hang (armsLow)", () => {
  const armAt = (armsLow: boolean, angle: number, frames = 40) => {
    const { frame, part } = fakeRig("voltkit");
    for (let i = 0; i < frames; i++) frame(i * 16, { angle, armsLow });
    return ["armL", "armR"].map(
      (arm) => part(new RegExp(`-${arm}`)).rotation as number,
    );
  };
  it("turn both down, to its front's side, and no further each frame", () => {
    for (const [angle, down] of [
      [0, 1],
      [Math.PI, -1],
    ]) {
      const rest = armAt(false, angle),
        low = armAt(true, angle),
        later = armAt(true, angle, 200);
      for (const arm of [0, 1]) {
        expect((low[arm] - rest[arm]) * down).toBeGreaterThan(0.9);
        expect(Math.abs(later[arm] - low[arm])).toBeLessThan(0.1);
      }
    }
  });
  it("leave the arms alone facing you", () => {
    const front = Math.PI / 2;
    expect(armAt(true, front)).toEqual(armAt(false, front));
  });
});

describe("the film's sound", () => {
  const all = [vale, seven, reaction].flatMap((p) => p.cues ?? []);
  const notes = seven.cues!.filter((c) => c.cue === "keeperNote");
  const wrong = seven.cues!.filter((c) => c.cue === "sour");

  it("silences the seven notes as their lights dull, under the wrong one", () => {
    expect(notes).toHaveLength(7);
    for (const { at, cutAfter } of notes) {
      const ends = at + cutAfter!;
      expect(ends).toBeGreaterThan(LIGHTS_FALTER.at);
      expect(ends).toBeLessThan(LIGHTS_FALTER.at + 600);
    }
  });

  it("makes the wrong note grate on itself, and stand over the hum", () => {
    expect(wrong).toHaveLength(2);
    const [first, second] = wrong;
    expect(first.at).toBe(LIGHTS_FALTER.at);
    const apart = Math.abs((second.semitones ?? 0) - (first.semitones ?? 0));
    expect(apart).toBeGreaterThan(0.4);
    expect(apart).toBeLessThan(1.5);
    // (Its own gap would swallow a second sooner.)
    expect(second.at - first.at).toBeGreaterThan(100);
    const hum = Math.max(
      ...all.filter((c) => c.cue === "hum").map((c) => c.volume!),
    );
    expect(first.volume!).toBeGreaterThan(hum);
  });

  it("gives the title a tail that comes to rest on DO", () => {
    const last = TITLE_CUES!.at(-1)!;
    expect(last.cue).toBe("keeperNote");
    expect(last.semitones).toBe(KEEPER_NOTES.do);
    expect(last.cutAfter).toBeUndefined();
    expect(Math.max(...TITLE_CUES!.map((c) => c.at))).toBe(last.at);
    // Only what the film has loaded already.
    const loaded = comicRecordings(PREMIERE_FILM);
    for (const { cue } of TITLE_CUES!)
      expect(loaded).toContain(COMIC_CUES[cue].recording);
  });
});
