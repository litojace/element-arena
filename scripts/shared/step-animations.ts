/**
 * For clips filmed on a stepped clock: run it in the page
 * (`page.evaluate(installAnimationSteps)`), then call
 * `window.__stepAnimations(ms)` each frame, and the page's CSS animations
 * follow the steps instead of real time. Self-contained: it is sent as text.
 */
export function installAnimationSteps() {
  let clock = 0;
  const began = new WeakMap<Animation, number>();
  (window as any).__stepAnimations = (ms: number) => {
    clock += ms;
    for (const a of document.getAnimations()) {
      if (!began.has(a)) {
        began.set(a, clock - ms - (Number(a.currentTime) || 0));
        a.pause();
      }
      a.currentTime = clock - began.get(a)!;
    }
  };
}
