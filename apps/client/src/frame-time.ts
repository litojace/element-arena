/**
 * The time a battle frame covers (ms): what really passed since the frame
 * before, for everything in the scene that follows a clock or a server (the
 * camera, where a fighter is drawn, the rigs' and pets' animation clock).
 *
 * Phaser hands `update` a smoothed delta instead, and for the 120 frames
 * after its loop starts, the window gets focus or the page comes back
 * (TimeStep.resetDelta, the "cool down") never more than a 60 fps frame's
 * 16.7 ms, however long the frame took. At 60 fps that changes nothing. On
 * a phone at 30 fps it ran the first four seconds of the first battle, and
 * of every return to the app, at half speed: your own fighter was drawn
 * trailing its real position, the camera eased in slow motion and walk
 * cycles dragged; at 15 fps a quarter speed for eight seconds. (Measured
 * 8 Dec in Chromium with frames forced 67-83 ms apart: Phaser's delta read
 * 16.7 for 120 frames, nine seconds, then 76.7.) And on CI's software
 * renderer, a frame every second or two, a fighter moved to a new spot took
 * 13-15 frames to be drawn there: 18 s at 1.5 s a frame, the 20 s timeout
 * that made `court-apron.spec.ts` fail now and then.
 *
 * A long gap (the loop slept between battles, a frame that hung) counts as
 * `FRAME_MS_MAX`: enough for anything eased to arrive, without throwing an
 * animation clock seconds ahead.
 */
export const FRAME_MS_MAX = 250;

/**
 * `now` and `last` are performance.now() at this frame and the one before
 * (0: there was none); `smoothed` is Phaser's delta, used for the first
 * frame only.
 */
export function frameTime(now: number, last: number, smoothed: number) {
  if (!(last > 0)) return Math.max(0, Math.min(FRAME_MS_MAX, smoothed));
  return Math.max(0, Math.min(FRAME_MS_MAX, now - last));
}
