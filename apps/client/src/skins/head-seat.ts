import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { REDESIGN_HEAD_SHAPE } from "../champion-redesign/head-shape";
import { redesignOf } from "../champion-redesign/registry";
import { PROFILE_HEAD_WIDTH } from "../creature-profile";
import { layerX, outlineBottom, outlineSpan } from "./head-fit";
import { HEAD_ROW_STEP, HEAD_SHAPE, type HeadOutline } from "./head-shape";
import { HEAD } from "./skin-art";

/** How far below its top a skull's middle is taken: about where a band sits. */
const BAND_DEPTH = 12;
const middle = (o: HeadOutline) => {
  const [left, right] = outlineSpan(o, o.top + BAND_DEPTH);
  return (left + right) / 2;
};

/**
 * Whose hats sat forward on today's snouted head: a redesigned skull is round,
 * so in profile they sit on its middle.
 */
const CENTERED: ReadonlySet<CharacterId> = new Set(["terradon"]);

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
  const profile = dir === "left" || dir === "right";
  const widened = profile ? PROFILE_HEAD_WIDTH : 1;
  return {
    cx:
      profile && CENTERED.has(id)
        ? layerX({ side: 1 }, middle(now))
        : seat.cx + (middle(now) - middle(was)) / widened,
    top: seat.top + now.top - was.top,
  };
}

/** How far back a head reaches in profile (it faces left: its right edge). */
function backEdge(o: HeadOutline) {
  let edge = 0;
  for (let y = o.top; y <= outlineBottom(o); y += HEAD_ROW_STEP)
    edge = Math.max(edge, outlineSpan(o, y)[1]);
  return edge;
}
/**
 * Where most of today's heads end behind: the distance of what turns behind
 * the back (SEAL_ACROSS, seal-place.ts) was fitted to these.
 */
const COMMON_BACK_EDGE = 136.5;
/**
 * Whose hood was already deep enough today to lie over that ring, so its own
 * old head is no measure of the room the ring needs.
 */
const DEEP_HOOD: ReadonlySet<CharacterId> = new Set(["duskveil"]);
const fittedEdge = (id: CharacterId) =>
  DEEP_HOOD.has(id) ? COMMON_BACK_EDGE : backEdge(HEAD_SHAPE[id].left);
const grown = new Map<CharacterId, number>();
/**
 * How much further back a redesigned head reaches than the one the ring was
 * fitted to, in rig units (half an art unit): what turns behind the back
 * keeps that much more room, so the head covers no more of it, nor it of the
 * halo over the head (seal-place.ts).
 */
export function headBack(id: CharacterId) {
  if (!redesignOf(id)) return 0;
  let more = grown.get(id);
  if (more === undefined) {
    more =
      Math.max(0, backEdge(REDESIGN_HEAD_SHAPE[id].left) - fittedEdge(id)) / 2;
    grown.set(id, more);
  }
  return more;
}
