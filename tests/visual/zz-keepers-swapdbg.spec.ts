// Dev only: every swap both ways, frame by frame at 30 a second, for strips.
import { mkdirSync, writeFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { holdMotion, step, stepMotion } from "./stepped-motion";
const lane = (x: number) => ({ on: "lane", x }), track = (x: number) => ({ on: "lane", x, track: true as const });
const TRIPS: Record<string, [any, any[]]> = {
  grumblecrag: [lane(1200), [track(1330), lane(1200)]], somnara: [lane(1240), [track(1350), lane(1240)]], prismatail: [lane(1200), [track(1290), lane(1200)]],
  tidewyrm: [lane(1200), [track(1080), lane(1200)]], gloomshade: [track(1400), [{ on: "wall-right", x: 1454 }, track(1400)]],
};
test("strips", async ({ browser }) => {
  test.setTimeout(900_000);
  const ctx = browser.newContext.bind(browser); (browser as any).newContext = (o: any) => ctx({ ...o, deviceScaleFactor: 3 });
  const { page } = await openAt(browser, SIZES[Number(process.env.SZ ?? 0)], { friends: [], home: [] }, "vi", "club", async (p) => { await stepMotion(p); await p.clock.install(); });
  await page.addStyleTag({ content: "#lobby-invite{visibility:hidden!important}" });
  await holdMotion(page); const m = "/den-keeper-trips.ts", out = process.env.KEEPER_OUT!;
  for (const [id, [from, to]] of Object.entries(TRIPS).filter(([id]) => !process.env.ID || id === process.env.ID)) {
    const dir = `${out}/sw-${id}`; mkdirSync(dir, { recursive: true });
    await page.evaluate(async ([m, id, from]) => { await ((await import(m as string)) as any).put(id, from); }, [m, id, from]);
    for (let i = 0; i < 15; i++) await step(page, 1000 / 30);
    await page.evaluate(async ([m, to]) => ((await import(m as string)) as any).send(to), [m, to]);
    const log: string[] = [];
    for (let i = 0, there = false; (!there || i < 40) && i < 900; i++) {
      await step(page, 1000 / 30);
      const d = await page.evaluate(async (m) => { const t = (await import(m)) as any, d = t.drawn(); const v = document.querySelector<HTMLElement>("#lobby-keepers .dk .dk-view.is-on"); return { there: t.isThere(), view: d.view, box: d.box, flip: v?.style.transform.includes("-1") }; }, m);
      there = d.there; log.push(`${i} ${d.view}${d.flip ? "<" : ">"} ${d.box.map(Math.round)}`);
      await page.screenshot({ path: `${dir}/${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90, clip: { x: Number(process.env.CX ?? 440), y: Number(process.env.CY ?? 120), width: 227, height: 160 } });
    }
    writeFileSync(`${dir}/log.txt`, log.join("\n"));
  }
});
