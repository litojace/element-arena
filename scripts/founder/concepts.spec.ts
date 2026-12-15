import { mkdirSync } from "node:fs";
import { test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pickRoomMode,
  pushUntilBattle,
} from "../../tests/visual/helpers";

/**
 * Round 2 of the Founder aura (owner, 15 Dec: livelier, more detailed, a
 * smaller keystone): each concept (aura-concepts.ts) and today's aura from
 * every side, and worn in a duel at 1x, for compose-concepts.py.
 */
const OUT = process.env.OUT ?? "test-results/founder-concepts";
mkdirSync(OUT, { recursive: true });
const SHEET_CSS = `
  body { margin: 0; padding: 18px; background: #14161f; color: #f4ecd8;
    font: 14px/1.3 Archivo, system-ui, sans-serif; width: max-content; }
  .title { font: 28px Anton, sans-serif; margin-bottom: 10px; }
  .sub { font-weight: 700; margin: 18px 0 8px; }
  .grid { display: grid; gap: 6px 10px; }
  .strip { display: flex; gap: 10px; }
  .cell { background: radial-gradient(ellipse at 50% 80%, #3a4152, #262b37 70%); border-radius: 8px; }
  .label { text-align: center; font-size: 13px; opacity: .85; margin-top: 3px; }
`;
const AURAS = [
  ["today", "founder-aura", "Today's Founder aura (for comparison)"],
  ["a", "founder-aura-a", "A · Keystone & runes"],
  ["b", "founder-aura-b", "B · Gem crown"],
  ["c", "founder-aura-c", "C · Rising halo"],
] as const;

async function sheetPage(page: Page) {
  await page.goto("/favicon.svg").catch(() => {});
  await page.setContent(
    `<!doctype html><html><head><style>${SHEET_CSS}</style></head><body></body></html>`,
  );
  await page.addScriptTag({
    type: "module",
    url: "/@fs" + process.cwd() + "/scripts/founder/aura-sheet-page.ts",
  });
  await page.waitForFunction(() => (window as any).sheetReady === true);
}

for (const [key, id, title] of AURAS)
  test(`concept sheet ${key}`, async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await sheetPage(page);
    await page.evaluate(
      ([i, t]) =>
        (window as any).renderAuraSheet(i, t, [
          "auralynx",
          "terradon",
          "halcyra",
          "shadopus",
        ]),
      [id, title] as const,
    );
    await page.waitForFunction(() =>
      [...document.images].every((i) => i.complete && i.naturalWidth > 0),
    );
    await page.screenshot({ path: `${OUT}/sides-${key}.png`, fullPage: true });
  });

for (const [key, id] of [...AURAS, ["none", null, ""]] as const)
  for (const champion of ["auralynx", "shadopus"])
    test(`concept duel ${key} ${champion}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: 667, height: 375 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 1,
      });
      const page = await context.newPage();
      await page.route(/\/skins\/collection-fx\.ts(?:\?|$)/, async (route) => {
        const response = await route.fetch();
        const marker =
          "if (drawRaidAura(g, id, x, y, now, reduced, front, flat, lift)) return true;";
        const body = await response.text();
        if (!body.includes(marker))
          throw new Error("collection-fx.ts: hook marker not found");
        await route.fulfill({
          response,
          body: body.replace(
            marker,
            "if (globalThis.__founderConcept?.(g, id, now, reduced, front, flat)) return true;" +
              marker,
          ),
        });
      });
      await openHub(page);
      await page.addScriptTag({
        type: "module",
        url: "/@fs" + process.cwd() + "/scripts/founder/concept-battle-hook.ts",
      });
      await page.waitForFunction(
        () => (globalThis as any).__founderConceptReady === true,
      );
      await page.evaluate(
        ({ aura, champion }) => {
          const w = window as any;
          w.__room("pvp", { mode: "duel", phase: "lobby" });
          const me = w.__snap.players.find((p: any) => p.id === "me");
          me.raidLook = { aura };
          me.character = champion;
        },
        { aura: id, champion },
      );
      await openPlayPanel(page);
      await pickRoomMode(page, "duel");
      await createRoom(page);
      await page.evaluate(() => {
        const w = window as any;
        w.__snap.phase = "playing";
        w.__snap.remaining = 90;
        w.__push();
      });
      await pushUntilBattle(page);
      for (let i = 0; i < 4; i++) {
        await page.evaluate(() => (window as any).__push());
        await page.waitForTimeout(400);
      }
      for (let i = 0; i < 8; i++) {
        await page.waitForTimeout(450);
        await page.evaluate(() => (window as any).__push());
        await page.screenshot({
          path: `${OUT}/duel-${key}-${champion}-${i}.png`,
        });
      }
      await context.close();
    });
