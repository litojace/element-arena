import { describe, expect, it } from "vitest";
import { fxFor } from "../../apps/client/src/fx-engine";
import {
  krakenArm,
  type ArmPose,
} from "../../apps/client/src/ultimate-fx/kraken-arm";
import { coilLine } from "../../apps/client/src/ultimate-fx/kraken-coils";
import { krakenHold } from "../../apps/client/src/ultimate-fx/kraken-grasp";
import { fakeScene } from "./ultimate-scene";

/** Kraken Grasp's great arm as its catch is thrown, frame by frame. */
describe("the kraken's arm that lets go", () => {
  it("rolls its suckers over as it bends the other way", () => {
    const { graphics, ellipses } = fakeScene(),
      arm: ArmPose = {
        ...{ x: 500, y: 400, toward: 0, long: 140, wide: 16 },
        ...{ rise: Math.PI / 2, bend: 0, sway: 0, sunk: 0 },
      },
      cups = (bend: number) => {
        ellipses.length = 0;
        krakenArm(graphics(), { ...arm, bend }, 0x7b5be0, 1, true);
        // After the tip's round end, down by the root where it hardly moves.
        return ellipses.slice(1, 7).map(([x]) => x!);
      },
      bends = Array.from({ length: 21 }, (_, i) => 1 - i * 0.1),
      seen = bends.map(cups);
    // Over on the other side in the end, and never most of the way at once.
    expect(Math.abs(seen.at(-1)![0]! - seen[0]![0]!)).toBeGreaterThan(14);
    for (let i = 1; i < seen.length; i++)
      for (const [j, x] of seen[i]!.entries())
        expect(Math.abs(x - seen[i - 1]![j]!), `bend ${bends[i]}`).toBeLessThan(
          9,
        );
  });

  it("is as thick as it was while its suckers roll over", () => {
    const { graphics, outlines } = fakeScene(),
      /** How wide each colour laid along its middle is there. */
      bands = (bend: number) => {
        outlines.length = 0;
        krakenArm(
          graphics(),
          {
            ...{ x: 500, y: 400, toward: 0, long: 140, wide: 16 },
            ...{ rise: Math.PI / 2, bend, sway: 0, sunk: 0 },
          },
          0x7b5be0,
          1,
          true,
        );
        // Its ink, its body and its belly.
        return outlines.slice(0, 3).map((o) => {
          const at = 8,
            over = o[at]!,
            under = o[o.length - 1 - at]!;
          return Math.hypot(over.x - under.x, over.y - under.y);
        });
      };
    const bent = bands(1);
    for (const bend of [0.1, 0, -0.1])
      for (const [i, wide] of bands(bend).entries())
        expect(wide, `band ${i} at bend ${bend}`).toBeCloseTo(bent[i]!, 0);
  });

  it("whips its coils off as thick as they were, not as thin hoops", () => {
    const thick = (grip: number) =>
      Math.max(
        ...coilLine({ x: 0, y: 0 }, 0, Math.PI / 2, grip).map((p) => p.half),
      );
    for (const grip of [0.75, 0.5]) expect(thick(grip)).toBe(thick(1));
  });

  it("stands in a hole of its own from the first frame", () => {
    const { scene, ellipses, runFrame } = fakeScene({ held: true }),
      fx = fxFor(scene),
      h = {
        ...{ id: "h", from: { x: 300, y: 300 }, to: { x: 480, y: 320 } },
        color: 0x8a5cff,
      };
    krakenHold(scene, h);
    fx.time += 400;
    krakenHold(scene, h);
    fx.time += 60;
    runFrame(1);
    ellipses.length = 0;
    runFrame(16);
    // Its root is a little aside of whoever it held, and behind them.
    const own = ellipses.filter(
      ([x, y, wide]) =>
        Math.abs(x! - 504) < 6 && Math.abs(y! - 317) < 6 && wide! > 30,
    );
    expect(own.length).toBeGreaterThan(0);
  });
});
