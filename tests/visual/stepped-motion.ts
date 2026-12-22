/**
 * A page whose animations move only when told to: every frame is a moment of
 * its own, however slow the machine. The page's clock is Playwright's
 * (`page.clock.install()`), and each step moves both together.
 */
import type { Page } from "@playwright/test";

type Stepped = Window & {
  __step?: (ms: number) => void;
  __hold?: () => void;
};

/** Before the page opens. What the game itself pauses stays paused. */
export async function stepMotion(page: Page) {
  await page.addInitScript(() => {
    const { pause, play } = Animation.prototype,
      { animate } = Element.prototype,
      asleep = new WeakSet<Animation>(),
      at = new WeakMap<Animation, number>();
    let stepping = false;
    /** From its first moment: it must not run on until the next step. */
    const hold = (a: Animation) => {
      if (at.has(a) || asleep.has(a) || a.playState === "finished") return;
      at.set(a, Number(a.currentTime ?? 0));
      pause.call(a);
    };
    Animation.prototype.pause = function () {
      asleep.add(this);
      pause.call(this);
    };
    Animation.prototype.play = function () {
      asleep.delete(this);
      if (!at.has(this)) play.call(this);
    };
    const state = Object.getOwnPropertyDescriptor(
      Animation.prototype,
      "playState",
    )!;
    Object.defineProperty(Animation.prototype, "playState", {
      configurable: true,
      get() {
        const is = state.get!.call(this);
        return is === "paused" && at.has(this) && !asleep.has(this)
          ? "running"
          : is;
      },
    });
    Element.prototype.animate = function (...how) {
      const a = animate.apply(this, how);
      if (stepping) hold(a);
      return a;
    };
    const w = window as Stepped;
    w.__hold = () => {
      stepping = true;
      document.getAnimations().forEach(hold);
    };
    w.__step = (ms) => {
      for (const a of document.getAnimations()) {
        if (asleep.has(a) || !at.has(a)) continue;
        const next = at.get(a)! + ms;
        // A hair before its end it would be over, and never told so.
        if (next > Number(a.effect!.getComputedTiming().endTime) - 1) {
          a.finish();
          continue;
        }
        a.currentTime = next;
        at.set(a, next);
      }
    };
  });
}

/** From here on it moves by `step` alone. */
export async function holdMotion(page: Page) {
  await page.clock.pauseAt(
    new Date((await page.evaluate(() => Date.now())) + 60),
  );
  await page.evaluate(() => (window as Stepped).__hold!());
}
/** One frame of `ms`. */
export async function step(page: Page, ms: number) {
  await page.evaluate((ms) => (window as Stepped).__step!(ms), ms);
  await page.clock.runFor(ms);
  await page.evaluate(() => (window as Stepped).__hold!());
}
