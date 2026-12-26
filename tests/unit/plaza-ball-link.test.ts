import { describe, expect, it } from "vitest";
import { BALL_LINKS, playBall } from "../../scripts/perf/plaza-ball-sim";
import {
  newBallClient,
  oldBallClient,
} from "../../scripts/perf/plaza-ball-clients";

// The ball you see against the server's, over a modelled phone link (the real
// PlazaWorld and the browser's own frame loop: scripts/perf/plaza-ball-sim.ts).
// On main before Orb Ball's new rules (0bd82044f, 200 shots a link, seed 7),
// with the browser of the time, the 1.1 app's:
const BEFORE = {
  "0 ms": { gapMean: 31, gapP95: 107, scored: 24 },
  "80 ms": { gapMean: 38, gapP95: 120, scored: 24 },
  "200 ms": { gapMean: 49, gapP95: 143, scored: 22 },
} as const;

describe("a shot in Orb Ball, seen over a real link", () => {
  it.each(BALL_LINKS)(
    "$name: moves at once, where the server has it",
    ({ name, ...link }) => {
      const r = playBall({
        drill: "shots",
        client: newBallClient,
        ...link,
        seed: 7,
        count: 40,
      });
      // Two frames from the press at most, whatever the lag.
      expect(r.responseMs).toBeLessThan(34);
      expect(r.gapMean).toBeLessThan(BEFORE[name].gapMean / 5);
      expect(r.gapP95).toBeLessThan(BEFORE[name].gapP95 / 5);
      // Nor back to your feet for a moment, when a late packet had the server
      // send news from past your shot without it (200 ms: 189 px).
      expect(r.gapMax).toBeLessThan(100);
      expect(r.turned).toBeLessThan(2);
      expect(r.scored).toBeGreaterThan(80);
    },
  );

  it.each(BALL_LINKS)(
    "$name: the 1.0 and 1.1 apps' ball is no worse than it was",
    ({ name, ...link }) => {
      const r = playBall({
        drill: "shots",
        client: oldBallClient,
        ...link,
        seed: 7,
        // As many as BEFORE: over 60, chance alone moves the goals by a
        // quarter from one seed to the next.
        count: 200,
      });
      expect(r.gapMean).toBeLessThan(BEFORE[name].gapMean);
      expect(r.gapP95).toBeLessThan(BEFORE[name].gapP95);
      expect(r.scored).toBeGreaterThanOrEqual(BEFORE[name].scored);
    },
  );

  it("keeps the ball true with the bots on it too", () => {
    const r = playBall({
      drill: "play",
      client: newBallClient,
      ...BALL_LINKS[2],
      seed: 7,
      count: 60,
    });
    expect(r.gapMean).toBeLessThan(5);
    expect(r.gapP95).toBeLessThan(20);
    expect(r.kicks).toBeGreaterThan(5);
  });

  it.each([
    ["one snapshot in ten lost", { lost: 0.1 }],
    ["one in twenty held up 300 ms", { held: { every: 20, ms: 300 } }],
  ])("keeps it true with %s", (_, bad) => {
    const { name: _name, ...link } = BALL_LINKS[1],
      shots = playBall({
        drill: "shots",
        client: newBallClient,
        ...link,
        ...bad,
        seed: 7,
        count: 40,
      }),
      play = playBall({
        drill: "play",
        client: newBallClient,
        ...link,
        ...bad,
        seed: 7,
        count: 60,
      });
    expect(shots.responseMs).toBeLessThan(34);
    expect(shots.gapP95).toBeLessThan(BEFORE["80 ms"].gapP95 / 5);
    expect(shots.scored).toBeGreaterThan(80);
    expect(play.gapP95).toBeLessThan(20);
  });
});
