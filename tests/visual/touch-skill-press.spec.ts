import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  openHub,
  openPlayPanel,
  createRoom,
  pushUntilBattle,
  snap,
} from "./helpers";

/**
 * Skills on phones cast on the press (owner, 14 Dec 2026: no hold or drag
 * to aim, fewer mistakes in a tense fight), at the automatic aim: the
 * locked enemy, else the nearest. A finger moving or lifting afterwards
 * changes nothing.
 */

async function mount(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/touch-skill-page", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: `<style>body{margin:0;background:#101a30}.mobile-tools,.rotate-hint{display:none}.touch-pad{display:flex;gap:30px;padding:50px 50px 50px 50px}.joystick-area{width:150px;height:150px;touch-action:none;background:#263554}.joystick-knob{display:block;width:24px;height:24px;background:gold}.touch-buttons{position:relative;width:300px;height:250px;margin-top:60px}.touch-buttons button{position:absolute;touch-action:none}</style><body></body>`,
    }),
  );
  await page.goto("/touch-skill-page");
  await page.evaluate(async () => {
    document.hasFocus = () => true;
    const { touchRecovery } = await import("/touch-recovery.ts");
    touchRecovery();
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
  return errors;
}

const centre = async (page: Page, selector: string) => {
  const box = (await page.locator(selector).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};
const pointer = (
  page: Page,
  type: string,
  id: number,
  at: { x: number; y: number },
) =>
  page.dispatchEvent("body", type, {
    pointerId: id,
    pointerType: "touch",
    isPrimary: false,
    buttons: type === "pointerup" ? 0 : 1,
    clientX: at.x,
    clientY: at.y,
  });
async function press(page: Page, selector: string, id: number) {
  const at = await centre(page, selector);
  await page.dispatchEvent(selector, "pointerdown", {
    pointerId: id,
    pointerType: "touch",
    isPrimary: false,
    buttons: 1,
    clientX: at.x,
    clientY: at.y,
  });
  return at;
}
async function dragTo(
  page: Page,
  id: number,
  from: { x: number; y: number },
  to: { x: number; y: number },
) {
  for (let i = 1; i <= 5; i++)
    await pointer(page, "pointermove", id, {
      x: from.x + ((to.x - from.x) * i) / 5,
      y: from.y + ((to.y - from.y) * i) / 5,
    });
}
const fired = (page: Page) => page.evaluate(() => (window as any).__fired);

test("every skill fires on the press; moving or lifting the finger adds nothing", async ({
  page,
}) => {
  const errors = await mount(page);
  for (const [n, slot] of [0, 1, 2].entries()) {
    const id = 31 + slot;
    const at = await press(page, `[data-skill="${slot}"]`, id);
    // Cast before the finger lifts.
    expect((await fired(page)).at(-1)).toEqual({ skill: slot });
    expect((await fired(page)).length).toBe(n + 1);
    await dragTo(page, id, at, { x: at.x - 60, y: at.y - 20 });
    await pointer(page, "pointerup", id, { x: at.x - 60, y: at.y - 20 });
    expect((await fired(page)).length).toBe(n + 1);
  }
  // A cancelled contact after the press takes nothing back, and casts
  // nothing more.
  await press(page, '[data-skill="0"]', 35);
  await page.dispatchEvent("body", "pointercancel", {
    pointerId: 35,
    pointerType: "touch",
  });
  expect((await fired(page)).length).toBe(4);
  // No drag circle and no cancel spot on the pad.
  await expect(page.locator(".touch-aim-wheel, .touch-cancel")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the stick and a held basic attack go on while a skill is pressed", async ({
  page,
}) => {
  const errors = await mount(page);
  const stick = page.locator(".joystick-area");
  // Faint at rest, bright under the thumb.
  await expect(stick).not.toHaveClass(/is-held/);
  const home = await centre(page, ".joystick-area");
  await page.dispatchEvent(".joystick-area", "pointerdown", {
    pointerId: 41,
    pointerType: "touch",
    isPrimary: true,
    buttons: 1,
    clientX: home.x,
    clientY: home.y,
  });
  await expect(stick).toHaveClass(/is-held/);
  await pointer(page, "pointermove", 41, { x: home.x + 60, y: home.y });
  await press(page, '[data-action="attack"]', 42);
  const at = await press(page, '[data-skill="0"]', 43);
  expect(await fired(page)).toEqual([{ basic: true }, { skill: 0 }]);
  const held = await page.evaluate(() => {
    const c = (window as any).__touch;
    return { dx: c.dx, basic: c.basic, held: c.input.pointers.size };
  });
  expect(held.dx).toBeGreaterThan(0.5);
  expect(held).toMatchObject({ basic: true, held: 2 });
  await pointer(page, "pointerup", 43, at);
  expect(await fired(page)).toEqual([{ basic: true }, { skill: 0 }]);
  expect(await page.evaluate(() => (window as any).__touch.basic)).toBe(true);
  await page.dispatchEvent("body", "pointerup", {
    pointerId: 41,
    pointerType: "touch",
  });
  await expect(stick).not.toHaveClass(/is-held/);
  expect(errors).toEqual([]);
});

test("a button an enemy stands behind fades, and comes back", async ({
  page,
}) => {
  const errors = await mount(page);
  const at = await centre(page, '[data-skill="1"]');
  await page.evaluate(
    ([x, y]) => (window as any).__touch.setCovered([x], [y], 1),
    [at.x, at.y],
  );
  await expect(page.locator('[data-skill="1"]')).toHaveClass(/is-behind/);
  await expect(page.locator('[data-skill="0"]')).not.toHaveClass(/is-behind/);
  await page.evaluate(() => (window as any).__touch.setCovered([], [], 0));
  await expect(page.locator('[data-skill="1"]')).not.toHaveClass(/is-behind/);
  expect(errors).toEqual([]);
});

/** The phones the battle is checked on, with their safe areas. */
const PHONES = [
  { name: "667x375", width: 667, height: 375, inset: [0, 0, 0] },
  { name: "844x390", width: 844, height: 390, inset: [47, 47, 21] },
  { name: "852x393-island", width: 852, height: 393, inset: [59, 59, 21] },
];
type Phone = (typeof PHONES)[number];
type Spot = { x: number; y: number };

/**
 * A match on `phone` (a free-for-all unless `mode` says), mid-round,
 * recording the inputs it sends; `character` swaps your fighter in. CDP touches: `touch` with the points
 * down (ids 1, 2… in order).
 */
async function openBattle(
  browser: Browser,
  phone: Phone,
  character?: string,
  mode: "ffa" | "duel" = "ffa",
) {
  const context = await browser.newContext({
    viewport: { width: phone.width, height: phone.height },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.addInitScript(([left, right, bottom]) => {
    const w = window as any;
    w.__inputs = [];
    w.__emit = (event: string, input: any) => {
      if (event === "input")
        w.__inputs.push({ ...input, at: performance.now() });
    };
    const set = () => {
      for (const [k, v] of Object.entries({ left, right, bottom, top: 0 }))
        document.documentElement.style.setProperty(`--safe-${k}`, `${v}px`);
    };
    if (document.documentElement) set();
    document.addEventListener("DOMContentLoaded", set);
  }, phone.inset);
  const errors = await openHub(page);
  await page.evaluate(
    (mode) => (window as any).__room("pvp", { mode, phase: "playing" }),
    mode,
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  // Mid-round: the round must not end while the test presses.
  await page.evaluate((character) => {
    const w = window as any;
    w.__snap.remaining = 95;
    if (character)
      w.__snap.players.find((q: any) => q.id === "me").character = character;
    w.__push();
  }, character);
  await page.waitForTimeout(200);
  const me: Spot = await page.evaluate(() => {
    const p = (window as any).__snap.players.find((q: any) => q.id === "me");
    return { x: p.x, y: p.y };
  });
  const enemy: Spot = await page.evaluate(
    ([x, y]) =>
      (window as any).__snap.players
        .filter((q: any) => q.id !== "me" && q.hp > 0)
        .map((q: any) => ({ x: q.x, y: q.y, d: Math.hypot(q.x - x, q.y - y) }))
        .sort((a: any, b: any) => a.d - b.d)[0],
    [me.x, me.y],
  );
  const cdp = await context.newCDPSession(page);
  const touch = (type: string, points: Spot[]) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: points.map((p, i) => ({
        x: p.x,
        y: p.y,
        id: i + 1,
        radiusX: 4,
        radiusY: 4,
        force: 1,
      })),
    });
  const casts = (slot: number) =>
    page.evaluate(
      (slot) => (window as any).__inputs.filter((i: any) => i.skill === slot),
      slot,
    );
  /** Wait for skill `slot` to be ready, then forget the inputs so far. */
  const ready = async (slot: number) => {
    // The round's start can leave it off for a moment.
    await expect(
      page.locator(`#mobile-controls [data-skill="${slot}"]`),
    ).toBeEnabled();
    await page.evaluate(() => ((window as any).__inputs = []));
  };
  /** Cast before any finger lifts: a slow page sends its inputs late. */
  const castOnce = async (slot: number) => {
    await expect
      .poll(async () => (await casts(slot)).length, { timeout: 5000 })
      .toBe(1);
    return (await casts(slot))[0];
  };
  return { context, page, errors, me, enemy, touch, casts, ready, castOnce };
}

for (const phone of PHONES)
  test(`a skill pressed in a battle casts at once, at the nearest enemy, at ${phone.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const b = await openBattle(browser, phone);
    try {
      const { page, me, enemy, touch, casts } = b;
      await snap(page, info, `touch-skill-rest-${phone.name}`);
      // Static Lance, a shot that reads the aim: down, and held there.
      const lance = await centre(page, '#mobile-controls [data-skill="0"]');
      await b.ready(0);
      await touch("touchStart", [lance]);
      const cast = await b.castOnce(0);
      expect(
        Math.hypot(cast.aimX - enemy.x, cast.aimY - enemy.y),
        `aim ${cast.aimX},${cast.aimY}; me ${me.x},${me.y}`,
      ).toBeLessThan(40);
      await snap(page, info, `touch-skill-pressed-${phone.name}`);
      // Sliding the finger and lifting it casts nothing more.
      for (let i = 1; i <= 6; i++)
        await touch("touchMove", [{ x: lance.x - i * 10, y: lance.y }]);
      await touch("touchEnd", []);
      await page.waitForTimeout(1000);
      expect(await casts(0)).toHaveLength(1);
      await expect(
        page.locator(
          "#mobile-controls .touch-aim-wheel, #mobile-controls .touch-cancel",
        ),
      ).toHaveCount(0);
      expect(b.errors).toEqual([]);
    } finally {
      await b.context.close();
    }
  });

test("Moon Hop with the stick pushed away from the enemy escapes that way", async ({
  browser,
}, info) => {
  test.setTimeout(120_000);
  const phone = PHONES[1];
  // A duel: one enemy, so "away" can only mean away from it (in a
  // free-for-all the automatic aim may pick another enemy than the test).
  const b = await openBattle(browser, phone, "astrabun", "duel");
  try {
    const { page, me, enemy, touch } = b;
    // Away from the enemy, on the screen (the court's axes).
    const away = { x: me.x - enemy.x, y: me.y - enemy.y };
    const len = Math.hypot(away.x, away.y);
    // From the stick's own centre: a touch on the stick reads from there.
    const stickFrom = await centre(page, "#mobile-controls .joystick-area");
    const stickTo = {
      x: stickFrom.x + (away.x / len) * 55,
      y: stickFrom.y + (away.y / len) * 55,
    };
    const hop = await centre(page, '#mobile-controls [data-skill="0"]');
    await b.ready(0);
    await touch("touchStart", [stickFrom]);
    for (let i = 1; i <= 4; i++)
      await touch("touchMove", [
        {
          x: stickFrom.x + ((stickTo.x - stickFrom.x) * i) / 4,
          y: stickFrom.y + ((stickTo.y - stickFrom.y) * i) / 4,
        },
      ]);
    await touch("touchStart", [stickTo, hop]);
    const cast = await b.castOnce(0);
    await snap(page, info, `touch-skill-escape-${phone.name}`);
    // Away from the enemy, not at it.
    const dot =
      (cast.aimX - me.x) * (enemy.x - me.x) +
      (cast.aimY - me.y) * (enemy.y - me.y);
    expect(
      dot,
      `aim ${cast.aimX},${cast.aimY}; me ${me.x},${me.y}; enemy ${enemy.x},${enemy.y}; stick ${cast.dx},${cast.dy}`,
    ).toBeLessThan(0);
    await touch("touchEnd", []);
    expect(b.errors).toEqual([]);
  } finally {
    await b.context.close();
  }
});
