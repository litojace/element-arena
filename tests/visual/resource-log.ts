/**
 * Room in the page's resource timing for everything a test page loads. The
 * browser keeps 250 entries unless told, then drops the rest without a word,
 * and the dev server serves every module as a file of its own: about 6,100
 * by the time the Lobby has warmed up. At 5,000 the log was full before the
 * raid pictures came, and a test read them as never fetched (27 Dec 2026).
 *
 * An init script (`page.addInitScript(roomyResourceLog)`). Should the log
 * fill up all the same, the page says so instead of going quiet.
 */
export function roomyResourceLog() {
  performance.setResourceTimingBufferSize(50_000);
  performance.addEventListener("resourcetimingbufferfull", () => {
    throw new Error("resource timing is full: tests/visual/resource-log.ts");
  });
}
