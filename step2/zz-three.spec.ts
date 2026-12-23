import { appendFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openPlayer } from "./zz-player";
// Start to the first uncovered Lobby at Low, the CPU slowed 6 times; the three builds in turn.
const PORT = Object.fromEntries(process.env.BUILDS!.split(",").map((b) => b.split(":"))) as Record<string, string>;
test("start", async ({ browser }) => {
  test.setTimeout(7_000_000);
  const names = Object.keys(PORT);
  for (let i = -1; i < Number(process.env.N ?? 10); i++)
    for (const wears of (process.env.WEARS ?? "all,none").split(","))
      for (let k = 0; k < names.length; k++) {
        const name = names[(k + i + names.length) % names.length];
        const page = await openPlayer(browser, "low", { width: 667, height: 375 }, wears === "all");
        await page.addInitScript(() => {
          const w = window as any;
          const tick = () => {
            w.__sock?.fire("connect");
            const c = document.getElementById("server-startup");
            const covered = !!document.getElementById("app-boot") || (!!c && !c.classList.contains("is-leaving"));
            if (c) w.__seen ??= performance.now();
            if (w.__seen && !covered && !w.__open) {
              w.__open = performance.now();
              const s = Array.from(document.querySelectorAll("#lobby-fighter-art image.still-fx"));
              w.__worn = s.filter((x) => x.hasAttribute("href")).length + "/" + s.length;
            }
            if (!w.__open) setTimeout(tick, 50);
          };
          setTimeout(tick, 50);
        });
        const cdp = await page.context().newCDPSession(page);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
        await page.goto(`http://localhost:${PORT[name]}/`);
        await page.waitForFunction(() => (window as any).__open, null, { timeout: 120_000 });
        const r = await page.evaluate(() => { const w = window as any; return [Math.round(w.__open - w.__seen), w.__worn, w.__seen, w.__open, performance.getEntriesByType("mark").filter((m) => m.name.startsWith("ZZ")).map((m) => [m.name.slice(3), Math.round(m.startTime)])]; });
        if (wears === "none" && r[1] !== "0/0") throw new Error(`the plain player wears something: ${name} ${r[1]}`);
        if (i >= 0) appendFileSync(process.env.START_OUT!, JSON.stringify({ wears, name, ms: r[0], worn: r[1], seen: r[2], open: r[3], marks: r[4] }) + "\n");
        await page.context().close();
      }
});
