import { describe, expect, it } from "vitest";
import { direct, onPage } from "../../scripts/app-store/preview/director";
import { touches, type Box } from "../../scripts/app-store/preview/clearance";
import type { Spot } from "../../scripts/app-store/preview/battle-sim";

/**
 * The App Store preview's camera keeps an ultimate's name clear of the
 * HUD (scripts/app-store/preview/director.ts, `keepClear`): a raid shot
 * put a caster near the top, and the name ran under the raid clock
 * ("RADIANT FLA0:08").
 */
const view = { width: 1700, height: 784 };
// The battle canvas inside the safe-area insets, as on an iPhone.
const canvas: Box = { x: 62, y: 0, w: 836, h: 386 };
const court = { width: 1600, height: 900, beyond: 60 };
// A clock in the top band, where the plain framing puts the name.
const clock: Box = { x: 680, y: 18, w: 60, h: 28 };

// Two fighters standing still; a name over the upper one from frame 40 to 75.
const frames: Spot[][] = Array.from({ length: 120 }, () => [
  { id: "me", x: 700, y: 620, alive: true, boss: false },
  { id: "p4", x: 1250, y: 300, alive: true, boss: false },
]);
const name: Box = { x: 1180, y: 140, w: 180, h: 30 };
const callouts = frames.map((_, f) => (f >= 40 && f < 75 ? [name] : []));

const onScreen = (b: Box, s: { x: number; y: number; z: number }) =>
  onPage(b, s, canvas, view);

describe("app preview director: callouts clear the HUD", () => {
  const options = { view, maxZoom: 1.3, wholeParty: true, court };

  it("the plain framing puts the name on the clock (the case to fix)", () => {
    const track = direct(frames, options);
    const hits = callouts.filter((c, f) =>
      c.some((b) => touches(onScreen(b, track[f]), clock)),
    );
    expect(hits.length).toBeGreaterThan(0);
  });

  it("keepClear moves the camera so the name never meets the clock", () => {
    const track = direct(frames, {
      ...options,
      keepClear: { canvas, boxes: [clock], callouts },
    });
    callouts.forEach((c, f) => {
      for (const b of c)
        expect(touches(onScreen(b, track[f]), clock), `frame ${f}`).toBe(false);
    });
    // Smooth: no jump from one frame to the next.
    for (let f = 1; f < track.length; f++)
      expect(Math.abs(track[f].y - track[f - 1].y)).toBeLessThan(12);
  });

  it("frames as before when no name is up", () => {
    const plain = direct(frames, options);
    const kept = direct(frames, {
      ...options,
      keepClear: { canvas, boxes: [clock], callouts: frames.map(() => []) },
    });
    expect(kept).toEqual(plain);
  });
});
