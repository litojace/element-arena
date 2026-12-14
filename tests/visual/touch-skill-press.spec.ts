import { expect, test, type Page } from "@playwright/test";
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

for (const phone of PHONES)
  test(`a skill pressed in a battle casts at once, at the nearest enemy, at ${phone.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: phone.width, height: phone.height },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    try {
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
      await page.evaluate(() =>
        (window as any).__room("pvp", { mode: "ffa", phase: "playing" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      // Mid-round: the round must not end while the test presses.
      await page.evaluate(() => {
        const w = window as any;
        w.__snap.remaining = 95;
        w.__push();
      });
      await page.waitForTimeout(200);
      await snap(page, info, `touch-skill-rest-${phone.name}`);
      const me = await page.evaluate(() => {
        const p = (window as any).__snap.players.find(
          (q: any) => q.id === "me",
        );
        return { x: p.x, y: p.y };
      });
      const nearest = await page.evaluate(
        ([x, y]) =>
          (window as any).__snap.players
            .filter((q: any) => q.id !== "me" && q.hp > 0)
            .map((q: any) => Math.hypot(q.x - x, q.y - y))
            .sort((a: number, b: number) => a - b)[0],
        [me.x, me.y],
      );
      const cdp = await context.newCDPSession(page);
      const touch = (type: string, points: { x: number; y: number }[]) =>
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
      const casts = () =>
        page.evaluate(() =>
          (window as any).__inputs.filter((i: any) => i.skill === 0),
        );
      // Static Lance, a shot that reads the aim: down, and held there.
      const lance = await centre(page, '#mobile-controls [data-skill="0"]');
      // Ready (the round's start can leave it off for a moment).
      await expect(
        page.locator('#mobile-controls [data-skill="0"]'),
      ).toBeEnabled();
      await page.evaluate(() => ((window as any).__inputs = []));
      await touch("touchStart", [lance]);
      // Cast while the finger is still down (no touchEnd yet), at the
      // nearest enemy. A slow page sends its inputs late: wait for it.
      await expect
        .poll(async () => (await casts()).length, {
          timeout: 5000,
        })
        .toBe(1);
      const cast = await casts();
      expect(cast).toHaveLength(1);
      expect(
        Math.abs(
          Math.hypot(cast[0].aimX - me.x, cast[0].aimY - me.y) - nearest,
        ),
      ).toBeLessThan(40);
      await snap(page, info, `touch-skill-pressed-${phone.name}`);
      // Sliding the finger and lifting it casts nothing more.
      for (let i = 1; i <= 6; i++)
        await touch("touchMove", [{ x: lance.x - i * 10, y: lance.y }]);
      await touch("touchEnd", []);
      await page.waitForTimeout(1000);
      expect(await casts()).toHaveLength(1);
      await expect(
        page.locator(
          "#mobile-controls .touch-aim-wheel, #mobile-controls .touch-cancel",
        ),
      ).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
