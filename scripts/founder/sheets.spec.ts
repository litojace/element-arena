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
 * The Founder aura's review pictures (docs/founder/): the real aura from
 * every side, and worn in a duel at 1x next to the Solar aura and no aura,
 * for compose.py. The frame, the title and the Shop's previews come from
 * the visual specs (founder-cosmetics.spec.ts, founder-pack.spec.ts) with
 * VISUAL_SHOTS.
 */
const OUT = process.env.OUT ?? "test-results/founder-sheets";
mkdirSync(OUT, { recursive: true });

const SHEET_CSS = `
  body { margin: 0; padding: 18px; background: #14161f; color: #f4ecd8;
    font: 14px/1.3 Archivo, system-ui, sans-serif; width: max-content; }
  .title { font: 28px Anton, sans-serif; letter-spacing: .02em; margin-bottom: 10px; }
  .sub { font-weight: 700; margin: 18px 0 8px; }
  .grid { display: grid; gap: 6px 10px; }
  .strip { display: flex; gap: 10px; }
  .cell { background: radial-gradient(ellipse at 50% 80%, #3a4152, #262b37 70%); border-radius: 8px; }
  .label { text-align: center; font-size: 13px; opacity: .85; margin-top: 3px; }
`;

async function sheetPage(page: Page) {
  await page.setContent(
    `<!doctype html><html><head><style>${SHEET_CSS}</style></head><body></body></html>`,
  );
  await page.addScriptTag({
    type: "module",
    url: "/@fs" + process.cwd() + "/scripts/founder/aura-sheet-page.ts",
  });
  await page.waitForFunction(() => (window as any).sheetReady === true);
}

// Four builds: a cat, a big-shelled tortoise, a winged bird, a floating octopus.
const CHAMPIONS = ["auralynx", "terradon", "halcyra", "shadopus"];

test("the Founder aura from every side", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto("/favicon.svg").catch(() => {});
  await sheetPage(page);
  await page.evaluate(
    ([c]) =>
      (window as any).renderAuraSheet(
        "founder-aura",
        "Founder aura, the real one, as every screen draws it",
        c,
      ),
    [CHAMPIONS] as const,
  );
  await page.waitForFunction(() =>
    [...document.images].every((i) => i.complete && i.naturalWidth > 0),
  );
  await page.screenshot({ path: `${OUT}/aura-sides.png`, fullPage: true });
});

// In a duel at 667x375, 1x (a player's phone): the Founder aura, the Solar
// aura (Lv 80) and none, for compose.py's side by side and its measure of
// how much each changes round the feet.
for (const [name, aura] of [
  ["founder", "founder-aura"],
  ["solar", "solar-aura"],
  ["none", null],
] as const)
  for (const champion of ["auralynx", "shadopus"])
    test(`a duel at 1x: ${name} on ${champion}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: 667, height: 375 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 1,
      });
      const page = await context.newPage();
      await openHub(page);
      await page.evaluate(
        ({ aura, champion }) => {
          const w = window as any;
          w.__room("pvp", { mode: "duel", phase: "lobby" });
          const me = w.__snap.players.find((p: any) => p.id === "me");
          me.raidLook = { aura };
          me.character = champion;
        },
        { aura, champion },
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
      for (let i = 0; i < 6; i++) {
        await page.evaluate(() => (window as any).__push());
        await page.waitForTimeout(400);
      }
      await page.screenshot({ path: `${OUT}/duel-${name}-${champion}.png` });
      // Eight more moments, for compose.py's average (both auras move).
      for (let i = 0; i < 8; i++) {
        await page.waitForTimeout(450);
        await page.evaluate(() => (window as any).__push());
        await page.screenshot({
          path: `${OUT}/duel-${name}-${champion}-${i}.png`,
        });
      }
      await context.close();
    });
