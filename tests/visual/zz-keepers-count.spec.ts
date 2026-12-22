import { test } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
test("count", async ({ browser }) => {
  const { context, page } = await openAt(browser, SIZES[0], { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS });
  await page.waitForTimeout(3000);
  for (let i = 0; i < 2; i++) { await page.waitForTimeout(2000);
  console.log(await page.evaluate(() => { const by: any = {}; for (const a of document.getAnimations()) { const e = (a.effect as KeyframeEffect).target as HTMLElement; const k = e?.closest<HTMLElement>(".dk"); const key = k ? k.dataset.keeper! : "lobby"; (by[key] ??= []).push(`${(a as any).animationName ?? "waapi"}:${e.dataset.part ?? e.className}${a.playState === "running" ? "" : "(" + a.playState + ")"}`); } return Object.entries(by).map(([k, v]: any) => `${k} ${v.length}: ${v.join(" ").slice(0, 700)}`).join("\n"); })); }
  await context.close();
});
