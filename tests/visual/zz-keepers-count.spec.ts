// Dev only: how many animations run, and how many elements a frame restyles.
import { test } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
test("count", async ({ browser }) => {
  test.setTimeout(300_000);
  const { context, page } = await openAt(browser, SIZES[0], { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS });
  await page.waitForTimeout(3000);
  const cdp = await context.newCDPSession(page);
  for (let i = 0; i < 6; i++) {
    const css = i % 2 ? "#lobby-keepers{display:none!important}" : "";
    await page.evaluate((c) => { let s = document.getElementById("fr"); if (!s) { s = document.createElement("style"); s.id = "fr"; document.head.append(s); } s.textContent = c; }, css); await page.waitForTimeout(400);
    const ev: any[] = []; const on = (e: any) => ev.push(...e.value); cdp.on("Tracing.dataCollected", on);
    await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline"] } } as any);
    const n = await page.evaluate(async () => { const all: Record<string, number> = {}; let k = 0; for (let j = 0; j < 20; j++) { await new Promise((r) => setTimeout(r, 100)); k++; for (const a of document.getAnimations()) { if (a.playState !== "running") continue; const t = (a.effect as KeyframeEffect).target as HTMLElement, cls = (t?.className as any)?.baseVal ?? t?.className ?? "?"; const key = (t?.closest(".dk") ? "KEEPER " + ((a as any).animationName ? "loop" : "act " + cls.replace("is-on", "")) : "lobby") + " "; all[key] = (all[key] ?? 0) + 1; } } return Object.entries(all).map(([a, b]) => `${a} ${(b / k).toFixed(1)}`).join("; "); });
    const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await done; cdp.off("Tracing.dataCollected", on);
    const u = ev.filter((e) => e.name === "UpdateLayoutTree" && e.args?.elementCount !== undefined);
    console.log(css ? "none" : "all ", "restyled a frame", (u.reduce((s, e) => s + e.args.elementCount, 0) / u.length).toFixed(1), "| running:", n);
  }
  await context.close();
});
