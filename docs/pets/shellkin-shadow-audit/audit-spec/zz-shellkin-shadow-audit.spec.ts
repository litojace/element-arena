import { test } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { openLobby } from "./helpers";

// Audit only, not for main (owner, 17 Dec: the turtle's shadow).
const OUT = process.env.AUDIT_OUT ?? "/tmp/shellkin-audit";

test("lab: every skin's foot against its shadow", async ({ page }) => {
  test.setTimeout(300_000);
  mkdirSync(OUT, { recursive: true });
  await openLobby(page);
  for (const sp of ["shellkin", "quillpup", "sproutling"]) {
    const rows = await page.evaluate(async (sp) => {
      const { shellkinShadowAudit } = await import(
        "/shellkin-shadow-audit.ts"
      );
      return shellkinShadowAudit(sp);
    }, sp);
    writeFileSync(`${OUT}/lab-${sp}.json`, JSON.stringify(rows, null, 1));
  }
});

import { expect, type Page, type Browser } from "@playwright/test";
import { openPlaza, settle, openHub, openPlayPanel, pushUntilBattle, startPractice, exposeBattleGame } from "./helpers";
import { shopServer } from "./shop-server";

const P = (p: Page, name: string, clip?: { x: number; y: number; width: number; height: number }) =>
  p.screenshot({ path: `${OUT}/${name}.png`, animations: "disabled", clip });
const json = (name: string, v: unknown) =>
  writeFileSync(`${OUT}/${name}.json`, JSON.stringify(v, null, 1));
const owning = (skin: string) => {
  const species = skin.split("-")[1];
  const classic = skin.endsWith("-classic");
  return {
    balance: 9000,
    pets: {
      pets: { [species]: { adopted: true, trialUsed: true, powerUntil: null } },
      skins: classic ? [] : [skin],
      active: species,
      wearing: classic ? {} : { [species]: skin },
    },
  };
};
async function ctx(browser: Browser, w = 844, h = 390, dsf = 3) {
  return browser.newContext({
    viewport: { width: w, height: h },
    isMobile: h < 500,
    hasTouch: h < 500,
    deviceScaleFactor: dsf,
  });
}
/** A page box's pixels in a screenshot with and without an element: the drawn difference. */
async function diffBox(page: Page, hide: string, around: { x: number; y: number; width: number; height: number }) {
  const shot = async () => page.screenshot({ clip: around, animations: "disabled" });
  const a = await shot();
  await page.evaluate((s) => document.querySelectorAll<HTMLElement>(s).forEach((e) => (e.style.visibility = "hidden")), hide);
  const b = await shot();
  await page.evaluate((s) => document.querySelectorAll<HTMLElement>(s).forEach((e) => (e.style.visibility = "")), hide);
  return { a: a.toString("base64"), b: b.toString("base64") };
}

const SKINS = ["pet-shellkin-classic", "pet-shellkin-captain", "pet-shellkin-nebula"];

for (const skin of SKINS)
  test(`lobby ${skin}`, async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await ctx(browser);
    const page = await context.newPage();
    await shopServer(page, owning(skin));
    await openLobby(page);
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 30_000 });
    await expect(page.locator(".lobby-pet")).toHaveClass(/is-rigged/, { timeout: 20_000 });
    await settle(page);
    await page.waitForTimeout(800);
    const info = await page.evaluate(() => {
      const r = (s: string) => {
        const e = document.querySelector(s);
        if (!e) return null;
        const b = e.getBoundingClientRect();
        return { x: b.left, y: b.top, w: b.width, h: b.height };
      };
      const sh = document.querySelector(".lobby-pet-shadow")!;
      const cs = getComputedStyle(sh);
      return {
        pet: r(".lobby-pet"),
        shadow: r(".lobby-pet-shadow"),
        floor: r(".lobby-floor"),
        bg: cs.backgroundImage,
        transform: cs.transform,
        art: r("#lobby-fighter-art"),
      };
    });
    json(`lobby-${skin}`, info);
    await P(page, `lobby-${skin}`);
    const s = info.shadow!;
    const around = { x: Math.max(0, s.x - 30), y: Math.max(0, s.y - 120), width: s.w + 60, height: 160 };
    // Still: nothing that moves in the shots but the shadow itself.
    await page.evaluate(() => document.querySelectorAll<HTMLElement>(".lobby-pet, #lobby-fighter-art, #lobby-fighter canvas").forEach((e) => (e.style.visibility = "hidden")));
    const d = await diffBox(page, ".lobby-pet-shadow", around);
    await page.evaluate(() => document.querySelectorAll<HTMLElement>(".lobby-pet, #lobby-fighter-art, #lobby-fighter canvas").forEach((e) => (e.style.visibility = "")));
    // The pet's own ink (alpha > 140), page px, from its canvas.
    json(`lobby-${skin}-ink`, await page.evaluate(() => {
      const c = document.querySelector<HTMLCanvasElement>(".lobby-pet")!;
      const copy = document.createElement("canvas");
      copy.width = c.width; copy.height = c.height;
      const g = copy.getContext("2d")!; g.drawImage(c, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let low = -1; const rows: [number, number, number][] = [];
      for (let y = c.height - 1; y >= 0; y--) { let x0 = -1, x1 = -1;
        for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 140) { if (x0 < 0) x0 = x; x1 = x; }
        if (x0 >= 0) { if (low < 0) low = y; rows.push([y, x0, x1]); if (y < low - c.height * 0.06) break; } }
      const r = c.getBoundingClientRect(), k = r.width / c.width;
      return { low: r.top + (low + 1) * k, foot: rows.map(([y, a, b]) => [r.top + y * k, r.left + a * k, r.left + (b + 1) * k]) };
    }));
    json(`lobby-${skin}-diff`, { around, ...d });
    const d2 = await diffBox(page, ".lobby-pet", around);
    json(`lobby-${skin}-petdiff`, { around, ...d2 });
    await context.close();
  });

