/** A panel whose cast touch (ComicPanel.touch): the way there, and what it leaves out. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BOW_MS,
  EasedMoves,
} from "../../apps/client/src/story/comic/cast/fawnfare-moves";
import { FINALE_BUMP } from "../../apps/client/src/story/comic/chapters/finale-bump";
import { ComicCues } from "../../apps/client/src/story/comic/comic-cues";
import {
  actorFrame,
  opensAt,
} from "../../apps/client/src/story/comic/comic-timing";
import type { ComicAudio } from "../../apps/client/src/story/comic/comic-sounds";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

const panel = FINALE_BUMP.pages[0].panels[0];
const touch = panel.touch!.at!;
const note = panel.rings!.at;
const fawnfare = panel.actors.find((a) => a.who === "fawnfare")!;

describe("the bump's panel", () => {
  it("plays the way there when read again; still, it opens on the touch; out of its fight, on the note", () => {
    expect(opensAt(panel, { carried: false, still: false })).toBe(0);
    expect(opensAt(panel, { carried: true, still: false })).toBe(note);
    expect(opensAt(panel, { carried: false, still: true })).toBe(touch);
  });

  it("opens any other panel at its start", () => {
    const { touch: _, rings: __, ...other } = panel;
    expect(opensAt(other, { carried: true, still: true })).toBe(0);
  });

  it("has Fawnfare at you, bowed, at the touch", () => {
    const held = () => true;
    const at = (ms: number) => actorFrame(fawnfare, ms, ms - 16, held);
    expect(at(0).dx).toBeGreaterThan(0.2);
    expect(at(touch).dx).toBe(0);
    // Its walk ends a bow before the touch.
    expect(at(touch - BOW_MS - 1).held).toBe("walk");
    expect(at(touch - BOW_MS).held).toBe("basic");
  });
});

describe("the bump's panel, in order", () => {
  it('knocks and says "bonk." at the touch, then holds a beat', () => {
    expect(panel.cues![0]).toMatchObject({ at: touch, cue: "bonk" });
    expect(panel.sounds![0]).toMatchObject({ at: touch, text: "bonk." });
    expect(note - touch).toBeGreaterThanOrEqual(500);
  });

  it("starts the note, its name and the first ring together", () => {
    expect(panel.cues![1]).toMatchObject({ at: note, cue: "eighthNote" });
    expect(panel.sounds![1].at).toBe(note);
    expect(fawnfare.changes!.at).toBe(note);
  });
});

describe("a figure that leans where it is touched", () => {
  const you = {
    ...panel.actors.find((a) => a.who === "you")!,
    lean: 10,
    leans: { at: 100, ms: 200, about: 0.3 },
  } satisfies ComicActor;
  /** How far right of its spot the point it is touched at is, in its heights. */
  const touched = (ms: number) => {
    const { aside, lean } = actorFrame(you, ms, ms - 16, () => true);
    return aside + 0.3 * Math.sin((lean * Math.PI) / 180);
  };
  it("stands upright, then leans, that point staying where it is", () => {
    expect(actorFrame(you, 100, 84, () => true).lean).toBe(0);
    expect(actorFrame(you, 300, 284, () => true)).toMatchObject({
      lean: 10,
      aside: 0,
    });
    for (const ms of [0, 100, 150, 200, 300])
      expect(touched(ms)).toBeCloseTo(touched(300));
  });
});

describe("Fawnfare's moves in a comic", () => {
  it("ease from one into the next, and begin in the first", () => {
    const moves = new EasedMoves();
    expect(moves.at("bump", 0)).toBeUndefined();
    expect(moves.at("walk", 1000)).toEqual({ move: "bump", mix: 0 });
    expect(moves.at("walk", 1000 + BOW_MS / 2)?.mix).toBeCloseTo(0.5);
    expect(moves.at("walk", 1000 + BOW_MS)).toBeUndefined();
  });
});

describe("the sounds of a panel that opens on its touch", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  const heard = (how?: { carried?: boolean; from?: number }) => {
    const sounds: string[] = [];
    const audio: ComicAudio = {
      unlock() {},
      holdMusic() {},
      prepare() {},
      cueSong: () => false,
      endSong() {},
      sfx: (call) => void sounds.push(call!.key),
    };
    new ComicCues(audio).play(panel, how);
    return { now: [...sounds], sounds };
  };
  it("play the knock at once when still, on the touch when it moves, and then the note", () => {
    expect(heard({ from: touch }).now).toHaveLength(2);
    const moving = heard();
    expect(moving.now).toHaveLength(1);
    vi.advanceTimersByTime(touch);
    expect(moving.sounds).toHaveLength(2);
    vi.advanceTimersByTime(note - touch);
    expect(moving.sounds).toHaveLength(3);
  });
  it("leave a note that is sounding already alone", () => {
    const { sounds } = heard({ carried: true, from: note });
    vi.advanceTimersByTime(10_000);
    expect(sounds).toHaveLength(0);
  });
});
