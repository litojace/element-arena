import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GLOOMSHADE } from "../../packages/shared/src/raid";
import { handsBoardShown } from "../../apps/client/src/boss-skills/inkpurr/hands";
import { violetNight } from "../../apps/client/src/courts/violet-yard";
import { paintIllustratedRaidFloor } from "../../apps/client/src/raid-arena-art";
import { installRecordingDocument, recordingContext } from "./canvas-recorder";

/*
 * Inkpurr's yard is laid in uneven slabs. Grasping Hands' straight board,
 * painted under every fight, cut through them and read as seams: the board
 * now comes with the attack alone.
 */
describe("Inkpurr's yard", () => {
  const log: string[] = [];
  let undo = () => {};
  beforeEach(() => {
    log.length = 0;
    undo = installRecordingDocument(log);
    // The yard's pictures have not arrived: its plain stone is painted.
    vi.stubGlobal("HTMLImageElement", class {});
  });
  afterEach(() => {
    undo();
    vi.unstubAllGlobals();
  });

  const WIDE = 1600 / GLOOMSHADE.hands.cols;
  /** Lines and boxes that start on an inner upright of the board. */
  const onTheBoard = () =>
    log.filter((call) => {
      const [, x] = /^(?:moveTo|fillRect)\(([-\d.]+),/.exec(call) ?? [];
      return x !== undefined && Number(x) > 0 && Number(x) % WIDE === 0;
    });

  it("has no straight board under a calm fight", () => {
    paintIllustratedRaidFloor(recordingContext(log), "lantern-yard");
    expect(log.length).toBeGreaterThan(5);
    expect(onTheBoard()).toEqual([]);
  });

  it("has none in the Spire's violet night either", () => {
    violetNight(recordingContext(log));
    expect(log.length).toBeGreaterThan(1000);
    expect(onTheBoard()).toEqual([]);
  });

  it("gets its board as the hands are called: faded in, whole early on", () => {
    const { delay, shiftAt } = GLOOMSHADE.hands,
      called = { kind: "hands", at: 10 + delay } as Parameters<
        typeof handsBoardShown
      >[0];
    expect(handsBoardShown(called, 10)).toBe(0);
    expect(handsBoardShown(called, 10.05)).toBeGreaterThan(0);
    expect(handsBoardShown(called, 10.05)).toBeLessThan(0.5);
    // Whole with nine tenths of a second and more left to step off a tile,
    // and long before the board may turn over.
    expect(handsBoardShown(called, 10.2)).toBe(1);
    expect(shiftAt).toBeGreaterThan(0.2);
  });
});
