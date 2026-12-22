// Dev only: who overlaps with whom in the calm den, and for how long.
import { test } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { askReducedMotion } from "./helpers";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
for (const n of [1, 2, 3, 4]) test(`calm ${n}`, async ({ browser }) => {
  test.setTimeout(200_000);
  const { page } = await openAt(browser, SIZES[0], { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS } as any);
  await askReducedMotion(page, true); await page.waitForTimeout(1500);
  const out = await page.evaluate(() => new Promise<string[]>((done) => { const log: string[] = [], t0 = performance.now(); let was = "", since = 0;
    const f = () => { const t = performance.now(); const m = new Map<string, string>();
      for (const a of document.getAnimations()) { const e = a.effect as KeyframeEffect, k = e.target?.closest<HTMLElement>("#lobby-keepers .dk"); const d = Number(e.getComputedTiming().duration); if (!k || a instanceof CSSAnimation || d <= 400) continue; m.set(k.dataset.keeper!, `${k.dataset.keeper}[${Math.round(Number(a.currentTime))}/${Math.round(d)}]`); }
      for (const k of document.querySelectorAll<HTMLElement>("#lobby-keepers .dk.is-going")) m.set(k.dataset.keeper!, k.dataset.keeper + "[going]");
      const now = [...m.keys()].sort().join("+"); if (now !== was) { if (was.includes("+")) log.push(`  lasted ${Math.round(t - since)}`); if (m.size > 1) log.push([...m.values()].join(" ")); was = now; since = t; }
      if (t - t0 < 45000) requestAnimationFrame(f); else done(log); }; f(); }));
  console.log("RUN", n, "\n" + out.join("\n"));
});
