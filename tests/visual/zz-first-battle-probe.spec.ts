import { test } from "@playwright/test";
import { TRAINING_STEPS } from "../../packages/shared/src/training";
import {
  controlOf,
  fingers,
  finished,
  lesson,
  middle,
  newPlayer,
  startTraining,
} from "./training-play";

const plainLift = { type: "touchEnd" as const, touchPoints: [] };

// A probe for one CI run, never merged: which events CI's Chromium sends when
// the finger that won the training match lifts on the results.
for (const attempt of ["named 1", "named 2", "plain 1", "plain 2"])
  test(`probe ${attempt}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      localStorage.setItem("ea-locale", "es");
      const w = window as any;
      w.__events = [];
      const note = (...what: unknown[]) =>
        w.__events.push([Math.round(performance.now()), ...what].join(":"));
      w.__note = note;
      for (const type of [
        "pointerdown",
        "pointerup",
        "pointercancel",
        "touchstart",
        "touchend",
        "touchcancel",
        "mousedown",
        "mouseup",
        "click",
        "contextmenu",
      ])
        addEventListener(
          type,
          (e: any) =>
            note(
              type,
              `trusted=${e.isTrusted}`,
              `detail=${e.detail}`,
              `pointer=${e.pointerType ?? "-"}/${e.pointerId ?? "-"}`,
              `made=${Math.round(e.timeStamp)}`,
              (e.target as Element)?.id ||
                String((e.target as Element)?.className ?? "").slice(0, 30),
            ),
          true,
        );
      let was = "";
      new MutationObserver(() => {
        const now = [
          document.querySelector(".rx-foot .is-primary") ? "results" : "",
          document.querySelector(".rx.is-shown") ? "shown" : "",
          document.querySelector(".roster-room") ? "fighters" : "",
        ].join(" ");
        if (now !== was) note("SCREEN", (was = now));
      }).observe(document, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class"],
      });
    });
    await newPlayer(page, { tour: true, from: TRAINING_STEPS.length - 1 });
    await startTraining(page);
    const note = (what: string) =>
      page.evaluate((w) => (window as any).__note("TEST", w), what);
    const hand = await fingers(page),
      touch = await context.newCDPSession(page);
    await note("down");
    const at = await middle(page, controlOf(1)),
      named = attempt.startsWith("named");
    if (named) await hand.down(at);
    else
      await touch.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [at],
      });
    await note("down sent");
    await finished(page);
    await note(`finished, step ${(await lesson(page))?.step}`);
    // As the training's tests lift a finger (it is named), and as the
    // protocol says to (nothing is on the glass any more).
    if (named) await hand.up();
    else await touch.send("Input.dispatchTouchEvent", plainLift);
    await note("up sent");
    await page.waitForTimeout(6000);
    const events: string[] = await page.evaluate(
      () => (window as any).__events,
    );
    console.log(
      `PROBE ${attempt} ${browser.version()}\n${events.slice(-40).join("\n")}`,
    );
    await context.close();
  });
