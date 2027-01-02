/** Golden Hour as the Lobby tells it (golden-tag.ts, golden-info.ts). */
import {
  GOLDEN_HOUR,
  goldenHour,
} from "../../../../packages/shared/src/golden-hour";

/** Time left as h:mm (whole minutes, rounded up). */
export function goldenClock(ms: number) {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

/**
 * On, or about to be: `left` ms to its end or its start, `start` when this
 * one starts. Nothing more than a few hours before it.
 */
export function goldenNow(now: number) {
  const { on, endsAt, nextAt } = goldenHour(now);
  const left = (on ? endsAt! : nextAt!) - now;
  if (!on && left > GOLDEN_HOUR.soonHours * 3_600_000) return;
  const hours = GOLDEN_HOUR.end - GOLDEN_HOUR.start;
  return { on, left, start: on ? endsAt! - hours * 3_600_000 : nextAt! };
}
