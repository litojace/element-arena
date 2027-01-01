// How far past the 1600 x 900 px it is played on a raid's or a Spire floor's
// camera looks, measured by asking that camera itself on every shape of
// screen. (A duel court's: tests/unit/court-reach.test.ts.)
import { CAMERA_PUSH } from "../../apps/client/src/battle/camera-push";
import { RaidCamera } from "../../apps/client/src/raid-camera";
import { COURT, type Window } from "./windows";

/** Landscape screens, px: phones, tablets, computers, and short wide windows. */
export const SCREENS: readonly (readonly [number, number])[] = [
  [568, 320],
  [667, 375],
  [844, 280],
  [844, 390],
  [852, 393],
  [932, 430],
  [1024, 500],
  [1024, 768],
  [1180, 820],
  [1280, 720],
  [1280, 1024],
  [1376, 1032],
  [1440, 900],
  [1720, 1392],
  [2560, 1080],
  [3440, 1440],
];
/** The boss's bar covers this much of a screen's top (tests/unit/world-art.test.ts). */
const HUD = [0, 40, 64];
/** Where a phone's touch controls sit. */
const SIDES = { left: 180, right: 300 };

/** The world a raid's camera shows at most, a hit's hardest push included. */
export function raidSeen(): Window {
  const [left, right, top, bottom] = COURT;
  const corners = [left, right].flatMap((x) =>
    [top, bottom].map((y) => ({ x, y })),
  );
  const seen: Window = [...COURT];
  const look = (width: number, height: number, view: Seen) => {
    const push = (CAMERA_PUSH.strong * width) / view.zoomX,
      halfW = width / view.zoomX / 2 + push,
      halfH = height / view.zoomY / 2 + push;
    seen[0] = Math.min(seen[0], view.x - halfW);
    seen[1] = Math.max(seen[1], view.x + halfW);
    seen[2] = Math.min(seen[2], view.y - halfH);
    seen[3] = Math.max(seen[3], view.y + halfH);
  };
  for (const [width, height] of SCREENS)
    for (const hud of HUD)
      for (const follow of [false, true])
        for (const raider of corners)
          for (const boss of corners)
            look(
              width,
              height,
              new RaidCamera().update(
                width,
                height,
                hud,
                follow,
                { ...raider, vx: 0, vy: 0 },
                boss,
                "room:1",
                16,
                false,
                follow ? SIDES : undefined,
              ),
            );
  return [
    Math.floor(seen[0]),
    Math.ceil(seen[1]),
    Math.floor(seen[2]),
    Math.ceil(seen[3]),
  ];
}
type Seen = ReturnType<RaidCamera["update"]>;

/**
 * How far a new picture goes above what is seen up there: a quarter more, and
 * at least 150 px (owner, 31 Dec 2026: "mở rộng khúc phía trên bản đồ xíu
 * phòng hờ camera").
 */
export const withSpare = (reach: number) => reach + Math.max(150, reach / 4);
