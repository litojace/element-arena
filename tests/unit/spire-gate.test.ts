import { describe, expect, it } from "vitest";
import {
  SPIRE_FREE_TOP,
  SPIRE_GATE_BOSS,
  pastSpireGate,
  spireGateCeiling,
  stoppedAtSpireGate,
} from "../../packages/shared/src/spire-gate";
import { spireStartFrom } from "../../packages/shared/src/spire";

// Floors 1 to 4 are open to everyone; the rest needs Cragmuff beaten, in its raid or
// in the story.
describe("the Spire's gate", () => {
  const member = (clears: Record<string, number>, highestFloor = 0) => ({
    checkpoint: Math.max(1, highestFloor - 1),
    highestFloor,
    clears,
  });
  const past = { [SPIRE_GATE_BOSS]: 1 };
  it("is Cragmuff, after floor 4", () => {
    expect([SPIRE_GATE_BOSS, SPIRE_FREE_TOP]).toEqual(["grumblecrag", 4]);
    expect(pastSpireGate({ clears: past })).toBe(true);
    // Another raid's clear is not this one.
    expect(pastSpireGate({ clears: { tidewyrm: 3 } })).toBe(false);
    expect(pastSpireGate({})).toBe(false);
  });
  it("opens to a story win too, which stays no clear", () => {
    expect(pastSpireGate({ story: [SPIRE_GATE_BOSS] })).toBe(true);
    expect(pastSpireGate({ story: ["tidewyrm"] })).toBe(false);
    const reader = { ...member({}, 12), story: [SPIRE_GATE_BOSS] };
    expect(spireStartFrom([reader], 2)).toMatchObject({ ok: true });
  });
  it("stops the whole party at floor 4 while one of them hasn't cleared it", () => {
    expect(spireGateCeiling([{ clears: past }, { clears: {} }])).toBe(4);
    expect(spireGateCeiling([{ clears: past }])).toBe(Infinity);
  });
  it("refuses a later zone, which starts above the open floors", () => {
    expect(spireStartFrom([member({}, 12)], 2)).toMatchObject({ ok: false });
    expect(spireStartFrom([member(past, 12)], 2)).toMatchObject({ ok: true });
  });
  it("knows a climb it ended from one the party lost", () => {
    expect(stoppedAtSpireGate({ best: 4, ceiling: 4 })).toBe(true);
    expect(stoppedAtSpireGate({ best: 3, ceiling: 4 })).toBe(false);
    expect(stoppedAtSpireGate({ best: 4, ceiling: 10 })).toBe(false);
  });
});
