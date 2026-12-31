import {
  expect,
  test,
  type BrowserContext,
  type CDPSession,
} from "@playwright/test";
import { rememberDelays } from "./asked-delays";
import { closeContext, closeContexts } from "./close-context";
import { watchForStuck } from "./stuck-page";
import { TouchUnanswered, sendTouch } from "./touch-answer";

// Helpers that say what they saw instead of hanging or finding nothing
// (main's full run of 27 Dec 2026): touch-answer.ts, stuck-page.ts and
// asked-delays.ts.
const START = {
  type: "touchStart" as const,
  touchPoints: [{ x: 40, y: 40 }],
};
const thrownBy = (sent: Promise<void>) =>
  sent.then(
    () => undefined,
    (e: Error) => e,
  );

test("a touch with no answer says whether the page froze, stopped drawing or lost the touch", async ({
  browser,
}) => {
  const page = await browser.newPage({ hasTouch: true });
  await page.setContent("<body style='height:400px'></body>");
  await watchForStuck(page);
  const cdp = await page.context().newCDPSession(page);
  // Taken: nothing to say.
  expect(await thrownBy(sendTouch(page, cdp, START))).toBeUndefined();
  // Lost on its way to a page that is well.
  const deaf = { send: () => new Promise(() => {}) } as unknown as CDPSession;
  const lost = await thrownBy(sendTouch(page, deaf, START, 1000));
  expect(lost?.message).toContain("only the touch was lost");
  expect(lost).toBeInstanceOf(TouchUnanswered);
  expect(lost?.message).not.toContain("left open beside it");
  // ...beside a page another test left open.
  const left = await browser.newPage();
  await left.goto("data:text/html,left");
  expect(
    (await thrownBy(sendTouch(page, deaf, START, 1000)))?.message,
  ).toContain("left open beside it by another test: data:text/html,left");
  await left.close();
  // A page whose frames have stopped, its scripts still running.
  await page.evaluate(() => {
    (window as any).__frames = window.requestAnimationFrame;
    window.requestAnimationFrame = () => 0;
  });
  const still = await thrownBy(sendTouch(page, deaf, START, 1000));
  expect(still).toBeInstanceOf(TouchUnanswered);
  expect(still?.message).toContain("draws no more frames");
  await page.evaluate(() => {
    window.requestAnimationFrame = (window as any).__frames;
  });
  // A page stuck in its own touch handler, one the browser waits for (as the
  // zoom guard's are in a fight: not passive).
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.evaluate(() =>
    addEventListener(
      "touchstart",
      function heldUp() {
        const until = performance.now() + 8000;
        while (performance.now() < until);
      },
      { passive: false },
    ),
  );
  const froze = await thrownBy(sendTouch(page, cdp, START, 1000));
  expect(froze).toBeInstanceOf(TouchUnanswered);
  expect(froze?.message).toContain("touchStart at 40,40");
  expect(froze?.message).toContain("frozen in heldUp (");
  await page.close();
});

test("an animation's delay is remembered after the animation is gone", async ({
  browser,
}) => {
  const page = await browser.newPage();
  await rememberDelays(page);
  await page.goto("about:blank");
  const seen = await page.evaluate(() => {
    const [star, still] = ["b", "i"].map((tag) =>
      document.body.appendChild(document.createElement(tag)),
    );
    star.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 100,
      delay: 900,
      fill: "both",
    });
    for (const a of star.getAnimations()) a.cancel();
    const asked = (window as any).__askedDelays;
    return {
      running: star.getAnimations().length,
      star: asked.get(star),
      still: asked.has(still),
    };
  });
  expect(seen).toEqual({ running: 0, star: 900, still: false });
  await page.close();
});

test("a test's contexts all close, and one that never does holds nobody", async ({
  browser,
}) => {
  await browser.newPage();
  await browser.newPage();
  await closeContexts(browser);
  expect(browser.contexts()).toEqual([]);
  const stuck = { close: () => new Promise<void>(() => {}) };
  await closeContext(stuck as unknown as BrowserContext, 200);
});
