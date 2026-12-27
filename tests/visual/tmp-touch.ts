import type { CDPSession, Page } from "@playwright/test";

/** One finger's event, as the browser's own input takes it. */
export interface Touch {
  type: "touchStart" | "touchMove" | "touchEnd";
  touchPoints: { x: number; y: number }[];
}

/** How long a touch or the page may take to answer (ms). A slow CI runner
 * takes well under a second. */
const ANSWER_MS = 20_000;

/** The page answers nothing at all: a player would meet a dead screen. */
export class PageFrozen extends Error {}

/** Whether `asked` answers in time (its own error passes through). */
async function answers(asked: Promise<unknown>, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<false>((done) => {
    timer = setTimeout(() => done(false), ms);
  });
  try {
    return await Promise.race([asked.then(() => true as const), late]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Sends a touch and waits for the page to take it. The browser gives this no
 * time limit: one that is never answered held a whole test until its budget
 * ran out, fifteen minutes with no word of why (27 Dec 2026, twice). So it
 * fails here, and says whether the page itself froze, which a player would
 * meet too, or only the touch went unanswered.
 */
export async function sendTouch(
  page: Page,
  cdp: CDPSession,
  touch: Touch,
  ms = ANSWER_MS,
) {
  const sent = cdp.send("Input.dispatchTouchEvent", touch);
  if (await answers(sent, ms)) return;
  // Given up on: its late failure, when the page closes, is no news.
  sent.catch(() => undefined);
  const stuck = (page as any).__stuck as undefined | (() => Promise<string>);
  if (stuck) console.log("DIAG where", await stuck());
  const alive = await answers(
    page.evaluate(() => 1),
    ms,
  );
  const spot = touch.touchPoints[0];
  console.log("DIAG touch", JSON.stringify(touch), "alive", alive, alive ? await page.evaluate((p) => JSON.stringify({ at: document.elementFromPoint(p?.x ?? 1, p?.y ?? 1)?.outerHTML.slice(0, 240), dialogs: Array.from(document.querySelectorAll("dialog[open]")).map((d) => d.id), chosen: String(getSelection()).slice(0, 60), scroll: document.querySelector(".journey-body")?.scrollTop }), touch.touchPoints[0]) : "");
  const which = `${touch.type}${spot ? ` at ${Math.round(spot.x)},${Math.round(spot.y)}` : ""} got no answer in ${ms / 1000} s`;
  throw alive
    ? new Error(`${which}: the page still answers, only the touch was lost`)
    : new PageFrozen(`${which}: the page is frozen`);
}
