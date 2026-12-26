import { describe, expect, it } from "vitest";
import {
  BREAK_GAP,
  breakSpots,
  CameraSubject,
} from "../../apps/client/src/battle/camera-subject";

describe("who the PvP camera frames", () => {
  it("keeps the fighter it followed in play once the round ends (owner, 16 Dec 2026)", () => {
    const subject = new CameraSubject();
    expect(subject.pick("ROOM:1:me", "playing", "me")).toBe("me");
    // The round's end, the match's end and a pause keep that fighter; the
    // camera used to lose it and ease out to the court's middle.
    expect(subject.pick("ROOM:1:me", "intermission", undefined)).toBe("me");
    expect(subject.pick("ROOM:1:me", "finished", undefined)).toBe("me");
    expect(subject.pick("ROOM:1:me", "paused", undefined)).toBe("me");
  });

  it("keeps the fighter you spectate when the round ends with you down", () => {
    const subject = new CameraSubject();
    subject.pick("ROOM:2:me", "playing", "me");
    // Knocked out: the camera follows your partner.
    subject.pick("ROOM:2:me", "playing", "ally");
    expect(subject.pick("ROOM:2:me", "intermission", undefined)).toBe("ally");
  });

  it("keeps the last fighter when a play frame has none (the knockout's frame)", () => {
    const subject = new CameraSubject();
    subject.pick("ROOM:1:me", "playing", "me");
    expect(subject.pick("ROOM:1:me", "playing", undefined)).toBe("me");
    expect(subject.pick("ROOM:1:me", "intermission", undefined)).toBe("me");
  });

  it("frames nobody after play when play framed nobody (a computer's whole-court view)", () => {
    const subject = new CameraSubject();
    subject.pick("ROOM:1:me", "playing", undefined);
    expect(
      subject.pick("ROOM:1:me", "intermission", undefined),
    ).toBeUndefined();
  });

  it("starts again in a new round or room, and before play", () => {
    const subject = new CameraSubject();
    subject.pick("ROOM:1:me", "playing", "me");
    expect(subject.pick("ROOM:2:me", "countdown", undefined)).toBeUndefined();
    expect(
      subject.pick("ROOM:2:me", "intermission", undefined),
    ).toBeUndefined();
    subject.pick("OTHER:1:me", "playing", "me");
    expect(subject.pick("OTHER:1:me", "lobby", undefined)).toBeUndefined();
  });
});

describe("where your fighter stands in a round's break", () => {
  // A 390 px arena: the words from 150 to 240, the score down to 40.
  const base = {
    words: { top: 150, bottom: 240 },
    hudBottom: 40,
    plateAbove: 70,
    bodyAbove: 40,
    feetBelow: 10,
    height: 390,
  };
  it("prefers under the words with the plate, then above the banner", () => {
    const [under, over] = breakSpots(base);
    expect(under * 390 - 70).toBeCloseTo(240 + BREAK_GAP, 6);
    expect(over * 390 + 10).toBeCloseTo(150 - BREAK_GAP, 6);
  });
  it("offers the fighter alone (plate faded) when the plate fits nowhere", () => {
    const spots = breakSpots({ ...base, plateAbove: 140, hudBottom: 80 });
    // Under with the plate: 240 + 10 + 140 + 10 > 390; over: 130 - 140 < 90.
    expect(spots.map((s) => Math.round(s * 390))).toEqual([290, 130]);
  });
  it("keeps the words clear last of all, even under the score", () => {
    // Nothing fits under the words or between them and the score: above
    // the words all the same (feet at 70 - 10 - 10).
    const spots = breakSpots({ ...base, words: { top: 70, bottom: 370 } });
    expect(spots.map((s) => Math.round(s * 390))).toEqual([50]);
  });
});
