import { describe, expect, it } from "vitest";
import {
  AFTER_PLAY_LIFT,
  afterPlayLift,
  BREAK_GAP,
  CameraSubject,
  FEET_ROOM,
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

describe("your fighter under the break's words", () => {
  it("stands so the plate's top is just under the words", () => {
    // 390 px tall: the words end at 240, the plate's top is 70 px above the feet.
    const lift = afterPlayLift(240, 70, 390);
    const feet = (0.5 + lift) * 390;
    expect(feet - 70).toBeCloseTo(240 + BREAK_GAP, 6);
  });
  it("keeps the feet on screen when the words reach low (rites)", () => {
    expect(afterPlayLift(370, 70, 390)).toBeCloseTo(0.5 - FEET_ROOM, 6);
  });
  it("falls back to a fixed lift when nothing was measured", () => {
    expect(afterPlayLift(undefined, 70, 390)).toBe(AFTER_PLAY_LIFT);
    expect(afterPlayLift(240, undefined, 390)).toBe(AFTER_PLAY_LIFT);
  });
});
