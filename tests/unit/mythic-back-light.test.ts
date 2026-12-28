import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  drawSkinFx,
  type FxContext,
} from "../../apps/client/src/skins/skin-fx";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";

/**
 * What a Mythical wears on its back at Stage III (a Void Knight's rune seal
 * and shards, a Goldmend's halo) stands nearer than the scene behind it, and
 * the scene stands on the ring on the floor. Owner, 27 Dec: in the Void
 * Knight's victory the greatsword covered the halo.
 *
 * Behind the fighter, from far to near: the floor, the scene, the back.
 */
type Layer = FxContext["g"];
type Call = { layer: string; call: string };
/** What sets a pen, and how many of its values aren't its strength. */
const PENS: Record<string, number> = { fillStyle: 1, lineStyle: 2 };
/** A Graphics stand-in that notes each call in `log` as `layer`'s. */
function noting(log: Call[], layer: string): Layer {
  const g: Layer = new Proxy({} as Layer, {
    get:
      (_, method) =>
      (...args: unknown[]) =>
        // Not how strong a line or a fill is: a moment lifts the seal's
        // (seal-lift.test.ts).
        (
          log.push({
            layer,
            call: `${String(method)} ${JSON.stringify(
              args.slice(0, PENS[String(method)]),
            )}`,
          }),
          g
        ),
  });
  return g;
}

const MOMENTS = {
  entrance: { greeting: true },
  victory: { celebrating: true },
  ultimate: { ultimate: true },
} as const;
type Moment = keyof typeof MOMENTS;
const VIEWS = [
  ["facing the camera", Math.PI / 2],
  ["from the side", Math.PI],
  ["facing away", -Math.PI / 2],
] as const;
const LEVELS = [
  ["High", false],
  ["Low", true],
] as const;
/** Moments apart (ms): the ultimates are under a second, the scenes under 3. */
const STEP = 100,
  FRAMES = 28;

/** What each frame of a moment (or of none) draws behind the fighter. */
function framesBehind(
  skin: string,
  stage: number,
  angle: number,
  plain: boolean,
  moment?: Moment,
) {
  const log: Call[] = [],
    wearer = {},
    front = noting([], "front"),
    under = noting(log, "under"),
    haloBehind = noting(log, "halo");
  return Array.from({ length: FRAMES }, (_, i) => {
    log.length = 0;
    drawSkinFx(
      {
        wearer,
        g: front,
        halo: front,
        under,
        haloBehind,
        emit: () => {},
        chance: () => false,
        x: 200,
        y: 174,
        headX: 200,
        headY: 120,
        sc: 1,
        now: 10_000 + i * STEP,
        dt: STEP / 1000,
        angle,
        moving: false,
        dashing: false,
        hurt: false,
        defeated: false,
        greeting: false,
        celebrating: false,
        knockedOut: false,
        ultimate: false,
        ambient: !plain,
        plain,
        ...(moment && i === 0 ? MOMENTS[moment] : {}),
      },
      SKIN_ART[skin],
      stage,
    );
    return [...log];
  });
}
const wearing = (collection: string) =>
  CHAMPION_SKINS.filter((s) => s.collection === collection).map((s) => s.id);

describe.each(LEVELS)("behind a Mythical at Stage III, on %s", (_, plain) => {
  beforeEach(() => void vi.spyOn(Math, "random").mockReturnValue(0.5));
  afterEach(() => vi.restoreAllMocks());

  describe.each(VIEWS)("%s", (_view, angle) => {
    it.each(wearing("void"))(
      "%s: its scenes stand on the rune circle, behind the seal and shards",
      (skin) => {
        // Stage II has the rune circle and nothing on its back.
        const floor = framesBehind(skin, 2, angle, plain),
          rest = framesBehind(skin, 3, angle, plain);
        for (const moment of Object.keys(MOMENTS) as Moment[]) {
          let drew = 0;
          framesBehind(skin, 3, angle, plain, moment).forEach((frame, i) => {
            const circle = floor[i].length,
              back = rest[i].slice(circle);
            expect(frame.slice(0, circle)).toEqual(floor[i]);
            expect(
              frame.slice(frame.length - back.length),
              `${moment}, ${i * STEP} ms`,
            ).toEqual(back);
            drew += frame.length - rest[i].length;
          });
          expect(drew, moment).toBeGreaterThan(0);
        }
      },
    );

    it.each(wearing("goldmend"))(
      "%s: its scenes stand behind its halo",
      (skin) => {
        for (const moment of Object.keys(MOMENTS) as Moment[]) {
          const frames = framesBehind(skin, 3, angle, plain, moment);
          frames.forEach((frame, i) => {
            const halo = frame.findIndex((c) => c.layer === "halo");
            if (halo >= 0)
              expect(
                frame.slice(halo).filter((c) => c.layer !== "halo"),
                `${moment}, ${i * STEP} ms`,
              ).toEqual([]);
          });
          expect(frames.flat().some((c) => c.layer === "halo")).toBe(true);
        }
      },
    );
  });
});
