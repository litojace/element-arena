// Dev only: layer rebuilds, layouts and paints a second, and what they take.
import { test } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
const ALL: Record<string, string> = {
  none: "#lobby-keepers{display:none!important}",
  all: "",
  wc: ".dk-view.is-on :is(.dk-group,.dk-part:not(.dk-face)),.dk-do,.dk-in,.dk,.dk-hop,.dk-ground,.dk-at{will-change:transform}.dk-face{will-change:opacity}",
  wcout: ".dk,.dk-do{will-change:transform}",
  notrans: ".dk-face{transition:none!important}",
  noface: ".dk-face{display:none!important}",

  noloops: ".den-keepers .dk-group{animation:none!important}",
};
test("events", async ({ browser }) => {
  test.setTimeout(900_000);
  const { context, page } = await openAt(browser, SIZES[0], { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS });
  await page.evaluate(() => { const s = document.createElement("style"); s.id = "fr"; document.head.append(s); });
  await page.waitForTimeout(3000);
  const cdp = await context.newCDPSession(page);
  const names = (process.env.STATES ?? Object.keys(ALL).join(",")).split(","), sums: Record<string, number[]> = {}, SEC = 5, ROUNDS = 3;
  const what = ["PaintArtifactCompositor::Update", "Layout", "Paint", "PrePaint", "UpdateLayoutTree"];
  for (let i = 0; i < ROUNDS; i++) for (const n of names) {
    await page.evaluate((c) => (document.getElementById("fr")!.textContent = c), ALL[n]); await page.waitForTimeout(600);
    const ev: any[] = []; const on = (e: any) => ev.push(...e.value); cdp.on("Tracing.dataCollected", on);
    await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "blink", "cc"] } } as any);
    await page.waitForTimeout(SEC * 1000);
    const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await done; cdp.off("Tracing.dataCollected", on);
    const s = (sums[n] ??= Array(what.length * 2).fill(0));
    what.forEach((w, k) => { const l = ev.filter((e) => e.ph === "X" && e.name === w); s[2 * k] += l.length / SEC / ROUNDS; s[2 * k + 1] += l.reduce((t, e) => t + (e.tdur ?? 0), 0) / 1000 / SEC / ROUNDS; });
  }
  console.log("a second (count, ms)".padEnd(22) + what.map((w) => w.slice(-18).padStart(20)).join(""));
  for (const n of names) console.log("EV " + n.padEnd(19) + what.map((_, k) => (sums[n][2 * k].toFixed(1) + " " + sums[n][2 * k + 1].toFixed(1)).padStart(20)).join(""));
  await context.close();
});
