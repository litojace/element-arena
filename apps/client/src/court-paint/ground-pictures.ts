/**
 * The painted pictures a ground is drawn from, where it has any: a story
 * court's (story/court/) or a painted duel court's (courts/painted/). They
 * load before its paint jobs run and are let go once it is on show.
 */
import { isCourt } from "../arena-courts";
import { COURT_ART } from "../courts";
import {
  dropStoryCourt,
  storyCourtLoaded,
} from "../story/court/court-pictures";
import type { ShownGround } from "./jobs";

/** The duel court on show, if its art is painted pictures. */
const paintedCourtOf = ({ laid, arena }: ShownGround) =>
  laid && isCourt(arena) ? COURT_ART[arena].pictures : undefined;

/** Are they all here (or failed)? Asks for what is missing; ask again next frame. */
export function groundPicturesReady(on: ShownGround) {
  const look = on.spireCourt?.look;
  return look ? storyCourtLoaded(look) : (paintedCourtOf(on)?.ready() ?? true);
}

/** The ground is on show: give their memory back. */
export function dropGroundPictures(on: ShownGround) {
  const look = on.spireCourt?.look;
  if (look) dropStoryCourt(look);
  else paintedCourtOf(on)?.drop();
}
