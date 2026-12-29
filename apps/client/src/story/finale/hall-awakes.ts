/**
 * The end of First Tussle, once you have sounded the eighth note (docs/
 * story/finale.md, "T5"): the shot stays on the touch, then goes out with
 * the note's rings until all eight lights of the root court are in it, for
 * a moment, before panel 17 opens. The room rings on for longer than this
 * (FIRST_TUSSLE.note), so its results never show first.
 */
import type { CourtSpan } from "../../raid-camera";

/** Seconds from the press: on the touch, going out, and the whole hall. */
export const HALL_AWAKES = { hold: 0.6, out: 1.2, seen: 0.45 };
export const HALL_AWAKE_SECONDS =
  HALL_AWAKES.hold + HALL_AWAKES.out + HALL_AWAKES.seen;

/** What the view of the whole hall holds past the court (world px): both arches' tops and the near root. */
export const HALL_SPAN: CourtSpan = { above: 200, below: 130 };
