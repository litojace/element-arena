import type { Page } from "@playwright/test";
/** DIAG: opened before the trouble; says where a page that stopped answering is stuck. */
export async function watchStuck(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Debugger.enable");
  await cdp.send("Performance.enable");
  const within = <T,>(p: Promise<T>, ms: number) =>
    Promise.race([p.catch((e) => `error ${e.message}` as const), new Promise<"no answer">((r) => setTimeout(() => r("no answer"), ms))]);
  const metrics = async () => {
    const m = await within(cdp.send("Performance.getMetrics"), 5000);
    return typeof m === "string" ? m : Object.fromEntries(m.metrics.filter((x) => /Timestamp|TaskDuration|ScriptDuration|LayoutDuration|RecalcStyleDuration|Frames|Nodes/.test(x.name)).map((x) => [x.name, Math.round(x.value * 10) / 10]));
  };
  return async () => {
    const before = await metrics();
    const stacks: string[] = [];
    for (let i = 0; i < 3; i++) {
      const paused = new Promise<any>((r) => cdp.once("Debugger.paused", r));
      cdp.send("Debugger.pause").catch(() => undefined);
      const at = await within(paused, 5000);
      stacks.push(typeof at === "string" ? at : at.callFrames.slice(0, 12).map((f: any) => `${f.functionName || "?"} ${f.url.split("/").slice(-2).join("/")}:${f.location.lineNumber + 1}`).join(" < "));
      if (typeof at !== "string") await within(cdp.send("Debugger.resume"), 5000);
      await new Promise((r) => setTimeout(r, 700));
    }
    return JSON.stringify({ before, stacks, after: await metrics() });
  };
}
