import { test } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
test("trace", async ({ browser }) => {
  test.setTimeout(300_000);
  const { context, page } = await openAt(browser, SIZES[0], { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS });
  await page.evaluate(() => { const s = document.createElement("style"); s.id = "fr"; document.head.append(s);
    const animate = Element.prototype.animate; Element.prototype.animate = function (k: any, t: any) { if ((document.getElementById("fr")?.textContent ?? "").includes("noacts") && this.closest(".dk")) return animate.call(this, null, 1); return animate.call(this, k, t); }; });
  await page.waitForTimeout(3000);
  const cdp = await context.newCDPSession(page);
  const LOOPS = ["dk-breathe","dk-doze","dk-soak","dk-sway","dk-rise","dk-lantern","dk-flame","dk-ribbon","dk-bounce","dk-hover"];
  const only = (...c: string[]) => "/*noacts*/" + LOOPS.filter((l) => !c.includes(l)).map((x) => `.den-keepers .${x}{animation:none!important}`).join("");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.RATE ?? 1) });
  const states: Record<string,string> = { none: "/*noacts*/#lobby-keepers{display:none!important}", all: "" };
    const by: Record<string, Record<string, number[]>> = {};
  const rows: Record<string, number[][]> = {};
  for (let round = 0; round < 14; round++) for (const [name, css] of Object.entries(states).sort(() => (round % 2 ? 1 : -1))) {
    await page.evaluate((c) => (document.getElementById("fr")!.textContent = c), css); await page.waitForTimeout(500);
    const ev: any[] = []; const on = (e: any) => ev.push(...e.value); cdp.on("Tracing.dataCollected", on);
    await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["toplevel","devtools.timeline","cc","blink","blink.animations"] } } as any);
    await page.waitForTimeout(1200);
    const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await done; cdp.off("Tracing.dataCollected", on);
    const main = new Set(ev.filter((e) => e.name === "thread_name" && e.args.name === "CrRendererMain").map((e) => e.pid + ":" + e.tid));
    const mine = ev.filter((e) => e.ph === "X" && main.has(e.pid + ":" + e.tid)), frames = mine.filter((e) => e.name === "ProxyMain::BeginMainFrame").length || 1;
    const top = mine.filter((e) => e.name.includes("RunTask")), sum = (l: any[], k: string) => l.reduce((s, e) => s + (e[k] ?? 0), 0) / 1000 / frames;
    const com = mine.filter((e) => e.name === "ProxyMain::BeginMainFrame"), wait = mine.filter((e) => /commit/i.test(e.name) && e.name.startsWith("ProxyMain"));
    for (const e of mine) { const k = e.name + (e.name === "FunctionCall" ? ":" + (e.args.data?.functionName ?? "") : ""); const o = ((by[k] ??= {})[name] ??= [0, 0]); o[0] += (e.tdur ?? 0) / 1000 / frames / 14; o[1] += 1 / frames / 14; }
    if (!round) console.log(name, [...new Set(mine.map((e) => e.name))].filter((n) => /ommit|Wait|RunTask/.test(n)).join(" "));
    (rows[name] ??= []).push([frames / 1.2, sum(top, "dur"), sum(top, "tdur"), sum(com, "dur"), sum(com, "tdur"), sum(wait, "dur"), sum(wait, "tdur")]);
  }
  const med = (v: number[]) => { const s = [...v].sort((a, b) => a - b); return s[s.length >> 1]; };
  console.log("cpu ms a frame, unthrottled\n" + "state".padEnd(8) + ["fps","task","taskCPU","bmf","bmfCPU","commit","commCPU"].map((n) => n.padStart(9)).join(""));
  for (const [n, r] of Object.entries(rows)) console.log(n.padEnd(8) + r[0].map((_, i) => med(r.map((x) => x[i])).toFixed(3).padStart(9)).join(""));
  const g = (k: string, n: string) => by[k][n] ?? [0, 0];
  for (const k of Object.keys(by).sort((a, b) => g(b, "all")[0] - g(b, "none")[0] - g(a, "all")[0] + g(a, "none")[0]).slice(0, 45)) console.log(k.slice(0, 60).padEnd(62) + ["none", "loops", "all"].map((n) => g(k, n)[0].toFixed(3).padStart(8) + g(k, n)[1].toFixed(2).padStart(7)).join(" |"));
  await context.close();
});
