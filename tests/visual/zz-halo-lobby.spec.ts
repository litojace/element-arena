import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";
/** SCRATCH: the real Lobby at 844x390 (3x), the halo today / (a) / (b), and the Void Knight III. OUT=<folder>, CHAMP, B=<scale>. */
const E = process.env;
const OUT = E.OUT ?? ".";
const CHAMP = E.CHAMP ?? "voltkit";
test.use({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
for (const [name, skin, t] of [
  ["today", `${CHAMP}-goldmend`, {}],
  ["a", `${CHAMP}-goldmend`, { at: "seal" }],
  ["b", `${CHAMP}-goldmend`, { at: "seal", scale: Number(E.B ?? 0.82) }],
  ["void", E.VOID ?? "voltkit-stormcrown", {}],
] as const)
  test(`lobby ${name}`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.addInitScript(([t, champ]) => { (globalThis as any).__haloTest = t; (window as any).__savedFighter = champ; }, [t, CHAMP] as const);
    await shopServer(page, { looks: { [CHAMP]: { skin, stage: 3 } }, owned: [skin] } as any);
    await openLobby(page);
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 120_000 });
    await page.waitForTimeout(2500);
    const info = await page.evaluate(() => {
      const host = [...document.querySelectorAll<HTMLElement>("#lobby-fighter *")].find((e) => (e as any).__rig) as any;
      const scene = host.__rig.root.scene;
      const st = scene.game.canvas as HTMLCanvasElement;
      const c = st.getBoundingClientRect();
      const seen = ((globalThis as any).__haloSeen ?? []).slice(-1)[0];
      const r = document.querySelector("#lobby-fighter")!.getBoundingClientRect();
      return { champion: document.querySelector("#lobby-fighter-art")?.getAttribute("data-preview-champion"), zoom: scene.cameras.main.zoom, k: st.width / c.width, seen, clip: { x: Math.max(0, r.left - 70), y: Math.max(0, r.top - 150), width: r.width + 140, height: r.height + 190 } };
    });
    const s = info.seen;
    if (s) console.log(`LOBBY ${name} champion=${info.champion} cssPxPerUnit=${((s.sc * info.zoom) / info.k).toFixed(3)} tipPastGround(units)=${((s.cy + 54 * s.scale * s.sc - s.groundY) / s.sc).toFixed(2)}`);
    else console.log(`LOBBY ${name} champion=${info.champion} (no halo)`);
    await page.screenshot({ path: `${OUT}/lobby-${CHAMP}-${name}.png`, clip: info.clip });
  });
