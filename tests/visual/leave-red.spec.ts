import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openLobby,
  openPlayPanel,
  pushUntilBattle,
  settle,
  snap,
  startPractice,
} from "./helpers";

// Leaving is red, everywhere in the game (owner, 5 and 6 Dec 2026): every
// button that leaves something is the one red block (--hot-fill) with
// white words, in Poster (themes/poster/leave.css). Each check below reads
// the button's computed fill and words and compares them with the token,
// resolved through a canvas (Poster's colours can come back as oklch()).

/** A CSS colour as [r, g, b, a] (0–255), read through a canvas. */
const rgbaOf = (page: Page, css: string) =>
  page.evaluate((c) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data];
  }, css);

/** The token's red, and white. */
async function expected(page: Page) {
  const hot = await page.evaluate(() =>
    getComputedStyle(document.documentElement)
      .getPropertyValue("--hot-fill")
      .trim(),
  );
  expect(hot).not.toBe("");
  // Pressed, hovered or focused: the recipe's darker red, read from a
  // probe so the browser resolves its color-mix().
  const press = await page.evaluate(() => {
    const probe = document.createElement("i");
    probe.style.color = "var(--leave-fill-press)";
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  });
  return {
    red: await rgbaOf(page, hot),
    press: await rgbaOf(page, press),
    white: [255, 255, 255, 255],
  };
}

/** Is this leave button the red block with white icon and words? */
async function expectRed(page: Page, selector: string, minHeight = 40) {
  const { red, press, white } = await expected(page);
  const el = page.locator(selector).first();
  await expect(el, selector).toBeVisible();
  await settle(page);
  const look = await el.evaluate((node) => {
    const s = getComputedStyle(node);
    const svg = node.querySelector("svg");
    return {
      // The fill, or the colours of a background drawn as a gradient (the
      // party ticket's stub cuts its notch with one, #955).
      fills: [
        s.backgroundColor,
        ...(s.backgroundImage.match(/rgba?\([^)]*\)/g) ?? []),
      ],
      ink: s.color,
      icon: svg ? getComputedStyle(svg).color : s.color,
      words: [...node.querySelectorAll("span, small, b")]
        .filter((n) => (n as HTMLElement).offsetWidth > 0)
        .map((n) => getComputedStyle(n).color),
      height: node.getBoundingClientRect().height,
    };
  });
  const fills = [];
  for (const f of look.fills) fills.push(await rgbaOf(page, f));
  expect(
    fills.some((f) => [red, press].some((r) => r.join() === f.join())),
    `${selector} fill: ${JSON.stringify(fills)}`,
  ).toBe(true);
  expect(await rgbaOf(page, look.ink), `${selector} words`).toEqual(white);
  expect(await rgbaOf(page, look.icon), `${selector} icon`).toEqual(white);
  for (const w of look.words)
    expect(await rgbaOf(page, w), `${selector} line`).toEqual(white);
  expect(look.height, `${selector} touch target`).toBeGreaterThanOrEqual(
    minHeight,
  );
}

const SCREENS = [
  { name: "667x375", viewport: { width: 667, height: 375 }, touch: true },
  { name: "844x390", viewport: { width: 844, height: 390 }, touch: true },
  { name: "852x393", viewport: { width: 852, height: 393 }, touch: true },
  { name: "desktop", viewport: { width: 1440, height: 900 }, touch: false },
];
const LANGS = (process.env.LEAVE_LANGS ?? "en").split(",");

