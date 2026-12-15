import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
const diff = (page: any) => page.evaluate(() => {
  const snap = () => [...document.querySelectorAll("*")].map((e) => { const cs = getComputedStyle(e); const o: string[] = []; for (let i = 0; i < cs.length; i++) { const k = cs[i]; if (k === "--element") continue; o.push(k + ":" + cs.getPropertyValue(k)); } for (const p of ["::before", "::after"]) { const c = getComputedStyle(e, p); o.push(p + c.cssText + c.background + c.color + c.boxShadow + c.borderColor); } return o.join(";"); });
  const a = snap(); const before = document.body.style.getPropertyValue("--element");
  document.body.style.setProperty("--element", "#ff00ff");
  const b = snap();
  document.body.style.removeProperty("--element");
  const c = snap();
  document.body.style.setProperty("--element", before);
  const els = [...document.querySelectorAll("*")];
  const out: string[] = [];
  a.forEach((x, i) => { if (x !== b[i] || x !== c[i]) { const e = els[i]; const visible = !!(e as HTMLElement).getClientRects?.().length; const pa = x.split(";"), pb = b[i].split(";"); const changed = pa.filter((v, j) => v !== pb[j]).map((v) => v.split(":")[0]).slice(0, 5); out.push(`${visible ? "VIS" : "hid"} ${e.tagName.toLowerCase()}#${e.id}.${String(e.className?.baseVal ?? e.className).slice(0, 60)} ${changed.join(",")}`); } });
  return { before, out };
});
test("who reads body --element at home", async ({ page }) => {
  test.setTimeout(200_000);
  await openLobby(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 60_000 });
  console.log("LOBBY", JSON.stringify(await diff(page), null, 1));
  await page.click('#hub-scenes [data-hub-scene="plaza"]');
  await expect(page.locator(".plaza-layer #pz-cv")).toBeVisible();
  await page.waitForTimeout(3000);
  console.log("PLAZA", JSON.stringify(await diff(page), null, 1));
});
