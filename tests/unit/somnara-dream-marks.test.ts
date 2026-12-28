import { describe, expect, it } from "vitest";
import type { Snapshot } from "../../packages/shared/src/index";
import {
  DREAM_MARK_GOES,
  DreamMarks,
  callNow,
  plaqueNow,
} from "../../apps/client/src/battle/somnara-dream-marks";

const FRAME = 1 / 60;
const dream = { id: 7, dreamerId: "me", step: 2, length: 3 };
const view = { id: 7, runes: ["star", "moon", "circle"], full: true };
/** A call made just before the code was solved: it runs 3 s more. */
const call = { id: 1, playerId: "me", rune: "circle", step: 2, until: 13 };
/** The Cloud Deck at `time`, with the dream still on or solved. */
const deck = (time: number, raid: object = {}, raidDream?: object) =>
  ({
    time,
    raid: { warnings: [], runeCalls: [call], ...raid },
    raidDream,
  }) as unknown as Snapshot;
const dreaming = deck(10, { dream }, view);
/** What is left of a mark, frame by frame, from the frame it is over. */
const goes = (left: (t: number) => number | undefined) => {
  const seen: number[] = [];
  for (let t = FRAME; t < DREAM_MARK_GOES * 2; t += FRAME)
    seen.push(left(t) ?? 0);
  return seen;
};
function expectSoft(seen: number[]) {
  expect(seen.at(-1)).toBe(0);
  let was = 1;
  for (const now of seen) {
    expect(now).toBeLessThanOrEqual(was);
    expect(was - now).toBeLessThan(0.15);
    was = now;
  }
}

describe("what a dream shows over the raiders' heads", () => {
  it("fades the Dreamer's plaque once the code is solved, never in one frame", () => {
    const marks = new DreamMarks();
    expect(marks.followPlaque(dreaming, 50)).toMatchObject({
      it: { playerId: "me", runes: ["star", "moon", "circle"] },
      left: 1,
    });
    expectSoft(goes((t) => marks.followPlaque(deck(10 + t), 50 + t)?.left));
  });
  it("fades the last call as Snoozaku wakes, long before it runs out", () => {
    const marks = new DreamMarks();
    expect(marks.followCall(dreaming, "me", 50)).toMatchObject({
      it: "circle",
      left: 1,
    });
    expectSoft(goes((t) => marks.followCall(deck(10 + t), "me", 50 + t)?.left));
    expect(call.until).toBeGreaterThan(10 + DREAM_MARK_GOES * 2);
  });
  it("fades the pad called last with it, and lights no other", () => {
    const marks = new DreamMarks();
    expect(marks.followPad(dreaming, "circle", 50)).toBe(1);
    expect(marks.followPad(dreaming, "star", 50)).toBe(0);
    expectSoft(goes((t) => marks.followPad(deck(10 + t), "circle", 50 + t)));
  });
  it("lights the next pad at once while the one before it fades", () => {
    const marks = new DreamMarks(),
      next = { ...call, id: 2, playerId: "p2", rune: "wave" },
      after = deck(10.1, { dream, runeCalls: [call, next] }, view);
    marks.followPad(dreaming, "circle", 50);
    expect(marks.followPad(after, "wave", 50.1)).toBe(1);
    const left = marks.followPad(after, "circle", 50.1);
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThan(1);
  });
  it("goes even when the fight ends in a dream, and its time stands still", () => {
    const marks = new DreamMarks();
    marks.followPlaque(dreaming, 50);
    expectSoft(goes((t) => marks.followPlaque(deck(10), 50 + t)?.left));
  });
  it("keeps a Dream Tide's call, which has no dream", () => {
    const tide = { runeCalls: [{ ...call, step: -1 }] };
    expect(callNow(deck(10, tide), "me")).toBe("circle");
    expect(callNow(deck(13, tide), "me")).toBeUndefined();
    expect(callNow(deck(10, tide), "p2")).toBeUndefined();
  });
  it("puts the second Dreamer's plaque over them, their partner's runes hidden", () => {
    const twin = { dream: { ...dream, partnerId: "p2" } };
    expect(plaqueNow(deck(10, twin, { ...view, hidden: [0, 2] }))).toEqual({
      playerId: "p2",
      runes: ["hidden", "moon", "hidden"],
      backwards: false,
    });
    expect(plaqueNow(deck(10, twin, { ...view, hidden: [1] }))?.playerId).toBe(
      "me",
    );
  });
  it("puts a Dream Tide's one rune over its Seer", () => {
    const tide = { warnings: [{ kind: "dream-tide", id: 9, targetId: "p2" }] };
    expect(
      plaqueNow(deck(10, tide, { id: 9, runes: ["moon"], tide: true })),
    ).toEqual({ playerId: "p2", runes: ["moon"], backwards: false });
  });
});
