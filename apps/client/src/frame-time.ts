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

/**
 * The most a menu fighter's first frame after its loop wakes counts (ms).
 * Phaser hands that frame the whole time the loop slept (under a full
 * panel, off screen, the app in the background): it counts as one short
 * frame, so the fighter carries on from the pose it stopped in.
 */
export const WAKE_FRAME_MS_MAX = 50;

/**
 * The time a frame of a menu fighter covers (ms): the Lobby's fighters and
 * the Shop's, Wardrobe's and roster's stage (shop-preview.ts). `delta` is
 * the time since the frame before (that loop runs with Phaser's smoothing
 * off, so it is the real time); `woke`: the loop slept until this frame.
 *
 * Every frame used to count 50 ms at most, so under 20 frames a second all
 * the stage plays ran in slow motion: a friend's 3.5 s greeting in the
 * Lobby took 70 frames however long they were, 5.5 s at a quarter of the
 * CPU's speed and 11.5 s at an eighth (measured 10 Dec), past the 10 s
 * `lobby-party-entrance.spec.ts` gives it on CI's software renderer. Now a
 * frame covers what really passed, up to the battle's `FRAME_MS_MAX`.
 */
export function previewFrameTime(delta: number, woke: boolean) {
  return Math.max(0, Math.min(woke ? WAKE_FRAME_MS_MAX : FRAME_MS_MAX, delta));
}
