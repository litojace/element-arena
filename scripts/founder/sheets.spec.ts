import { mkdirSync } from "node:fs";
import { test, type Page } from "@playwright/test";

/** Where the sheets go: docs/founder/ (OUT to look at them elsewhere first). */
const OUT = process.env.OUT ?? "docs/founder";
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

const AURAS = [
  ["keystone", "A · Keystone — platinum ring, keystone gems with a heart"],
  ["heart", "B · Heartbeat — a ring that beats, hearts rising"],
  ["sprout", "C · First sprout — leaves spiralling up, a gold seed"],
] as const;
// Four builds: a cat, a big-shelled tortoise, a winged bird, a floating octopus.
const CHAMPIONS = ["auralynx", "terradon", "halcyra", "shadopus"];

for (const [option, title] of AURAS)
  test(`aura sheet ${option}`, async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await sheetPage(page);
    await page.evaluate(
      ([o, t, c]) => (window as any).renderAuraSheet(o, t, c),
      [option, title, CHAMPIONS] as const,
    );
    await page.waitForFunction(() =>
      [...document.images].every((i) => i.complete && i.naturalWidth > 0),
    );
    await page.screenshot({ path: `${OUT}/aura-${option}.png`, fullPage: true });
  });

// ── Frames: each candidate on the player card and the Lobby's corner.
import { FRAMES, PALETTES } from "./frame-options.mjs";
import { openLobby } from "../../tests/visual/helpers";

const FRAME_OPTIONS = [
  ["keystone", "A · Keystone"],
  ["heart", "B · Winged heart"],
  ["sprout", "C · First sprout"],
] as const;
const uri = (s: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(s)}")`;
/** The candidate's rules, as collection-frames.css writes the Cup's. */
function frameCss(option: keyof typeof FRAMES) {
  const art = FRAMES[option]((PALETTES as any)[option]);
  const sel = '.raid-cosmetic-preview[data-cosmetic="founder-frame"]';
  return `${sel}{box-shadow:none}
${sel}::before{content:"";position:absolute;inset:-20%;z-index:1;background:center/100% 100% no-repeat;pointer-events:none;background-image:${uri(art.ring)}}
${sel}::after{content:"";position:absolute;z-index:2;background:center/contain no-repeat;pointer-events:none;top:-30%;left:50%;width:44%;height:31%;transform:translateX(-50%);background-image:${uri(art.crest)}}`;
}
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];
export const RAIDS = {
  clears: 4,
  totalClears: 5,
  highestPeril: 3,
  bestSeconds: null,
  titles: [],
  cosmetics: ["founder-frame"],
  bosses: { grumblecrag: { clears: 4, highestPeril: 3, bestSeconds: 90, runs: 6 } },
  loadout: { frame: "founder-frame" },
};

for (const [option, name] of FRAME_OPTIONS)
  for (const size of SIZES)
    test(`frame sheet ${option} ${size.name}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
        deviceScaleFactor: 2,
      });
      const page = await context.newPage();
      const color = "#" + (PALETTES as any)[option].main.slice(1);
      await page.addInitScript(
        ({ raids, color }) => {
          const w = window as any;
          w.__raids = raids;
          w.__accountPatch = { title: "Founder", titleColor: color };
        },
        { raids: RAIDS, color },
      );
      // Sheet-only: the portrait draws frames it knows; this one isn't in
      // the catalogue until the owner picks.
      await page.route(/\/apps\/client\/src\/portraits\.ts(?:\?|$)/, async (route) => {
        const response = await route.fetch();
        const body = (await response.text()).replace(
          "frame && frames.has(frame)",
          'frame && (frames.has(frame) || frame === "founder-frame")',
        );
        await route.fulfill({ response, body });
      });
      await openLobby(page);
      await page.addStyleTag({ content: frameCss(option) });
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${OUT}/frame-${option}-lobby-${size.name}.png` });
      await page.click("#account-profile");
      await page.locator(".profile-panel").waitFor();
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${OUT}/frame-${option}-card-${size.name}.png` });
      void name;
      await context.close();
    });

// A shipped frame at the same size, to compare the Lobby corner's name.
test("baseline winter-frame 667x375", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 667, height: 375 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.addInitScript((raids) => {
    (window as any).__raids = raids;
  }, { ...RAIDS, cosmetics: ["winter-frame"], loadout: { frame: "winter-frame" } });
  await openLobby(page);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/baseline-winter-lobby-667x375.png`, clip: { x: 0, y: 0, width: 340, height: 60 } });
  await context.close();
});

