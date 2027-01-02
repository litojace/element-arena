/**
 * Move `param` to `to`, there (95%) in `seconds`, from wherever it is: a
 * curve that starts at the value of the moment, so a change that comes
 * before the last one ended never jumps.
 */
export function glide(
  param: AudioParam,
  to: number,
  now: number,
  seconds: number,
) {
  param.cancelScheduledValues(now);
  param.setTargetAtTime(to, now, Math.max(0.01, seconds / 3));
}
