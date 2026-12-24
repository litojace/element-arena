// What the Octave's snapshots become on the screen
// (story/octave/octave-timeline.ts): who is awake, how lit, how far out, and
// that none of it jumps from one frame to the next.
import { describe, expect, it } from "vitest";
import {
  OCTAVE,
  type OctaveSnapshot,
} from "../../packages/shared/src/story/octave-game";
import {
  KEEPER_COUNT,
  OctaveTimeline,
} from "../../apps/client/src/story/octave/octave-timeline";

const told = (
  note: number,
  step: OctaveSnapshot["step"],
  since: number,
  misses = 0,
): OctaveSnapshot => ({ note, step, since, misses });

/** The steps of a note that rings `after` its move began. */
const rings = (note: number, at: number, after = 3) => [
  told(note, "see", at),
  told(note, "do", at + OCTAVE.see),
  told(note, "ring", at + OCTAVE.see + after),
];

/** Plays snapshots in order, frame by frame at 60 a second. */
function play(
  steps: OctaveSnapshot[],
  until: number,
  frame: (line: OctaveTimeline, time: number) => void,
) {
  const line = new OctaveTimeline();
  for (let time = steps[0].since; time < until; time += 1 / 60) {
    for (const step of steps) if (step.since <= time) line.now = step;
    line.hear(line.now!);
    frame(line, time);
  }
  return line;
}

describe("the Octave's timeline", () => {
  it("wakes one Keeper at a time, and the rest stand still", () => {
    play([...rings(0, 0), ...rings(1, 7)], 14, (line, time) => {
      const awake = Array.from({ length: KEEPER_COUNT }, (_, n) => n).filter(
        (n) => line.keeper(n, time).awake,
      );
      // The one before settles a moment into the next one's note.
      expect(awake.length, `${time}`).toBeLessThanOrEqual(
        time > 7 && time < 7 + 1.6 ? 2 : 1,
      );
      expect(awake).not.toContain(2);
    });
  });

  it("holds a note from its ring on, and a missed one never", () => {
    const line = new OctaveTimeline();
    line.hear(told(0, "see", 0));
    line.hear(told(0, "sour", 6));
    expect(line.heldSince(0)).toBeUndefined();
    line.hear(told(0, "see", 7, 1));
    line.hear(told(0, "ring", 11, 1));
    line.hear(told(1, "see", 14));
    expect(line.heldSince(0)).toBe(11);
    expect(line.heldSince(1)).toBeUndefined();
  });

  it("nothing about a Keeper jumps between frames, through a miss too", () => {
    const steps = [
      told(0, "see", 0),
      told(0, "do", 2),
      told(0, "sour", 6),
      told(0, "see", 7, 1),
      told(0, "do", 9, 1),
      told(0, "ring", 12, 1),
      ...rings(1, 14),
      told(6, "hang", 21),
    ];
    const was = new Map<number, { light: number; out: number }>();
    play(steps, 24, (line, time) => {
      for (const note of [0, 1]) {
        const { light, out } = line.keeper(note, time);
        const before = was.get(note);
        if (before) {
          expect(Math.abs(light - before.light), `light ${time}`).toBeLessThan(
            0.1,
          );
          expect(Math.abs(out - before.out), `out ${time}`).toBeLessThan(0.1);
        }
        was.set(note, { light, out });
      }
    });
    // All seven are lit while the chord hangs.
    expect(was.get(0)!.light).toBeCloseTo(1, 2);
  });

  it("the last Keeper to play stays lit until the chord lights them all", () => {
    const steps = [
      told(6, "see", 0),
      told(6, "do", 2),
      told(6, "ring", 5),
      told(6, "hang", 8),
    ];
    play(steps, 10, (line, time) => {
      if (time > 1) expect(line.keeper(6, time).light, `${time}`).toBe(1);
    });
  });

  it("holds the notes before the one it first hears, and those whose ringing it missed", () => {
    const line = new OctaveTimeline();
    // You come back in as MI plays.
    line.hear(told(2, "do", 100));
    for (const note of [0, 1]) {
      expect(line.heldSince(note)).toBeLessThan(100);
      expect(line.keeper(note, 100)).toMatchObject({ awake: false, out: 0 });
    }
    expect(line.heldSince(2)).toBeUndefined();
    // MI's ringing never reaches us: FA plays.
    line.hear(told(3, "see", 106));
    expect(line.heldSince(2)).toBe(106);
    // …nor anything more before the chord.
    line.hear(told(6, "hang", 140));
    for (let note = 0; note < 7; note++)
      expect(line.heldSince(note), `note ${note}`).toBeDefined();
  });
});
