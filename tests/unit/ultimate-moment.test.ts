import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  CUT_IN_MS,
  ultimateFeel,
  ultimateRole,
  ultimateZoomAt,
} from "../../apps/client/src/ultimate-moment";
import { BATTLE_QUALITY } from "../../apps/client/src/battle-quality";
import { KO_FEEL } from "../../apps/client/src/game-feel";

describe("the ultimate moment", () => {
  it("is yours, a teammate's or the other side's", () => {
    expect(ultimateRole("a", "a", false)).toBe("self");
    expect(ultimateRole("b", "a", true)).toBe("ally");
    expect(ultimateRole("b", "a", false)).toBe("enemy");
    // Watching a match you're not in: nothing is yours.
    expect(ultimateRole("b", null, false)).toBe("enemy");
  });

  it("punches the camera for your own only, briefly and gently", () => {
    const mine = ultimateFeel("self");
    expect(mine.zoom).toBeGreaterThan(1);
    // Below the knockout's push-in, and over in about 0.3 s: the court you
    // aim on barely moves.
    expect(mine.zoom).toBeLessThan(KO_FEEL.zoom);
    expect(mine.zoomMs).toBeLessThanOrEqual(320);
    for (const role of ["ally", "enemy"] as const)
      expect(ultimateFeel(role).zoom).toBe(1);
  });

  it("shakes harder than a hit in a live match, yours hardest", () => {
    const mine = ultimateFeel("self"),
      theirs = ultimateFeel("enemy");
    // A live match caps a hit's shake at 80 ms and 0.0025 (game-feel.ts).
    expect(mine.shake).toBeGreaterThan(0.0025);
    expect(mine.shakeMs).toBeGreaterThan(80);
    expect(theirs.shake).toBeGreaterThan(0.0025);
    expect(mine.shake).toBeGreaterThan(theirs.shake);
  });

  it("buzzes the hand only for your own", () => {
    expect(ultimateFeel("self").rumbleMs).toBeGreaterThan(0);
    expect(ultimateFeel("ally").rumbleMs).toBe(0);
    expect(ultimateFeel("enemy").rumbleMs).toBe(0);
  });

  it("flashes short and light, and not at all at Low", () => {
    for (const role of ["self", "ally", "enemy"] as const) {
      const feel = ultimateFeel(role);
      expect(feel.flash).toBeGreaterThan(0);
      expect(feel.flash).toBeLessThanOrEqual(0.25);
      expect(feel.flashMs).toBeLessThanOrEqual(250);
      const low = ultimateFeel(role, false, BATTLE_QUALITY.low.ultimateFlash);
      expect(low.flash).toBe(0);
      expect(low.flashMs).toBe(0);
      // The rest of the moment stays at Low.
      expect(low.shake).toBe(feel.shake);
    }
    expect(BATTLE_QUALITY.high.ultimateFlash).toBe(1);
  });

  it("with Reduce motion: no punch, no shake, no flash (a buzz is Vibration's)", () => {
    for (const role of ["self", "ally", "enemy"] as const) {
      const feel = ultimateFeel(role, true);
      expect(feel.zoom).toBe(1);
      expect(feel.shakeMs).toBe(0);
      expect(feel.shake).toBe(0);
      expect(feel.flash).toBe(0);
    }
    expect(ultimateFeel("self", true).rumbleMs).toBeGreaterThan(0);
  });

  it("eases the punch in and back out, never jumping", () => {
    const feel = ultimateFeel("self");
    expect(ultimateZoomAt(feel, -1)).toBe(1);
    expect(ultimateZoomAt(feel, 0)).toBe(1);
    expect(ultimateZoomAt(feel, feel.zoomMs / 2)).toBeCloseTo(feel.zoom, 5);
    expect(ultimateZoomAt(feel, feel.zoomMs)).toBe(1);
    let last = 1;
    for (let t = 0; t <= feel.zoomMs; t += 10) {
      const z = ultimateZoomAt(feel, t);
      expect(Math.abs(z - last)).toBeLessThan(0.01);
      last = z;
    }
    expect(ultimateZoomAt(ultimateFeel("enemy"), 100)).toBe(1);
  });

  it("times the cut-in's CSS sweep to CUT_IN_MS", () => {
    const css = readFileSync(
      "apps/client/src/themes/poster/ult-cutin.css",
      "utf8",
    );
    const durations = [...css.matchAll(/animation: ult-cutin-[\w-]+ (\d+)ms/g)];
    expect(durations.length).toBeGreaterThanOrEqual(6);
    for (const [, ms] of durations) expect(Number(ms)).toBe(CUT_IN_MS);
    // Two identical copies each, so taking them in turn restarts the sweep.
    for (const name of ["left", "right", "words", "fade"]) {
      const body = (beat: string) =>
        /@keyframes ult-cutin-[\w-]+ \{([\s\S]*?)\n\}/.exec(
          css.slice(css.indexOf(`@keyframes ult-cutin-${name}-${beat}`)),
        )?.[1];
      expect(body("a")).toBeTruthy();
      expect(body("a")).toBe(body("b"));
    }
  });
});
