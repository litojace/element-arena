import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";
/** Scratch: the real Lobby, one held frame, with #1339's five-draw cut-out and with the new one. OUT=<folder>. */
const E = process.env;
const OUT = E.OUT ?? ".";
const DPR = Number(E.DPR ?? 3);
test.use({ viewport: { width: Number(E.W ?? 844), height: Number(E.H ?? 390) }, deviceScaleFactor: DPR, hasTouch: true, isMobile: true });
test("cut-out A/B", async ({ page }) => {
  test.setTimeout(240_000);
  await page.addInitScript(() => ((globalThis as any).__off = {}));
  const skin = E.SKIN ?? "voltkit-goldmend";
  const petSkin = E.PETSKIN ?? "pet-quillpup-voidhowler";
  await shopServer(page, { looks: { voltkit: { skin, stage: 3 } }, pets: { pets: { quillpup: { adopted: true, trialUsed: true, powerUntil: null } }, skins: [petSkin], active: "quillpup", wearing: { quillpup: petSkin } } } as any);
  await openLobby(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 120_000 });
  await expect(page.locator(".lobby-pet")).toHaveClass(/is-rigged/, { timeout: 30_000 });
  await page.waitForTimeout(2500);
  const nudge = (E.NUDGE ?? "0,0").split(",").map(Number);
  await page.evaluate(([dx, dy]) => {
    document.getElementById("lobby-den")?.style.setProperty("display", "none");
    const pet = document.querySelector<HTMLCanvasElement>("#lobby-fighter > .lobby-pet")!;
    if (dx || dy) { pet.style.translate = `${dx}px ${dy}px`; const p = (window as any).__lobbyPreview; p.cutOut(null); p.cutOut(pet); }
  }, nudge);
  const frames = (n: number) => page.evaluate((n) => new Promise<void>((r) => { let i = 0; const t = () => (++i < n ? requestAnimationFrame(t) : r()); requestAnimationFrame(t); }), n);
  await frames(5);
  const clip = await page.evaluate(() => { const r = document.querySelector("#lobby-fighter")!.getBoundingClientRect(); return { x: Math.max(0, r.left - 90), y: Math.max(0, r.top - 190), width: r.width + 180, height: r.height + 230 }; });
  const name = `${skin}-${E.W ?? 844}x${E.H ?? 390}@${DPR}-${nudge[0] || nudge[1] ? "nudged" : "home"}`;
  for (const [tag, off] of [["old", { petHold: true, cut5: true }], ["new", { petHold: true }], ["none", { petHold: true, cutout: true }]] as const) {
    await page.evaluate((off) => { (globalThis as any).__off = off; (globalThis as any).__freeze = 2300; }, off);
    await frames(6);
    await page.screenshot({ path: `${OUT}/${name}-${tag}.png`, clip });
  }
});
