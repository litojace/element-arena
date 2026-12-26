import { describe, expect, it } from "vitest";
import { CHARACTERS } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { INTERPOLATION } from "../../apps/client/src/networking/interpolation";
import { riverDash } from "../../apps/client/src/skill-fx/tidefin/river-dash";
import { fakeScene } from "./ultimate-scene";

const dash = CHARACTERS.tidefin.skills.find((a) => a.id === "river-dash")!,
  FROM = 200,
  STOPS = FROM + dash.range,
  RUNS = dash.range / dash.speed;

/**
 * River Dash to the right, drawn at the `frames` given (seconds after the
 * cast). He is drawn `late` seconds behind the cast, and walks on at `walks`
 * px a second once he has stopped. Returns how far right each frame's water
 * reaches, where he stood in it, and whether any was drawn.
 */
function dashed(frames: number[], { late = 0, walks = 0 } = {}) {
  const { scene, outlines } = fakeScene(),
    fx = fxFor(scene),
    me = { x: FROM, y: 300 };
  fx.setFighters(new Map([["me", me]]));
  let lasts = 0,
    draw: (k: number) => void = () => undefined;
  riverDash.cast!(
    scene,
    dash,
    FROM,
    300,
    0,
    0x4fc3f7,
    (ms, frame) => {
      lasts = ms / 1000;
      draw = frame;
    },
    fx.follow("me"),
  );
  return frames
    .filter((t) => t <= lasts)
    .map((t) => {
      const ran = Math.max(0, t - late),
        after = Math.max(0, ran - RUNS);
      me.x = FROM + Math.min(ran, RUNS) * dash.speed + after * walks;
      outlines.length = 0;
      draw(t / lasts);
      const xs = outlines.flat().map((p) => p.x);
      return { t, he: me.x, ends: xs.length ? Math.max(...xs) : undefined };
    });
}
const every = (step: number) =>
  Array.from({ length: Math.ceil(1.2 / step) }, (_, i) => i * step);
/** The river's end in the first frame well after he and his wave are still. */
const riverEnd = (drawn: ReturnType<typeof dashed>, at = RUNS + 0.36) =>
  drawn.find(({ t }) => t >= at)!.ends!;

describe("River Dash's river", () => {
  it.each([60, 30, 20, 12])("reaches where he stops, at %i fps", (fps) => {
    expect(riverEnd(dashed(every(1 / fps)))).toBeCloseTo(STOPS, 0);
  });

  it("reaches him past a frame that swallows the end of his run", () => {
    const frames = [
      0,
      0.1,
      0.24,
      0.47,
      ...every(1 / 60).filter((t) => t > 0.48),
    ];
    expect(riverEnd(dashed(frames))).toBeCloseTo(STOPS, 0);
  });

  const { min, max } = INTERPOLATION;
  it.each([min, max])(
    "reaches an opponent drawn %fs behind his cast",
    (late) => {
      for (const fps of [60, 30, 20]) {
        const drawn = dashed(every(1 / fps), { late });
        expect(riverEnd(drawn, RUNS + late + 0.36)).toBeCloseTo(STOPS, 0);
      }
    },
  );

  it("stays there though he walks on", () => {
    const still = riverEnd(dashed(every(1 / 60))),
      walked = riverEnd(dashed(every(1 / 60), { walks: 260 }));
    // A frame's walk at most.
    expect(Math.abs(walked - still)).toBeLessThan(6);
  });

  it.each([0, 0.1])(
    "is dry before it is taken away, drawn %fs late",
    (late) => {
      expect(dashed(every(1 / 60), { late }).at(-1)!.ends).toBeUndefined();
    },
  );
});
