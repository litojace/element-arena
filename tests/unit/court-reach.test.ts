import { openSync, readSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RULES } from "@arena/shared";
import { CAMERA_PUSH } from "../../apps/client/src/battle/camera-push";
import {
  COURT_APRON,
  COURT_BEYOND,
  STANDS,
  SURROUND_DENSITY,
} from "../../apps/client/src/court-frame";
import { COURT_ART } from "../../apps/client/src/courts/index";
import { surroundRect, type CourtId } from "../../apps/client/src/arena-courts";
import { FollowCamera } from "../../apps/client/src/follow-camera";
import { PAINTED_DIR, isModeled } from "../../scripts/court-blender/inputs";

/*
 * Room for the camera above a court (owner, 31 Dec 2026: "mở rộng khúc phía
 * trên bản đồ xíu phòng hờ camera"; docs/modeled-courts.md, "Room for the
 * camera"). A modeled court is painted past the highest a view can see, with
 * room to spare; the courts still painted by code reach that height exactly
 * and get the room when they are modeled.
 */
const SCREENS = [
  [568, 320],
  [667, 375],
  [844, 390],
  [852, 393],
  [932, 430],
  [1024, 768],
  [1376, 1032],
  [1440, 900],
  [2560, 1080],
];
const COURTS = Object.keys(COURT_ART) as CourtId[];

/** The highest a follow camera's view reaches above the court, a push included. */
function highest(width: number, height: number) {
  let top = 0;
  // In play under the badge, and after a round, when the fighter may stand
  // low on the screen (`spots`).
  for (const spots of [undefined, [0.5, 0.7, 0.9]]) {
    const view = new FollowCamera().update(
      width,
      height,
      true,
      { x: 800, y: 0, vx: 0, vy: -400, spots },
      "room:1",
      16,
      false,
      STANDS,
      undefined,
      COURT_APRON,
      400,
      COURT_BEYOND,
      { left: 180, right: 300 },
    );
    const seen = -(view.y - height / view.zoomY / 2);
    const push = CAMERA_PUSH.strong * Math.min(RULES.width, width / view.zoomX);
    top = Math.max(top, seen + push);
  }
  return top;
}
const REACH = Math.max(...SCREENS.map(([w, h]) => highest(w, h)));
/** A quarter more than the reach, and at least 150 px. */
const NEEDED = REACH + Math.max(150, REACH / 4);

/** A lossy or lossless WebP's size, from its header. */
function webpSize(path: string) {
  const b = Buffer.alloc(30);
  readSync(openSync(path, "r"), b, 0, 30, 0);
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8X")
    return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (kind === "VP8L") {
    const bits = b.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

describe("the world above a court", () => {
  it("ends at the camera's limit plus its hardest push", () => {
    expect(REACH).toBeGreaterThan(STANDS + COURT_BEYOND);
    expect(REACH).toBeLessThanOrEqual(
      STANDS + COURT_BEYOND + CAMERA_PUSH.strong * RULES.width,
    );
  });

  it.each(COURTS)("%s is painted as far as a view goes", (court) => {
    expect(-surroundRect(court).y).toBeGreaterThanOrEqual(
      STANDS + COURT_BEYOND,
    );
  });

  it.each(COURTS.filter(isModeled))("%s has room to spare", (court) => {
    const r = surroundRect(court);
    expect(-r.y).toBeGreaterThanOrEqual(NEEDED);
    // The picture is of all of it, not a smaller one stretched over it.
    expect(webpSize(`${PAINTED_DIR}${court}-around.webp`)).toEqual([
      r.w * SURROUND_DENSITY,
      r.h * SURROUND_DENSITY,
    ]);
  });
});
