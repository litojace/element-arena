import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { openHub, pushUntilBattle, skipTour, startPractice } from "./helpers";

// The owner's evening of 14 Dec 2026 (build e0e853d, iPhone app): a Solo
// test, left from its panel, then Settings → Help → Getting started and Go
// on "Play your first match". In that bot match the joystick and the skill
// buttons took nothing and the fighter stood still while the bot fought.
// The Solo test's panel (<details id="practice-settings">, practice-panel.ts)
// was left open by its own Leave button and stayed in the page, hidden, and
// the battle read it as open (arena-scene.ts canControl). The next match,
// whatever it is, must take the keyboard and the touch controls.
async function newPlayer(page: Page) {
  await skipTour(page);
  await page.addInitScript(() => {
    const w = window as any;
    w.__economyPatch = {
      journey: {
        xp: 0,
        recent: [],
        season: {
          id: "2026-10",
          xp: 0,
          week: "2026-W43",
          goals: {},
          completed: [],
        },
        unlocked: [],
      },
    };
    w.__accountPatch = { title: null, titleColor: null };
    // Every input the client sends, to read what the fighter was told.
    w.__inputs = [];
    w.__emit = (ev: string, data: any) => {
      if (ev === "input") w.__inputs.push(data);
    };
  });
}
/**
 * A Solo test, left the way players leave it: its panel's Leave button
 * (the panel opens from its summary on a desktop, from the battle gear's
 * Settings → Practice on a phone).
 */
async function soloTestLeftFromItsPanel(page: Page, phone: boolean) {
  await page.evaluate(() => (window as any).__room("practice"));
  await startPractice(page);
  await pushUntilBattle(page);
  if (phone) {
    await page.tap("#battle-menu");
    await page.tap("#settings-practice");
  } else await page.click("#practice-settings > summary");
  const exit = page.locator("#practice-exit");
  await expect(exit).toBeVisible();
  if (phone) await exit.tap();
  else await exit.click();
  await page.evaluate(() => delete (window as any).__snap);
  await expect(page.locator("#lobby-play")).toBeVisible();
}
/**
 * The harness has no server bot: the room the bot-match request joins is a
 * practice room made into a match against a bot, as the server marks it.
 */
async function prepareBotRoom(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__room("practice");
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) => {
      if (ev !== "bot-match") return reply(ev, data);
      delete w.__snap.practice;
      w.__snap.vsBot = "easy";
      queueMicrotask(() => w.__push());
      return reply("practice", data);
    };
  });
}
/** Settings → Help → Getting started, then Go on "Play your first match". */
async function goFromSettings(page: Page, tap: boolean) {
  const press = (selector: string) =>
    tap ? page.tap(selector) : page.click(selector);
  await press("#home-settings");
  await press('[data-settings-tab="help"]');
  await press("#settings-guide");
  const go = '[data-guide] [data-guide-go="bot"]';
  await expect(page.locator(go)).toBeVisible();
  await prepareBotRoom(page);
  await press(go);
  await pushUntilBattle(page);
  await expect(page.locator("#battle-coach")).toBeVisible();
}
/** Keep snapshots coming until an input the client sent passes `what`. */
async function sent(page: Page, what: "move" | "skill") {
  await expect
    .poll(
      () =>
        page.evaluate((what) => {
          const w = window as any;
          w.__push();
          return w.__inputs.some((i: any) =>
            what === "move" ? i.dx !== 0 || i.dy !== 0 : i.skill >= 0,
          );
        }, what),
      { timeout: 15_000, message: `an input with a ${what}` },
    )
    .toBe(true);
}
const clearInputs = (page: Page) =>
  page.evaluate(() => ((window as any).__inputs = []));

test("the match after a Solo test takes the keyboard (Getting started's bot match, 1440x900)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await newPlayer(page);
  const errors = await openHub(page);
  await soloTestLeftFromItsPanel(page, false);
  await goFromSettings(page, false);

  await clearInputs(page);
  await page.keyboard.down("KeyD");
  await sent(page, "move");
  await page.keyboard.up("KeyD");
  await clearInputs(page);
  await page.keyboard.down("Digit1");
  await page.waitForTimeout(300);
  await page.keyboard.up("Digit1");
  await sent(page, "skill");
  expect(errors).toEqual([]);
});

/** A thumb held on the stick, pushed right; gives back its lift. */
async function holdStickRight(context: BrowserContext, page: Page) {
  const stick = (await page.locator(".touch-pad .joystick").boundingBox())!;
  const cx = stick.x + stick.width / 2,
    cy = stick.y + stick.height / 2;
  const cdp = await context.newCDPSession(page);
  const touchAt = (type: string, x: number) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y: cy, id: 1 }],
    });
  await touchAt("touchStart", cx);
  await touchAt("touchMove", cx + 40);
  return () => touchAt("touchEnd", cx + 40);
}

test("the match after a Solo test takes the stick and the skills (Getting started's bot match, 956x440)", async ({
  browser,
}) => {
  // The owner's iPhone, in landscape.
  const context = await browser.newContext({
    viewport: { width: 956, height: 440 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await newPlayer(page);
    const errors = await openHub(page);
    await soloTestLeftFromItsPanel(page, true);
    await goFromSettings(page, true);

    await clearInputs(page);
    const lift = await holdStickRight(context, page);
    await sent(page, "move");
    await lift();
    await clearInputs(page);
    await page.locator('.touch-pad [data-skill="0"]').tap();
    await sent(page, "skill");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// The panel's toggle event comes after the click that closed it. A room
// that stops being a Solo test in between (the match results, a rematch
// against a bot) has already removed the panel: nothing may look it up then.
test("closing the Solo test's panel as the room turns into a match throws nothing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await openHub(page);
  await page.evaluate(() => (window as any).__room("practice"));
  await startPractice(page);
  await pushUntilBattle(page);
  await page.click("#practice-settings > summary");
  await expect(page.locator("#practice-close")).toBeVisible();
  await page.evaluate(() => {
    const w = window as any;
    // One task: the click queues the toggle event, then the room changes.
    document.getElementById("practice-close")!.click();
    delete w.__snap.practice;
    w.__snap.vsBot = "easy";
    w.__push();
  });
  await expect(page.locator("#practice-settings")).toHaveCount(0);
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => setTimeout(done))),
  );
  expect(errors).toEqual([]);
});
