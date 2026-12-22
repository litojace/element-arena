import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { REDESIGN_HEAD_SHAPE } from "../champion-redesign/head-shape";
import { redesignOf } from "../champion-redesign/registry";
import { PROFILE_HEAD_WIDTH } from "../creature-profile";
import { outlineSpan } from "./head-fit";
import { HEAD_SHAPE, type HeadOutline } from "./head-shape";
import { HEAD } from "./skin-art";

/** How far below its top a skull's middle is taken: about where a band sits. */
const BAND_DEPTH = 12;
const middle = (o: HeadOutline) => {
  const [left, right] = outlineSpan(o, o.top + BAND_DEPTH);
  return (left + right) / 2;
};

/**
 * Where a champion's head sits as it is drawn now, for what is worn on it: the
 * spot fitted to today's head (HEAD), moved as far as a redesigned skull's top
 * and middle moved.
 */
export function headSeat(id: CharacterId, dir: Facing) {
  const seat = HEAD[id][dir];
  if (!redesignOf(id)) return seat;
  const was = HEAD_SHAPE[id][dir],
    now = REDESIGN_HEAD_SHAPE[id][dir];
  // Outlines are measured in the finished picture, seats drawn before it
  // widens a head in profile.
  const widened = dir === "left" || dir === "right" ? PROFILE_HEAD_WIDTH : 1;
  return {
    cx: seat.cx + (middle(now) - middle(was)) / widened,
    top: seat.top + now.top - was.top,
  };
}
