import { describe, expect, it } from "vitest";
import { StayPace } from "../../apps/client/src/perf/stay-pace";

/** Frames every 1000/`fps` ms for `seconds`, on from `from` (ms). */
function play(
  pace: StayPace,
  from: number,
  seconds: number,
  fps: number,
  covered = false,
) {
  const frames = seconds * fps;
  for (let i = 1; i <= frames; i++)
    pace.frame(from + (i * 1000) / fps, covered);
  return from + seconds * 1000;
}

describe("how a scene's frame rate held over a stay", () => {
  it("sets a phone's first minute against its last, once it has slowed", () => {
    const pace = new StayPace();
    let now = play(pace, 10_000, 5 + 60, 60);
    now = play(pace, now, 11 * 60, 55);
    play(pace, now, 61, 40);
    expect(pace.line()).toBe("stay 13 min: 60 → 40 fps");
  });

  it("leaves out the first seconds, while the scene loads", () => {
    const pace = new StayPace();
    expect(pace.line()).toBe("stay: measuring");
    const now = play(pace, 10_000, 5.2, 10);
    play(pace, now, 30, 60);
    expect(pace.line()).toBe("stay 0 min: 60 fps");
  });

  it("counts no time covered by a panel, nor away from the page", () => {
    const pace = new StayPace();
    let now = play(pace, 10_000, 5 + 60, 60);
    now = play(pace, now, 300, 20, true);
    now = play(pace, now + 600_000, 62, 50);
    expect(pace.line()).toBe("stay 2 min: 60 → 50 fps");
  });

  it("says nothing of now until the two minutes share no frame", () => {
    const pace = new StayPace();
    play(pace, 10_000, 5 + 110, 60);
    expect(pace.line()).toBe("stay 1 min: 60 fps");
  });
});
