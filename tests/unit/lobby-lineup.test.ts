import { describe, expect, it } from "vitest";
import {
  inviteMarkup,
  lineup,
  slotMarkup,
} from "../../apps/client/src/lobby-screen";

// The party on the Lobby's stage stands in one row (owner, 4 Dec 2026,
// "kiểu 1"): you or your leader in the middle, the others filling right,
// left, right, and one INVITE at the open end until the party is full.
describe("lineup", () => {
  it("alone: you, and the invite beside you", () => {
    expect(lineup(1)).toEqual(["fighter", "invite"]);
    expect(lineup(0)).toEqual(["fighter", "invite"]);
  });
  it("two: the invite on the open left, the friend on your right", () => {
    expect(lineup(2)).toEqual(["invite", "fighter", 0]);
  });
  it("three: a friend on each side, the invite at the right end", () => {
    expect(lineup(3)).toEqual([1, "fighter", 0, "invite"]);
  });
  it("four: full, no invite", () => {
    expect(lineup(4)).toEqual([1, "fighter", 0, 2]);
    expect(lineup(5)).toEqual([1, "fighter", 0, 2]);
  });
  it("puts everyone once, the middle one in the middle", () => {
    for (const n of [1, 2, 3, 4]) {
      const row = lineup(n);
      expect(new Set(row).size).toBe(row.length);
      const shown = Math.min(n, 4);
      expect(row.filter((p) => p !== "invite")).toHaveLength(shown);
      if (n >= 3) expect(row[1]).toBe("fighter");
    }
  });
});

describe("the seats", () => {
  it("an empty seat draws nothing: the one invite stands apart", () => {
    expect(slotMarkup(undefined)).toBe("");
    expect(inviteMarkup()).toContain('data-lobby-action="invite"');
  });
});
