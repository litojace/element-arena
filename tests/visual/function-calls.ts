import type { Page } from "@playwright/test";

/**
 * How much work some of the client's code does, in calls of its functions:
 * the browser counts them, so the number is the same on a fast machine and
 * a slow one, where a time is mostly the machine's. (Counting makes the code
 * it counts two or three times slower: time nothing with it on.)
 *
 * Counts from now on, in files whose address holds `path`.
 */
export async function countCalls(page: Page, path: string) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Profiler.enable");
  await cdp.send("Profiler.startPreciseCoverage", { callCount: true });
  const counted: { url: string; name: string; calls: number }[] = [];
  return {
    /** Count what was called up to now. */
    async read() {
      // (Each take gives the calls since the one before it.)
      const { result } = await cdp.send("Profiler.takePreciseCoverage");
      for (const { url, functions } of result)
        if (url.includes(path))
          for (const { functionName, ranges } of functions)
            counted.push({ url, name: functionName, calls: ranges[0].count });
    },
    /** The calls counted in the files whose address holds `file`, or of one
     *  function there. A generator's count again at each step it takes. */
    calls: (file: string, name?: string) =>
      counted
        .filter((f) => f.url.includes(file) && (!name || f.name === name))
        .reduce((sum, f) => sum + f.calls, 0),
  };
}
