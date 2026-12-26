import { describe, expect, it } from "vitest";
import { Footwork, type Going } from "../../apps/client/src/animation/footwork";

const FPS = 60;
const walk = (more: Partial<Going> = {}): Going => ({
  angle: 0,
  moveAngle: Math.PI,
  walks: true,
  pace: 7,
  heavy: false,
  lateral: true,
  ...more,
});
/** The feet, frame by frame, for `seconds`. */
const go = (feet: Footwork, going: Going, seconds: number) =>
  Array.from({ length: Math.round(seconds * FPS) }, () =>
    feet.step(1 / FPS, going),
  );

describe("footwork", () => {
  it("leaves a walk that goes as it faces, and a stand, alone", () => {
    for (const going of [
      walk({ moveAngle: 0 }),
      walk({ moveAngle: 1 }),
      walk({ moveAngle: undefined }),
      walk({ walks: false }),
    ])
      expect(go(new Footwork(), going, 1).every((f) => !f)).toBe(true);
  });

  it("lifts each foot as it goes back, and plants it as it comes forward", () => {
    // A positive turn takes a foot back (the leg hangs from the hip).
    const steps = go(new Footwork(), walk(), 1).slice(12);
    for (const leg of ["legL", "legR"] as const)
      for (let i = 1; i < steps.length; i++) {
        const [was, is] = [steps[i - 1]![leg], steps[i]![leg]];
        if (was.lift > 0.5 && is.lift > 0.5)
          expect(is.turn).toBeGreaterThan(was.turn);
        if (!was.lift && !is.lift) expect(is.turn).toBeLessThan(was.turn);
      }
  });

  it("keeps one foot on the floor", () => {
    for (const heavy of [false, true])
      for (const moveAngle of [Math.PI, Math.PI / 2])
        for (const f of go(new Footwork(), walk({ heavy, moveAngle }), 1))
          expect(Math.min(f!.legL.lift, f!.legR.lift)).toBe(0);
  });

  it("leans to the foe backing away, not going round", () => {
    const lean = (moveAngle: number) =>
      go(new Footwork(), walk({ moveAngle }), 1).at(-1)!.lean;
    expect(lean(Math.PI)).toBeGreaterThan(0);
    expect(lean(Math.PI / 2)).toBe(0);
  });

  it("takes no step back while a hit pushes the body away", () => {
    // Pushed, a body walks nowhere: arena-scene.ts gives it no speed.
    const feet = new Footwork(),
      pushed = walk({ walks: false, moveAngle: undefined });
    expect(go(feet, pushed, 0.3).every((f) => !f)).toBe(true);
    // Hit while it backed off: its feet settle, and stay down.
    go(feet, walk(), 0.3);
    expect(go(feet, pushed, 0.3).at(-1)?.share ?? 0).toBe(0);
  });

  it("comes and goes over a tenth of a second, never at once", () => {
    const feet = new Footwork(),
      share = (going: Going, seconds: number) =>
        go(feet, going, seconds).map((f) => f?.share ?? 0),
      shares = [
        0,
        ...share(walk(), 0.3),
        ...share(walk({ moveAngle: Math.PI / 2 }), 0.3),
        ...share(walk({ moveAngle: 0 }), 0.3),
      ];
    for (let i = 1; i < shares.length; i++)
      expect(Math.abs(shares[i]! - shares[i - 1]!)).toBeLessThanOrEqual(0.2);
    expect(shares[Math.round(0.12 * FPS)]).toBe(1);
    expect(shares.at(-1)).toBe(0);
  });
});