// ── Titles: each candidate on the player card in the six languages.
const TITLE_OPTIONS: Record<string, Record<string, string>> = {
  founder: {
    en: "Founder",
    vi: "Thành Viên Sáng Lập",
    es: "Miembro Fundador",
    "zh-Hans": "创始元老",
    ja: "創設メンバー",
    ko: "창립 멤버",
  },
  "day-one": {
    en: "Day One",
    vi: "Fan Từ Ngày Đầu",
    es: "Desde el Día Uno",
    "zh-Hans": "首日元老",
    ja: "初日からの仲間",
    ko: "첫날부터 함께",
  },
  "founding-fan": {
    en: "Founding Fan",
    vi: "Fan Cứng Đời Đầu",
    es: "Fan de la Primera Hora",
    "zh-Hans": "创始粉丝",
    ja: "はじまりのサポーター",
    ko: "원조 서포터",
  },
};
const TITLE_COLOR = process.env.TITLE_COLOR ?? "#8c9bff";
for (const [option, words] of Object.entries(TITLE_OPTIONS))
  for (const [lang, word] of Object.entries(words))
    test(`title sheet ${option} ${lang}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: 667, height: 375 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      });
      const page = await context.newPage();
      await page.addInitScript(
        ({ color, lang }) => {
          (window as any).__accountPatch = { title: "Founder", titleColor: color };
          // As `?lang=` leaves it (i18n/index.ts): the language kept.
          localStorage.setItem("ea-locale", lang);
        },
        { color: TITLE_COLOR, lang },
      );
      await openLobby(page);
      await page.click("#account-profile");
      await page.locator(".profile-panel .pf-card").waitFor();
      // The candidate's words in the title's Epic look (a glint): the title
      // isn't in the game yet, so its words are put in place here.
      await page.evaluate((word) => {
        for (const tag of document.querySelectorAll<HTMLElement>(".profile-panel .title-tag")) {
          tag.dataset.tier = "epic";
          tag.querySelector(":scope > span")!.textContent = word;
          const edge = tag.querySelector<HTMLElement>(".title-edge");
          if (edge) (edge.textContent = word), (edge.dataset.edge = word);
        }
      }, word);
      await page.waitForTimeout(3500);
      await page.locator(".profile-panel .pf-card").screenshot({ path: `${OUT}/title-${option}-${lang}.png` });
      await context.close();
    });

// ── The aura worn in a real duel, at battle size (the game's own aura
// renderer, collection-fx.ts, with the candidate patched in by id).
import { openHub, openPlayPanel, pickRoomMode, createRoom, pushUntilBattle } from "../../tests/visual/helpers";
for (const option of ["keystone", "heart", "sprout"])
  for (const size of [
    { name: "667x375", width: 667, height: 375, phone: true },
    { name: "1440x900", width: 1440, height: 900, phone: false },
  ])
    for (const champion of ["auralynx", "shadopus"])
      test(`battle aura ${option} ${champion} ${size.name}`, async ({ browser }) => {
        const context = await browser.newContext({
          viewport: { width: size.width, height: size.height },
          isMobile: size.phone,
          hasTouch: size.phone,
          deviceScaleFactor: 2,
        });
        const page = await context.newPage();
        await page.route(/\/skins\/collection-fx\.ts(?:\?|$)/, async (route) => {
          const response = await route.fetch();
          const marker = "if (drawRaidAura(g, id, x, y, now, reduced, front, flat, lift)) return true;";
          const body = await response.text();
          if (!body.includes(marker)) throw new Error("collection-fx.ts: aura hook marker not found");
          await route.fulfill({
            response,
            body: body.replace(
              marker,
              'if (id.startsWith("founder-aura-") && globalThis.__founderAura) { globalThis.__founderAura(g, id, now, reduced, front, flat); return true; }' + marker,
            ),
          });
        });
        await openHub(page);
        await page.addScriptTag({ type: "module", url: "/@fs" + process.cwd() + "/scripts/founder/aura-battle-hook.ts" });
        await page.waitForFunction(() => (globalThis as any).__founderAuraReady === true);
        await page.evaluate(
          ({ aura, champion }) => {
            const w = window as any;
            w.__room("pvp", { mode: "duel", phase: "lobby" });
            const me = w.__snap.players.find((p: any) => p.id === "me");
            me.raidLook = { aura };
            me.character = champion;
          },
          { aura: `founder-aura-${option}`, champion },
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
        await page.screenshot({ path: `${OUT}/battle-${option}-${champion}-${size.name}.png` });
        await context.close();
      });
