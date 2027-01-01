/*
 * The Plaza's shared layout under the names the scene's drawing code uses
 * (the prototype's: W, SQ, STAGE…), plus the ground picture's margin and
 * the stage's and catwalk's bulb spots. All fixed: read by the scene
 * (plaza-scene.ts) and the ground's own picture (plaza-painted.ts).
 */
import {
  PLAZA,
  PLAZA_BOARD,
  PLAZA_CAFE,
  PLAZA_FOUNTAIN,
  PLAZA_GATE,
  PLAZA_HURDLE_SEGMENTS,
  PLAZA_LEADER,
  PLAZA_LED,
  PLAZA_PADS,
  PLAZA_PHOTO,
  PLAZA_PITCH,
  PLAZA_POND,
  PLAZA_SQUARE,
  PLAZA_STAGE,
  PLAZA_TRACK,
  PLAZA_WALK,
  onRunway,
  plazaClear,
  trackPoint,
} from "../../../../packages/shared/src/plaza";
import { PLAZA_MARGIN } from "./plaza-surround";
import type { Pt } from "./plaza-scene-types";

/* ---------- the shared layout, under the prototype's names ---------- */
export const W = PLAZA.width,
  H = PLAZA.height;
export const SQ = PLAZA_SQUARE,
  FOUNT = PLAZA_FOUNTAIN,
  STAGE = PLAZA_STAGE,
  WALK = PLAZA_WALK,
  LED = PLAZA_LED,
  PITCH = PLAZA_PITCH,
  TRACK = PLAZA_TRACK,
  POND = PLAZA_POND,
  GATE = PLAZA_GATE,
  PADS = PLAZA_PADS,
  PHOTO = PLAZA_PHOTO,
  CAFE = PLAZA_CAFE,
  BOARD = PLAZA_BOARD,
  LEADER = PLAZA_LEADER;
export const HSEG = PLAZA_HURDLE_SEGMENTS;
export const trackPt = trackPoint,
  clear = plazaClear;
export const inRunway = (p: Pt) => onRunway(p.x, p.y);

/** The stage front's bulbs (none across the catwalk's mouth) and the
 * catwalk's (starting below the stage's front band and its steps). */
export const STAGE_BULBS: [number, number][] = [],
  WALK_BULBS: [number, number][] = [];
for (let x = STAGE.x0 + 14; x < STAGE.x1; x += 26)
  if (x < WALK.x0 - 8 || x > WALK.x1 + 8) STAGE_BULBS.push([x, STAGE.y1 + 9]);
// (The first pair sits level with the stage front's bulbs, filling the
// catwalk's mouth, one each side: owner's call.)
for (let y = STAGE.y1 + 10; y < WALK.y1 - 4; y += 24)
  for (const x of [WALK.x0 + 8, WALK.x1 - 8]) WALK_BULBS.push([x, y]);
/**
 * One meadow: the Plaza's ground and the world around it (the river's
 * banks, the woods, the fields: plaza-surround*.ts) are painted as one
 * picture, PLAZA_MARGIN past each edge, so there is no seam where a
 * separate picture would meet it. World (0, 0) is at (GM, GM) in it.
 */
export const GM = PLAZA_MARGIN,
  GW = W + 2 * GM,
  GH = H + 2 * GM;
