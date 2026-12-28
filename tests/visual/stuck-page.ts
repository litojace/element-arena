import type { Page } from "@playwright/test";

/** How long the browser gets to stop a stuck script and name it (ms). */
const STOP_MS = 5000;

/** The watched pages, each with the question put to it once it is stuck. */
const watched = new WeakMap<Page, () => Promise<string>>();

/**
 * Lets `whereStuck` name the script that holds a page: a page already stuck
 * no longer opens its debugger, so this comes first, while it is well.
 */
export async function watchForStuck(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Debugger.enable");
  watched.set(page, async () => {
    const stopped = new Promise<string>((done) =>
      cdp.once("Debugger.paused", ({ callFrames }) =>
        done(
          callFrames
            .slice(0, 8)
            .map(
              (f) =>
                `${f.functionName || "(unnamed)"} (${f.url.split("/").pop()}:${f.location.lineNumber + 1})`,
            )
            .join(" < "),
        ),
      ),
    );
    const late = new Promise<string>((done) =>
      setTimeout(
        done,
        STOP_MS,
        "outside our scripts (drawing, layout or a canvas read)",
      ),
    );
    // Neither is answered by a page held outside its scripts.
    cdp.send("Debugger.pause").catch(() => undefined);
    const where = await Promise.race([stopped, late]);
    cdp.send("Debugger.resume").catch(() => undefined);
    return where;
  });
}

/** The functions a watched page is stuck in, the innermost first. */
export const whereStuck = async (page: Page) =>
  (await watched.get(page)?.()) ?? "somewhere (watchForStuck was not asked)";