for (const skin of SKINS)
  test(`shop stage ${skin}`, async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await ctx(browser);
    const page = await context.newPage();
    await shopServer(page, owning(skin));
    await openLobby(page);
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await expect(page.locator(".fit-room")).toBeVisible();
    await page.click('[data-ui-section="pets"]');
    await page.click('[data-pet-species="shellkin"]');
    if (!skin.endsWith("classic")) await page.click(`.pet-grid [data-pet-skin="${skin}"]`);
    else await page.click(`.pet-grid [data-pet-skin="${skin}"]`).catch(() => {});
    await expect.poll(() => page.evaluate(() => (window as any).__petStage?.state().running), { timeout: 20_000 }).toBe(true);
    await settle(page);
    await page.waitForTimeout(1500);
    await P(page, `shop-${skin}-front`);
    const stage = await page.evaluate(() => {
      const b = document.querySelector(".pet-stage-pet")!.getBoundingClientRect();
      return { x: b.left, y: b.top, w: b.width, h: b.height };
    });
    json(`shop-${skin}`, { stage });
    // A spin: its other views on the same stage.
    await page.evaluate(() => (window as any).__petStage.act({ kind: "trick", trick: "spin" }));
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const v = await page.evaluate(() => (window as any).__petStage.state().view);
      if (v && !seen.has(v)) {
        seen.add(v);
        await P(page, `shop-${skin}-spin-${v}`);
      }
      await page.waitForTimeout(40);
    }
    json(`shop-${skin}-views`, [...seen]);
    // The tiles (still svg pictures).
    await page.evaluate(() => (window as any).__petStage);
    await context.close();
  });

test("my pets (wardrobe) shellkin classic", async ({ browser }) => {
  test.setTimeout(120_000);
  const context = await ctx(browser);
  const page = await context.newPage();
  await shopServer(page, owning("pet-shellkin-captain"));
  await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
  await expect(page.locator(".fit-room")).toBeVisible();
  await page.click('.fit-room [data-ui-mode="pets"]');
  await expect.poll(() => page.evaluate(() => (window as any).__petStage?.state().running), { timeout: 20_000 }).toBe(true);
  await settle(page);
  await page.waitForTimeout(1500);
  await P(page, `mypets-captain`);
  await context.close();
});

