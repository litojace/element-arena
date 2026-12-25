import { describe, expect, it } from "vitest";
import { HIGH_FIVE } from "../../apps/client/src/skins/signature/high-five";
import type { G, Pt } from "../../apps/client/src/skins/signature/shapes";

/**
 * High Five leaves as every signature effect does (docs/signature-effects.md,
 * "Three beats"): what is solid sinks whole or fades, never shrinks. Its
 * burst used to end as a gold dot over the paws, and the paws as two stubs.
 */
const GOLD = 0xffd65b;
const FURS = { bear: 0x5eead4, cat: 0xff8fa8 };
/** A cloud's body, and the tones of its lumps. */
const CLOUD = 0xf4f1fb;
const CLOUDS = new Set([CLOUD, 0xd9d3ea, 0xffffff]);
/** Fainter than this it is nearly gone. */
const SEEN = 0.15;

interface Shape {
  tone: number;
  alpha: number;
  wide: number;
  /** Its middle's height: 0 at the fighter's feet, up is negative. */
  y: number;
  kind: "disc" | "outline";
}
function shapesAt(t: number, plain: boolean) {
  const shapes: Shape[] = [];
  let tone = 0,
    alpha = 1;
  const calls: Record<string, (...a: never[]) => void> = {
    fillStyle: (color: number, a = 1) => {
      tone = color;
      alpha = a;
    },
    fillPoints: (pts: Pt[]) => {
      const xs = pts.map((p) => p.x),
        ys = pts.map((p) => p.y),
        wide = Math.max(...xs) - Math.min(...xs),
        y = (Math.max(...ys) + Math.min(...ys)) / 2;
      shapes.push({ tone, alpha, wide, y, kind: "outline" });
    },
    fillEllipse: (_x: number, y: number, wide: number) =>
      shapes.push({ tone, alpha, wide, y, kind: "disc" }),
  };
  const g: G = new Proxy({} as never, {
    get:
      (_t, name: string) =>
      (...a: never[]) => {
        calls[name]?.(...a);
        return g;
      },
  });
  HIGH_FIVE.draw(g, 0, 0, 1, t, 0.375, plain);
  return shapes.filter((s) => s.alpha > SEEN);
}
const widest = (shapes: Shape[]) => Math.max(0, ...shapes.map((s) => s.wide));
/** From the paws at rest to the end, frame by frame. */
const ENDING = Array.from({ length: 90 }, (_, i) => 1.5 + i / 60);

describe.each([
  ["High", false],
  ["Low", true],
] as const)("High Five on %s", (_level, plain) => {
  it("its burst fades at full size, never down to a dot", () => {
    // Up over the paws: the bracelets' beads are gold too.
    const burst = (t: number) =>
        widest(
          shapesAt(t, plain).filter(
            (s) => s.tone === GOLD && s.kind === "outline" && s.y < -40,
          ),
        ),
      full = burst(1.5);
    expect(full).toBeGreaterThan(50);
    for (const t of ENDING) {
      const wide = burst(t);
      if (wide > 0) expect(wide, `${t.toFixed(2)} s`).toBeGreaterThan(50);
    }
  });

  it("its clouds fade as one picture", () => {
    // Two see-through shapes over each other show the lines where they meet.
    for (const t of ENDING.filter((t) => t < HIGH_FIVE.length)) {
      const fading = shapesAt(t, plain).filter(
        (s) => CLOUDS.has(s.tone) && s.alpha < 1,
      );
      const solid = shapesAt(t, plain).some(
        (s) => s.tone === CLOUD && s.alpha === 1,
      );
      if (!solid)
        expect(fading.length, `${t.toFixed(2)} s`).toBeLessThanOrEqual(1);
    }
  });

  it.each(Object.entries(FURS))(
    "the %s's paw keeps its size while it sinks",
    (_who, fur) => {
      const fingertip = (t: number) =>
          widest(
            shapesAt(t, plain).filter(
              (s) => s.tone === fur && s.kind === "disc",
            ),
          ),
        full = fingertip(1.5);
      expect(full).toBeGreaterThan(5);
      for (const t of ENDING) {
        const wide = fingertip(t);
        if (wide > 0)
          expect(wide, `${t.toFixed(2)} s`).toBeGreaterThan(0.98 * full);
      }
    },
  );
});
