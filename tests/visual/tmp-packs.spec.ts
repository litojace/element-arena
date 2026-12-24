import { test } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
import { settle } from "./helpers";
import { battle, opened, painted, said } from "./sticker-page";
const D = "/tmp/claude-0/s/878315970677/scratchpad/d5/", OUT = "/tmp/claude-0/s/878315970677/scratchpad/shots5/";
const MAP: Record<string, Record<string, string>> = {
  A: { "c2-awkward": "c5-shiny", "c2-royal": "c5-worried-a", "c2-oops": "c5-iconic-b", "c2-stay": "c5-photos-b",
    "c3-boo": "c6-hah", "c3-which": "c6-sorry", "c3-sneaky": "c6-look-good", "c3-not-cute": "c6-brave-b",
    "c4-yawn": "c7-go", "c4-mochi": "c7-stuck", "c4-surprise": "c7-sigh", "c4-help": "c7-sock" },
  B: { "c2-awkward": "c5-glare", "c2-royal": "c5-worried-b", "c2-oops": "c5-iconic-b", "c2-stay": "c5-photos-a",
    "c3-boo": "c6-hah", "c3-which": "c6-sorry", "c3-sneaky": "c6-say-that", "c3-not-cute": "c6-brave-a",
    "c4-yawn": "c7-go", "c4-mochi": "c7-stuck", "c4-surprise": "c7-sigh", "c4-help": "c7-did-so" },
};
const PACKS = ["c2", "c3", "c4"];
const size = { width: 667, height: 375, phone: true, island: false, lang: "en" } as const;
for (const set of ["A", "B"]) for (const [n, p] of PACKS.entries())
  test("packs " + set + " " + p, async ({ browser }) => {
    mkdirSync(OUT, { recursive: true });
    const { context, page } = await opened(browser, size, ["stickers-" + p]);
    await context.route(/painted\/c[234]-[a-z-]+\.webp/, (r) => {
      if (r.request().resourceType() === "script") return r.continue();
      const id = r.request().url().match(/painted\/(c[234]-[a-z-]+)\.webp/)![1]!;
      return r.fulfill({ contentType: "image/png", body: readFileSync(D + MAP[set]![id] + ".png") });
    });
    page.on("pageerror", (e) => console.log("PE", e.message.slice(0, 400)));
    page.on("console", (m) => m.type() === "error" && console.log("CE", m.text().slice(0, 400)));
    page.on("response", (r) => r.status() >= 400 && console.log(r.status(), r.url().slice(0, 200)));
    await battle(page, size);
    const out = OUT + set + "-c" + (n + 5);
    await page.click("#battle-chat");
    await settle(page);
    await painted(page, "#battle-chat-grid");
    await page.screenshot({ path: out + ".png" });
    const b = (await page.locator("#battle-chat-grid").boundingBox())!;
    await page.screenshot({ path: out + "-menu.png", clip: { x: b.x - 3, y: b.y - 3, width: b.width + 6, height: b.height + 6 } });
    await page.click("#battle-chat");
    const ids = Object.keys(MAP.A!).slice(n * 4, n * 4 + 4);
    await said(page, { id: 10, from: { id: "acct-p3", name: "Rae" }, fighter: "p3", quick: "wave", sticker: ids[1] });
    await said(page, { id: 11, from: { id: "acct-p2", name: "Kai" }, fighter: "p2", quick: "cool", sticker: ids[2] });
    await page.waitForTimeout(450);
    await page.screenshot({ path: OUT + set + "-fight-c" + (n + 5) + ".png" });
    await context.close();
  });
