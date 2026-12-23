/** The Shop's auras on every floor at once, in seconds (README.md, "Auras").
 * ONLY picks some; one picture an aura in OUT. */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";

const OUT = resolve(process.env.OUT ?? "aura-bench");
const ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);
const CSS = `body{margin:0;padding:10px;background:#17191f;color:#f4ecd8;font:13px sans-serif;width:max-content}
h2{margin:4px 0;font-size:16px}.row{display:flex;gap:6px;margin-bottom:6px;align-items:end}
figure{margin:0;text-align:center}.cell{position:relative;overflow:hidden}
.cell>*{position:absolute;left:0;top:0;width:100%}.cell canvas{height:100%}`;

test("every aura on every floor", async ({ browser }) => {
  mkdirSync(OUT, { recursive: true });
  const page = await browser.newPage({ deviceScaleFactor: 1.5 });
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await page.goto("/favicon.svg").catch(() => {});
  await page.setContent(`<!doctype html><style>${CSS}</style><body></body>`);
  await page.addScriptTag({
    type: "module",
    url: `/@fs${process.cwd()}/scripts/effect-sheets/aura-bench-page.ts`,
  });
  await page.waitForFunction(() => (window as any).benchReady);
  const auras = LOOK_ITEMS.filter((i) => i.slot === "aura")
    .map((i) => i.id)
    .filter((id) => !ONLY.length || ONLY.includes(id));
  for (const id of auras) {
    await page.evaluate((id) => (window as any).renderBench([id]), id);
    await page.waitForFunction(() =>
      [...document.images].every((i) => i.complete && i.naturalWidth > 0),
    );
    await page.locator("body").screenshot({ path: join(OUT, `${id}.png`) });
  }
});
