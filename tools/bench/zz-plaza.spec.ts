import { test } from "@playwright/test";
import { openPlaza } from "../../tests/visual/helpers";
import { mkdirSync } from "node:fs";
const D = process.env.OUT!, ENT = process.env.ENT ?? "galaxy-entrance", VIC = process.env.VIC ?? "season-tide-victory";
test("plaza", async ({ browser }) => {
  mkdirSync(D, { recursive: true });
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 })).newPage();
  await openPlaza(page);
  await page.waitForTimeout(1800);
  await page.evaluate(([entrance, victory]) => {
    const w = window as any, me = w.__plazaWorld.bodyOf("local");
    w.__plazaWorld.join("nova", "acct-nova", { name: "Nova", title: null, titleColor: null, level: 9, character: "voltkit", skin: null, look: { entrance, victory } });
    Object.assign(w.__plazaWorld.bodyOf("nova"), { x: me.x + 150, y: me.y });
  }, [ENT, VIC]);
  await page.waitForTimeout(4500);
  for (const [k, n] of [["greetAt", 10], ["cheerAt", 14]] as const)
    for (let i = 0; i < n; i++) {
      await page.evaluate(([k, t]) => {
        const w = window as any;
        cancelAnimationFrame(w.__hold);
        const hold = () => {
          const b: any = [...w.__plaza.others.values()].find((x: any) => x.name === "Nova");
          if (b?.sfx) b.sfx[k] = performance.now() - (t as number) * 1000;
          w.__hold = requestAnimationFrame(hold);
        };
        hold();
      }, [k, 0.2 * (i + 0.5)] as const);
      await page.waitForTimeout(180);
      await page.screenshot({ path: `${D}/${k}-${String(i).padStart(2, "0")}.png`, clip: { x: 330, y: 20, width: 400, height: 300 } });
    }
});
