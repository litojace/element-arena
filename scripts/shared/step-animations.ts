/**
 * For clips filmed on a stepped clock: run it in the page
 * (`page.evaluate(installAnimationSteps)`), then call
 * `window.__stepAnimations(ms)` each frame, and the page's CSS animations
 * follow the steps instead of real time. One that starts while filming begins
 * at 0: the real time a slow renderer took to draw its first frame is not
 * filmed time (it hid an entrance shorter than that frame). Self-contained:
 * it is sent as text.
 */
export function installAnimationSteps() {
  let clock = 0;
  const began = new WeakMap<Animation, number>();
  const running = new WeakSet(document.getAnimations());
  (window as any).__stepAnimations = (ms: number) => {
    clock += ms;
    for (const a of document.getAnimations()) {
      if (!began.has(a)) {
        const played = running.has(a) ? Number(a.currentTime) || 0 : 0;
        began.set(a, clock - ms - played);
        a.pause();
      }
      a.currentTime = clock - began.get(a)!;
    }
  };
}
