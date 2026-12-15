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
  // The sweep (owner, 15 Dec: paid rewards shine): a band of light crosses
  // the ring and the crest, cut to their own shapes by a mask, three times
  // as the frame appears, then rests (Poster: nothing runs for ever; frames
  // never turn, owner 18 Nov).
  const band = "linear-gradient(115deg, transparent 38%, rgba(255,255,255,.95) 48%, rgba(255,255,255,.95) 50%, transparent 60%)";
  return `${sel}{box-shadow:none}
@keyframes founder-sweep{from{background-position:120% 0,0 0}to{background-position:-20% 0,0 0}}
${sel}::before,${sel}::after{content:"";position:absolute;pointer-events:none;background-repeat:no-repeat;background-size:300% 100%,100% 100%;-webkit-mask:var(--art) center/100% 100% no-repeat;mask:var(--art) center/100% 100% no-repeat;animation:founder-sweep 1.6s ease-in-out .3s 3 both}
${sel}::before{--art:${uri(art.ring)};inset:-20%;z-index:1;background-image:${band},${uri(art.ring)}}
${sel}::after{--art:${uri(art.crest)};z-index:2;top:-30%;left:50%;width:44%;height:31%;transform:translateX(-50%);background-image:${band},${uri(art.crest)};background-size:300% 100%,contain;animation-delay:.55s}`;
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
      if (size.phone) {
        // The sweep, frame by frame: every animation held at one moment.
        const portrait = page.locator('.profile-panel .pf-card [data-cosmetic="founder-frame"]').first();
        for (let i = 0; i < 8; i++) {
          await page.evaluate((ms) => {
            for (const a of document.getAnimations()) {
              a.pause();
              a.currentTime = ms;
            }
          }, 300 + i * 200);
          // The ring reaches 20% past the portrait, the crest 30% above it.
          const b = (await portrait.boundingBox())!;
          const m = b.width * 0.4;
          await page.screenshot({
            path: `${OUT}/frame-${option}-sweep-${i}.png`,
            clip: { x: b.x - m, y: b.y - m, width: b.width + 2 * m, height: b.height + 2 * m },
          });
        }
      }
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
/** A supporter title's paint: its colour with a pale light, a sweep three
 * times as it shows, then still; a heart either side. */
function supporterTitleCss(color: string) {
  const heart = `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 18'><path d='M10 17C2 11 0 7.5 0 5A5 5 0 0 1 10 3A5 5 0 0 1 20 5C20 7.5 18 11 10 17Z' fill='${color}' stroke='#0d0d0f' stroke-width='1.6'/></svg>`,
  )}")`;
  const t = ':root[data-ui="poster"] .title-tag[data-look="supporter"]';
  return `@keyframes supporter-sweep{from{background-position:110% 0,0 0}to{background-position:-10% 0,0 0}}
${t} > span{-webkit-text-fill-color:transparent;-webkit-background-clip:text;background-clip:text;
background-image:linear-gradient(100deg,transparent 40%,#fff 49%,#fff 51%,transparent 60%),linear-gradient(180deg,color-mix(in srgb,var(--title) 30%,#fff),var(--title) 55%,color-mix(in srgb,var(--title) 80%,#fff) 100%);
background-size:300% 100%,100% 100%;background-repeat:no-repeat;animation:supporter-sweep 1.8s ease-in-out .4s 3 both}
${t} > i:not(.supporter-mark){display:none}
${t} > .supporter-mark{flex:none;width:.85em;height:.78em;background:${heart} center/contain no-repeat}`;
}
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
      await page.addStyleTag({ content: supporterTitleCss(TITLE_COLOR) });
      await page.evaluate((word) => {
        for (const tag of document.querySelectorAll<HTMLElement>(".profile-panel .title-tag")) {
          tag.dataset.look = "supporter";
          tag.querySelector(":scope > span")!.textContent = word;
          const edge = tag.querySelector<HTMLElement>(".title-edge");
          if (edge) (edge.textContent = word), (edge.dataset.edge = word);
          // A heart either side, drawn (no font has one: CLAUDE.md rule 9).
          for (const end of ["afterbegin", "beforeend"] as const)
            tag.insertAdjacentHTML(end, '<i class="supporter-mark" aria-hidden="true"></i>');
        }
      }, word);
      // At rest (after its three sweeps), as most players will see it.
      await page.waitForTimeout(500);
      await page.evaluate(() => {
        for (const a of document.getAnimations()) a.finish();
      });
      await page.locator(".profile-panel .pf-card").screenshot({ path: `${OUT}/title-${option}-${lang}.png` });
      if (option === "founder" && (lang === "vi" || lang === "en")) {
        const tag = page.locator(".profile-panel .pf-card .title-tag").first();
        for (let i = 0; i < 6; i++) {
          await page.evaluate((ms) => {
            for (const a of document.getAnimations()) {
              a.pause();
              a.currentTime = ms;
            }
          }, 400 + i * 350);
          const b = (await tag.boundingBox())!;
          await page.screenshot({
            path: `${OUT}/title-shimmer-${lang}-${i}.png`,
            clip: { x: b.x - 12, y: b.y - 10, width: b.width + 24, height: b.height + 20 },
          });
        }
      }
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
