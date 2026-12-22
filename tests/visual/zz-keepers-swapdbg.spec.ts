import { test } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { holdMotion, step, stepMotion } from "./stepped-motion";
test("dbg", async ({ browser }) => {
  const { page } = await openAt(browser, SIZES[0], { friends: [], home: [] }, "en", "club", async (p) => { await stepMotion(p); await p.clock.install(); });
  await holdMotion(page);
  const id = process.env.ID!, from = JSON.parse(process.env.FROM!), to = JSON.parse(process.env.TO!);
  const m = "/den-keeper-trips.ts";
  await page.evaluate(async ([m, id, from]) => { await ((await import(m)) as any).put(id, from); }, [m, id, from]);
  for (let i = 0; i < 15; i++) await step(page, 1000 / 30);
  await page.evaluate(async ([m, to]) => ((await import(m)) as any).send(to), [m, to]);
  for (let i = 1; i < Number(process.env.N ?? 20); i++) { await step(page, 1000 / 30);
    if (i < Number(process.env.I0 ?? 0)) continue;
    console.log(i, await page.evaluate(async (m) => { const d = ((await import(m)) as any).drawn(); const el = document.querySelector("#lobby-keepers .dk")!; return `${d.view} ${d.box.map(Math.round)} seat ${d.seat?.map(Math.round)} | ` + (d.view === "none" ? "" : [...el.querySelectorAll(".dk-view.is-on .dk-part")].map((p) => { const r = p.getBoundingClientRect(); return `${(p as HTMLElement).dataset.part}:${Math.round(r.left)},${Math.round(r.right)},op${getComputedStyle(p).opacity}`; }).join(" ")); }, m)); }
});