for (const skin of ["pet-shellkin-classic", "pet-shellkin-nebula"])
  test(`plaza ${skin}`, async ({ browser }) => {
    test.setTimeout(180_000);
    const context = await ctx(browser, 1280, 720, 2);
    const page = await context.newPage();
    await openPlaza(page);
    await page.evaluate((skin) => {
      const w = window as any;
      w.__plaza.setZoom?.(1.6);
      w.__plazaPosition(1100, 1000);
      w.__plazaWorld.updateProfile("local", { pet: { species: "shellkin", skin } });
    }, skin);
    const pet = () => page.evaluate(() => {
      const w = window as any, p = w.__plaza.P.pet;
      if (!p?.ready) return null;
      const at = w.__plaza.worldClient(p.x, p.y), me = w.__plaza.worldClient(w.__plaza.P.x, w.__plaza.P.y);
      const a = w.__plaza.worldClient(p.x + 40, p.y);
      return { rigged: !!p.rigged, view: p.anim?.view ?? p.view, x: at.x, y: at.y, me, pxPerWorld: (a.x - at.x) / 40, trick: p.trick ?? null, lift: p.lift };
    });
    await expect.poll(async () => (await pet())?.rigged, { timeout: 20_000 }).toBe(true);
    const shot = async (name: string) => {
      const p = (await pet())!;
      const r = 70 * p.pxPerWorld;
      json(`plaza-${skin}-${name}`, p);
      await P(page, `plaza-${skin}-${name}`, { x: Math.max(0, p.x - r), y: Math.max(0, p.y - r * 1.2), width: 2 * r, height: r * 1.6 });
    };
    await expect.poll(async () => !(await pet())!.trick, { timeout: 20_000 }).toBe(true);
    await shot("standing");
    await page.locator(".plaza-layer").focus();
    for (const [key, name] of [["d", "walk-right"], ["s", "walk-down"], ["w", "walk-up"], ["a", "walk-left"]] as const) {
      await page.keyboard.down(key);
      await page.waitForTimeout(1300);
      await shot(name);
      await page.keyboard.up(key);
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(1500);
    await shot("stopped");
    await P(page, `plaza-${skin}-full`);
    await context.close();
  });

for (const skin of ["pet-shellkin-classic", "pet-shellkin-nebula"])
  test(`battle ${skin}`, async ({ browser }) => {
    test.setTimeout(180_000);
    const context = await ctx(browser, 1280, 720, 2);
    const page = await context.newPage();
    await exposeBattleGame(page, "__petGame");
    await openHub(page);
    await page.evaluate(() => (window as any).__room("practice", { arena: "classic", pos: [900, 640, 1300, 260], character: "voltkit" }));
    await page.evaluate((skin) => {
      const me = (window as any).__snap.players.find((p: any) => p.id === "me");
      me.pet = { species: "shellkin", skin, power: false };
      const them = (window as any).__snap.players.find((p: any) => p.id !== "me");
      if (them) them.pet = { species: "quillpup", skin: "pet-quillpup-classic", power: false };
    }, skin);
    await openPlayPanel(page);
    await startPractice(page);
    await pushUntilBattle(page);
    await page.evaluate(() => { const w = window as any; w.__snap.phase = "playing"; w.__snap.remaining = 90; w.__push(); });
    const where = () => page.evaluate(() => {
      const w = window as any, scene = w.__petGame.scene.getScene("arena"), f = scene.pets.get("me");
      const cam = scene.cameras.main, r = w.__petGame.canvas.getBoundingClientRect();
      const k = r.width / w.__petGame.scale.width;
      const sx = (x: number) => r.left + (x - cam.worldView.x) * cam.zoom * k;
      const sy = (y: number) => r.top + (y - cam.worldView.y) * cam.zoom * k;
      const parts = [...(f?.images?.values() ?? [])].some((i: any) => i.visible);
      return f ? { x: sx(f.x), y: sy(f.y), view: f.view, parts, scale: cam.zoom * k } : null;
    });
    await expect.poll(async () => (await where())?.parts, { timeout: 30_000 }).toBe(true);
    const shot = async (name: string) => {
      const p = (await where())!;
      const r = 60 * p.scale;
      json(`battle-${skin}-${name}`, p);
      await P(page, `battle-${skin}-${name}`, { x: p.x - r, y: p.y - r * 1.3, width: 2 * r, height: r * 1.8 });
    };
    await page.waitForTimeout(800);
    await shot("standing");
    for (const [dx, dy, name] of [[12, 0, "right"], [0, 12, "down"], [0, -12, "up"]] as const) {
      await page.evaluate(async ([dx, dy]) => {
        const w = window as any, me = w.__snap.players.find((p: any) => p.id === "me");
        for (let i = 0; i < 16; i++) { me.x += dx; me.y += dy; me.vx = dx * 20; me.vy = dy * 20; w.__push(); await new Promise((r) => setTimeout(r, 50)); }
      }, [dx, dy]);
      await shot(`walk-${name}`);
      await page.evaluate(() => { const w = window as any, me = w.__snap.players.find((p: any) => p.id === "me"); me.vx = me.vy = 0; w.__push(); });
      await page.waitForTimeout(900);
    }
    await P(page, `battle-${skin}-full`);
    await context.close();
  });
