import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
test.use({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
for (const pet of (process.env.PETS ?? "").split(","))
for (const place of ["shop", "wardrobe"])
  test(place + " " + pet, async ({ page }) => {
    await shopServer(page, { pets: place === "shop" ? { skins: [], active: null } : { pets: { [pet.split("-")[1]!]: { adopted: true, trialUsed: true, powerUntil: null } }, skins: [pet], active: pet.split("-")[1], wearing: {} } } as never);
    await openLobby(page);
    await page.click(`.lobby-rail [data-lobby-action="${place}"]`);
    await page.click(place === "shop" ? '[data-ui-section="pets"]' : '.fit-room [data-ui-mode="pets"]');
    if (place === "shop") await page.click(`[data-pet-species="${pet.split("-")[1]}"]`);
    await settle(page);
    // AGAIN=1: picked before, so its parts are painted already.
    if (process.env.AGAIN && place === "shop") {
      const tile = (id: string) => page.evaluate((id) => document.querySelector<HTMLElement>(`.pet-grid button[data-pet-skin="${id}"]`)!.click(), id);
      await tile(pet); await page.waitForTimeout(2500);
      await tile(`pet-${pet.split("-")[1]}-classic`); await page.waitForTimeout(1500);
    }
    const dir = `${process.env.PETS_OUT}/${place}-${pet}`; mkdirSync(dir, { recursive: true });
    const cdp = await page.context().newCDPSession(page);
    let n = 0; const shots: { t: number; data: string }[] = [];
    cdp.on("Page.screencastFrame", (f: any) => { shots.push({ t: f.metadata.timestamp, data: f.data }); void cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }); });
    // What each frame leaves on the page: the last callback of the frame.
    await page.evaluate((id) => {
      const log: string[] = ((window as any).__log = []); const t0 = performance.now();
      const look = () => {
        const svg = document.querySelector(".pet-stage-show .pet-art"); const c = document.querySelector<HTMLCanvasElement>(".pet-stage-show .pet-stage-rig");
        let ink = -1;
        if (c && c.width) { const k = document.createElement("canvas"); k.width = k.height = 40; const g = k.getContext("2d")!; g.drawImage(c, 0, 0, 40, 40); ink = 0; const d = g.getImageData(0, 0, 40, 40).data; for (let i = 3; i < d.length; i += 4) if (d[i]! > 60) ink++; }
        log.push([Math.round(performance.now() - t0), svg?.getAttribute("data-pet-skin"), svg?.classList.contains("is-rigged") ? "rigged" : "svg", getComputedStyle(svg!.querySelector(".pet-figure")!).visibility, ink].join(" "));
      };
      const tick = () => { const ch = new MessageChannel(); ch.port1.onmessage = look; ch.port2.postMessage(0); if (performance.now() - t0 < 2500) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, pet);
    if (process.env.SLOW) await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.SLOW) });
    await cdp.send("Page.startScreencast", { format: "png", everyNthFrame: 1 });
    await page.evaluate((id) => document.querySelector<HTMLElement>(`.pet-grid button[data-pet-skin="${id}"]`)!.click(), pet);
    await page.waitForTimeout(2600);
    await cdp.send("Page.stopScreencast");
    const log: string[] = await page.evaluate(() => (window as any).__log);
    const at = log.findIndex((l) => l.includes("rigged") && l.includes(pet));
    console.log("LOG", place, "\n" + log.slice(Math.max(0, at - 6), at + 10).join("\n"));
    console.log("LOG blank frames:", JSON.stringify(log.map((l, i) => [l, i] as const).filter(([l]) => l.includes("hidden") && Number(l.split(" ").at(-1)) < 5).map(([l, i]) => [log[i - 1], l, log[i + 1]])), "of", log.length, "shots", shots.length);
    shots.forEach((s, i) => writeFileSync(`${dir}/${String(i).padStart(3, "0")}-${Math.round((s.t - shots[0]!.t) * 1000)}.png`, Buffer.from(s.data, "base64")));
  });
