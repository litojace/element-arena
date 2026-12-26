/**
 * Fade something in paced by the frames drawn rather than by the clock
 * (lobby-screen.ts: your fighter's arrival, and its live rig coming in
 * over the still artwork). On a slow phone a frame can take 100–250 ms, so
 * a 0.22 s CSS transition was over in one or two frames and the fighter
 * seemed to blink in (owner, 24 Nov 2026). Each frame moves at most
 * 1/`frames` of the way, so the fade always shows; on a quick device it
 * takes `ms`. Eased out: quick to show, soft to land. Opacity only.
 */
export function fadeInByFrames(options: {
  ms: number;
  frames: number;
  /** Draw this opacity ("0" to "1"). */
  apply: (opacity: string) => void;
  /** Still wanted? When not, the fade stops where it is. */
  live: () => boolean;
  /**
   * At the end, once no longer live, or when stopped: show it whole, as it
   * is drawn without the fade (called once).
   */
  done: () => void;
}): () => void {
  const { ms, frames, apply, live } = options;
  let shown = 0;
  let last: number | undefined;
  let frame = 0;
  let over = false;
  const done = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(frame);
    options.done();
  };
  apply("0");
  const step = (now: number) => {
    if (!live()) return done();
    // The first frame only starts the clock: it is often the long one.
    if (last !== undefined)
      shown = Math.min(1, shown + Math.min((now - last) / ms, 1 / frames));
    last = now;
    if (shown >= 1) return done();
    apply((1 - (1 - shown) ** 3).toFixed(3));
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  /** Stop now: the element is shown whole (done). */
  return done;
}