for (const s of SCREENS)
  for (const lang of s.name === "667x375" ? LANGS : ["en"])
    test.describe(`${s.name}${lang === "en" ? "" : ` ${lang}`}`, () => {
      test.use({
        viewport: s.viewport,
        hasTouch: s.touch,
        isMobile: s.touch,
        ...(lang === "en" ? {} : { locale: lang }),
      });
      const tag = `${s.name}${lang === "en" ? "" : `-${lang}`}`;

      test("the party bar's Leave party is red", async ({ page }, info) => {
        const errors = await openLobby(page);
        const me = "11111111-1111-4111-8111-111111111111",
          pal = "33333333-3333-4333-8333-333333333333";
        await page.evaluate(
          ([me, pal]) =>
            (window as any).__sock.fire("party", {
              code: "PARTY2",
              leader: me,
              members: [
                { id: me, name: "tester", character: "voltkit" },
                { id: pal, name: "Pal", character: "tidefin" },
              ],
            }),
          [me, pal],
        );
        await expect(page.locator("#lobby-party-bar")).toBeVisible();
        // Folded into its chip at first (owner, 6 Dec): a tap unfolds it.
        await page.locator("#lobby-party-chip").click();
        // Drawn 26 px tall over the stage, it answers a 44 px finger
        // through its ::after (lobby.css).
        await expectRed(page, '[data-lobby-action="leave-party"]', 26);
        await snap(page, info, `leave-party-${tag}`);
        expect(errors).toEqual([]);
      });

      test("Settings' Log out is red", async ({ page }, info) => {
        const errors = await openHub(page);
        await page.locator("#home-settings").click();
        await page.locator('[data-settings-tab="account"]').click();
        await expectRed(page, "#settings-logout");
        await snap(page, info, `settings-logout-${tag}`);
        expect(errors).toEqual([]);
      });

      test("Exit test mode is red", async ({ page }, info) => {
        const errors = await openHub(page);
        await page.evaluate(() => (window as any).__room("practice"));
        await openPlayPanel(page);
        await startPractice(page);
        await pushUntilBattle(page);
        // A touch screen opens it from Settings; a desktop has its own
        // corner summary.
        if (s.touch) {
          await page.click("#battle-menu");
          await page.click("#settings-practice");
        } else await page.click("#practice-settings > summary");
        await expectRed(page, "#practice-exit");
        await snap(page, info, `practice-exit-${tag}`);
        expect(errors).toEqual([]);
      });

      test("a result sheet's Back to menu is red", async ({ page }, info) => {
        const errors = await openHub(page);
        await page.evaluate(() => (window as any).__room("practice"));
        await openPlayPanel(page);
        await startPractice(page);
        await pushUntilBattle(page);
        await page.evaluate(() => {
          const w = window as any;
          delete w.__snap.practice;
          Object.assign(w.__snap, {
            phase: "finished",
            matchId: "leave-red",
            winner: "me",
            vsBot: true,
            scores: { me: 3, "target-ABC123": 0 },
          });
          w.__push();
        });
        // At rest: the sheet's own rule for it (sheets.css, D10) once
        // outweighed the recipe, which only won while it was pressed, so
        // the pointer moves off it first.
        await page.mouse.move(1, 1);
        await page.evaluate(() =>
          (document.activeElement as HTMLElement)?.blur(),
        );
        await expectRed(page, "#return");
        await snap(page, info, `result-return-${tag}`);
        expect(errors).toEqual([]);
      });

      test("Leave raid in Settings is red", async ({ page }, info) => {
        const errors = await openHub(page);
        await page.evaluate(() =>
          (window as any).__room("raid", { boss: "grumblecrag" }),
        );
        await openPlayPanel(page);
        await createRoom(page);
        await pushUntilBattle(page);
        await page.click("#battle-menu");
        await expectRed(page, "#exit-room");
        await snap(page, info, `leave-raid-${tag}`);
        expect(errors).toEqual([]);
      });
    });

// The rest are drawn by screens a test reaches only through a whole raid,
// spectating or fishing; their markup here is the screens' own (the same
// classes, ids and containers), so the same rules reach them.
test("every other leave control is red too", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const errors = await openHub(page);
  await page.evaluate(() => {
    const icon = `<svg class="button-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4z" fill="currentColor"/></svg>`;
    const host = document.createElement("div");
    host.id = "leave-fixtures";
    host.style.cssText =
      "position:fixed;inset:0;z-index:99999;display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start;padding:8px;background:#222";
    host.innerHTML =
      // A raid's / the Spire's result sheet: Exit (raid-ui.ts, spire-ui.ts).
      `<div id="arena-overlay" class="is-sheet" style="position:static"><div class="ui-actions"><button type="button" class="ui-btn is-danger" id="raid-exit">${icon}<span>Exit</span></button><button class="secondary btn-secondary leave-button" id="watch-stop">${icon}<span>Stop watching</span></button></div></div>` +
      // The room's watch panel (room-view.ts).
      `<section class="ui-panel room-watch"><footer class="ui-panel-foot"><div class="ui-actions"><button type="button" class="ui-btn is-danger" id="stop-watching">${icon}<span>Stop watching</span></button></div></footer></section>` +
      // Fighters opened from a room (roster-view.ts).
      `<section class="ui-panel"><header class="ui-panel-head"><button type="button" class="ui-icon-btn ui-close is-danger" data-roster-leave aria-label="Leave the room">${icon}</button></header></section>` +
      // The Plaza's fishing (plaza-scene.ts).
      `<div class="plaza-layer" style="position:relative;width:200px;height:60px"><button type="button" class="pz-fish-exit" style="position:static">✕<span>Leave</span></button></div>` +
      // The title screen's Log out (accounts.ts), and the class for new ones.
      `<button class="quiet" id="account-logout" aria-label="Log out" style="display:inline-flex">${icon}<span>Log out</span></button>` +
      `<button type="button" class="ui-btn is-leave" id="new-leave">${icon}<span>Leave</span></button>`;
    // The page's own overlay keeps its id; the fixture's sheet stands in.
    const real = document.getElementById("arena-overlay");
    if (real) real.id = "arena-overlay-real";
    document.body.append(host);
  });
  for (const selector of [
    "#raid-exit",
    "#watch-stop",
    "#stop-watching",
    "[data-roster-leave]",
    ".pz-fish-exit",
    "#leave-fixtures #account-logout",
    "#new-leave",
  ])
    // Their size comes from screens these stand-ins don't rebuild; the
    // real ones keep the size their own specs check.
    await expectRed(page, selector, 0);
  expect(errors).toEqual([]);
});
