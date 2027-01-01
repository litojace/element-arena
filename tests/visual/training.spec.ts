import { expect, test, type Browser, type Page } from "@playwright/test";
import { leadsOut, TRAINING_STEPS } from "../../packages/shared/src/training";
import { exposeBattleGame, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { newGuest } from "./new-guest";
import {
  controlOf,
  blocked,
  coveredUp,
  fingers,
  finished,
  GAME,
  hammerWhenItShows,
  hostTraining,
  lesson,
  letStickGo,
  middle,
  newAccount,
  newPlayer,
  pressStep,
  pushStick,
  startTraining,
  untilStop,
  walkToTheSpot,
  watchWraps,
  wayShown,
  wrappedAnew,
} from "./training-play";

/*
 * The training match (docs/onboarding.md), played on the server's own room
 * in the page (harness/training-room.ts): by touch from PLAY to choosing a
 * fighter, by keys, and out of it by Skip.
 */
const PHONES = [
  { width: 667, height: 375, lang: "es" },
  { width: 844, height: 390, lang: "en" },
  { width: 852, height: 393, lang: "vi" },
  { width: 667, height: 375, lang: "ko" },
  { width: 956, height: 440, lang: "zh-Hans" },
  { width: 1180, height: 820, lang: "ja" },
];
const LAST = TRAINING_STEPS.length - 1;
const at = (id: string) => TRAINING_STEPS.findIndex((s) => s.id === id);
const CURTAIN = at("curtain"),
  DASH = at("dash");
const STICK = "#mobile-controls .joystick";

async function phone(
  browser: Browser,
  { width, height, lang }: (typeof PHONES)[number],
) {
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  return page;
}
/** The dash on a desktop's bar. */
const DASH_TILE = '.movement-ability:has(kbd[data-action="dash"])';
const stepNow = async (page: Page) => (await lesson(page))?.step;

/** The ring is on the control, the line on the screen and off the ring. */
async function expectGuideOn(page: Page, control: string) {
  await expect
    .poll(() =>
      page.evaluate((selector) => {
        const box = (s: string) =>
          document.querySelector(s)!.getBoundingClientRect();
        const ring = box(".tg-ring"),
          on = box(selector),
          words = box(".tg-words");
        const off = Math.max(
          Math.abs(ring.x + ring.width / 2 - (on.x + on.width / 2)),
          Math.abs(ring.y + ring.height / 2 - (on.y + on.height / 2)),
        );
        const problems: string[] = [];
        if (off > 2) problems.push(`the ring is ${off} px off the control`);
        if (ring.width < on.width) problems.push("the ring is too small");
        if (
          words.x < 0 ||
          words.y < 0 ||
          words.right > innerWidth ||
          words.bottom > innerHeight
        )
          problems.push("the line leaves the screen");
        if (
          words.x < ring.right &&
          ring.x < words.right &&
          words.y < ring.bottom &&
          ring.y < words.bottom
        )
          problems.push("the line covers the control");
        return problems.join("; ");
      }, control),
    )
    .toBe("");
}

for (const size of PHONES)
  test(`a new player's first PLAY teaches every button by touch (${size.width}x${size.height} ${size.lang})`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const page = await phone(browser, size);
    await exposeBattleGame(page, GAME);
    const errors = await newPlayer(page);
    await hostTraining(page);
    // Until then the fighter is the one the training teaches.
    await expect(page.locator(".lobby-step").first()).toBeDisabled();
    await page.locator("#lobby-play").tap();
    await startTraining(page);
    await watchWraps(page);
    await expectGuideOn(page, "#mobile-controls .joystick");
    await expect.poll(() => coveredUp(page)).toBe("");
    await snap(page, info, `training-${size.width}-${size.lang}-0`);

    const hand = await fingers(page);
    await walkToTheSpot(page, hand);

    // The line of a fighter still walking in lies on no button either.
    await expect(page.locator(".tg-ring").first()).toBeVisible();
    await expect.poll(() => coveredUp(page)).toBe("");
    for (let step = 1; step < LAST; step++) {
      await untilStop(page, step);
      const control = controlOf(step);
      await expectGuideOn(page, step === DASH ? STICK : control);
      await expect.poll(() => coveredUp(page)).toBe("");
      await expectMarksWhole(page, `training-${size.lang}-${step}`);
      await snap(page, info, `training-${size.width}-${size.lang}-${step}`);
      // Time stands still: the room's clock, and everyone in it.
      const before = await lesson(page);
      await page.waitForTimeout(400);
      expect((await lesson(page))!.time).toBe(before!.time);
      if (step === DASH) {
        // Both are lit: the stick first, then, once it is held, the dash.
        await expect(page.locator(".tg-ring.is-on")).toHaveCount(2);
        await pushStick(page, hand, (await wayShown(page)).dir);
        await expect(page.locator('.tg-paw[data-move="tap"]')).toBeVisible();
        await expectGuideOn(page, control);
        await expect.poll(() => coveredUp(page)).toBe("");
        await expectMarksWhole(page, `training-${size.lang}-held`);
        await snap(page, info, `training-${size.width}-${size.lang}-held`);
        await letStickGo(hand);
        await expectGuideOn(page, STICK);
      }
      await pressStep(page, hand, step, async () => {
        if (step !== CURTAIN) return;
        // What the curtain does has a line of its own, over nobody.
        await expect(page.locator(".tg-ring.is-on")).toHaveCount(0);
        await expect.poll(() => blocked(page)).toBeGreaterThan(1);
        expect(await coveredUp(page)).toBe("");
        await snap(page, info, `training-${size.width}-${size.lang}-fire`);
      });
    }

    // The finish, Attack held to the last: lifting that finger presses
    // nothing of what has come up under it.
    await expect.poll(() => stepNow(page)).toBe(LAST);
    expect(await wrappedAnew(page)).toEqual([]);
    await expect(page.locator(".training-guide.is-on")).toBeVisible();
    await expect.poll(() => coveredUp(page)).toBe("");
    await snap(page, info, `training-${size.width}-${size.lang}-${LAST}`);
    const attack = await middle(page, controlOf(1));
    // Nor do the taps of a player who has not seen it end yet.
    await hammerWhenItShows(page, ".rx-foot .is-primary");
    await hand.down(attack);
    await finished(page);
    await expect(page.locator(".rx")).toBeVisible();
    await hand.up();
    await expect
      .poll(() => page.evaluate(() => (window as any).__hammered))
      .toBe(4);
    await page.waitForTimeout(400);
    await expect(page.locator(".rx")).toBeVisible();
    await expect(page.locator(".rx-rewards")).toContainText("100");
    await expect(page.locator(".training-guide, .training-bar")).toHaveCount(0);
    await snap(page, info, `training-${size.width}-${size.lang}-end`);

    await page.locator(".rx-foot .is-primary").tap();
    await expect(page.locator(".roster-room")).not.toHaveCount(0);
    expect(
      await page.evaluate(() => (window as any).__trainingEnds),
    ).toMatchObject([{ result: "done", replay: false }]);
    expect(errors).toEqual([]);
    await page.context().close();
  });

test("Skip asks first, and its main button goes back to the training", async ({
  browser,
}, info) => {
  const page = await phone(browser, PHONES[0]);
  await newPlayer(page);
  await hostTraining(page);
  await page.locator("#lobby-play").tap();
  await startTraining(page);
  const skip = page.locator("[data-training-skip]"),
    ask = page.locator("[data-ui-confirm]");
  await skip.tap();
  await expect(ask).toBeVisible();
  await snap(page, info, "training-skip");
  // Time is held while it is asked.
  await expect.poll(async () => (await lesson(page))?.held).toBe(true);
  await expect(ask.locator(".is-primary")).toHaveAttribute(
    "data-ui-cancel",
    /.*/,
  );
  await ask.locator("[data-ui-cancel]").tap();
  await expect(ask).toHaveCount(0);
  await expect.poll(async () => (await lesson(page))?.held).toBe(false);

  await skip.tap();
  await ask.locator("[data-ui-confirm-ok]").tap();
  await expect(page.locator(".roster-room")).not.toHaveCount(0);
  await expect(page.locator(".lobby-step").first()).toBeEnabled();
  expect(
    await page.evaluate(() => (window as any).__trainingEnds),
  ).toMatchObject([{ result: "skipped", reached: 0 }]);
  await page.context().close();
});

test("on a keyboard the lines name the keys, and only the lit one starts time", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await newPlayer(page);
  // From the Hot Coals on, as after an earlier try.
  await hostTraining(page, 2);
  await page.locator("#lobby-play").click();
  await startTraining(page);
  await untilStop(page, 2);
  await expectGuideOn(page, "#ability-1");
  await expect(page.locator(".tg-words p kbd")).toHaveText("E");
  await snap(page, info, "training-keys");
  // Another skill's key moves nothing.
  await page.keyboard.press("q");
  await page.waitForTimeout(400);
  expect(await lesson(page)).toMatchObject({ step: 2, waiting: true });
  await page.keyboard.press("e");
  await expect
    .poll(async () => (await lesson(page))?.waiting, { intervals: [50] })
    .toBe(false);
  await untilStop(page, 3);
  await expectGuideOn(page, "#ability-0");
  await page.context().close();
});

/** A phone that has come to the stop of `step`. */
async function phoneAt(browser: Browser, step: number, size = PHONES[0]) {
  const page = await phone(browser, size);
  await newPlayer(page);
  await hostTraining(page, step);
  await page.locator("#lobby-play").tap();
  await startTraining(page);
  await untilStop(page, step);
  return { page, hand: await fingers(page) };
}
const frozen = (page: Page) =>
  page.evaluate(() =>
    (window as any).__rooms.arena.players[0].statuses.some(
      (s: { kind: string }) => s.kind === "freeze",
    ),
  );

for (const [how, wrong] of [
  ["with the stick at rest", undefined],
  ["further into the ice", "closed"],
] as const)
  test(`a dash ${how} is told once more, then ends outside all the same`, async ({
    browser,
  }, info) => {
    const { page, hand } = await phoneAt(browser, DASH);
    if (wrong) {
      // From its left edge, back through the middle stays in it.
      await page.evaluate(() => {
        const way = (window as any).__rooms.arena.lesson.way;
        way.open &= ~1 & ~2 & ~(1 << 15);
        way.dir = 8;
      });
      await expect.poll(async () => (await wayShown(page)).dir).toBe(8);
      await pushStick(page, hand, 0);
      await page.waitForTimeout(200);
      expect(
        leadsOut(await wayShown(page), { dx: 1, dy: 0 }),
        "the way held",
      ).toBe(false);
    }
    const line = page.locator(".tg-words p"),
      first = await line.textContent(),
      dash = await middle(page, controlOf(DASH));
    await hand.down(dash);
    await hand.up();
    await expect(line).not.toHaveText(first!);
    expect(await lesson(page)).toMatchObject({ step: DASH, waiting: true });
    await snap(page, info, `training-again-${wrong ?? "rest"}`);
    await page.waitForTimeout(800);
    await hand.down(dash);
    await hand.up();
    await expect
      .poll(async () => (await lesson(page))?.step, { intervals: [60] })
      .toBe(DASH + 1);
    expect(await frozen(page)).toBe(false);
    await page.context().close();
  });

for (const step of [CURTAIN, DASH])
  test(`Skip in the ${TRAINING_STEPS[step].id} step asks over it, goes back to it, and leaves`, async ({
    browser,
  }) => {
    const { page, hand } = await phoneAt(browser, step);
    const skip = page.locator("[data-training-skip]"),
      ask = page.locator("[data-ui-confirm]");
    // The curtain while she shoots at it; the dash with the stick held.
    if (step === CURTAIN) {
      await hand.down(await middle(page, controlOf(step)));
      await hand.up();
      await expect.poll(() => blocked(page)).toBeGreaterThan(0);
    } else {
      await pushStick(page, hand, (await wayShown(page)).dir);
      await letStickGo(hand);
    }
    await skip.tap();
    await expect(ask).toBeVisible();
    await expect.poll(async () => (await lesson(page))?.held).toBe(true);
    await expect(page.locator(".training-guide.is-on")).toHaveCount(0);
    const then = await lesson(page);
    await ask.locator("[data-ui-cancel]").tap();
    await expect.poll(async () => (await lesson(page))?.held).toBe(false);
    if (step === DASH) {
      await expectGuideOn(page, STICK);
      expect(await lesson(page)).toMatchObject({ time: then!.time });
      await pressStep(page, hand, step);
    } else await untilStop(page, DASH);
    await skip.tap();
    await ask.locator("[data-ui-confirm-ok]").tap();
    await expect(page.locator(".roster-room")).not.toHaveCount(0);
    await page.context().close();
  });

/** How far the joystick's knob is seen to go to the right over one slide of
 *  the paw (CSS px), on pictures of the page: what the page says of a running
 *  animation isn't always what the browser draws. */
async function knobSeen(page: Page) {
  const pad = (await page.locator(STICK).boundingBox())!,
    line = { x: pad.x, y: pad.y + pad.height / 2, width: pad.width, height: 1 };
  const ends: number[] = [];
  for (let i = 0; i < 14; i++) {
    const shot = await page.screenshot({ clip: line });
    ends.push(
      await page.evaluate(async (png) => {
        const picture = await createImageBitmap(
          await (await fetch(`data:image/png;base64,${png}`)).blob(),
        );
        const canvas = new OffscreenCanvas(picture.width, 1),
          g = canvas.getContext("2d")!;
        g.drawImage(picture, 0, 0);
        const { data } = g.getImageData(0, 0, picture.width, 1);
        // The knob's pale gold, as far right as there is any.
        for (let x = picture.width - 1; x >= 0; x--)
          if (data[x * 4] > 225 && data[x * 4 + 1] > 185) return x;
        return 0;
      }, shot.toString("base64")),
    );
    await page.waitForTimeout(170);
  }
  return Math.max(...ends) - Math.min(...ends);
}
test("the paw is seen to slide the joystick the way out", async ({
  browser,
}) => {
  const { page } = await phoneAt(browser, DASH);
  expect(await knobSeen(page)).toBeGreaterThan(25);
  await page.context().close();
});

test("with Reduce motion the paw and the stick rest where the way goes", async ({
  browser,
}, info) => {
  const page = await phone(browser, PHONES[2]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await newPlayer(page);
  await hostTraining(page, DASH);
  await page.locator("#lobby-play").tap();
  await startTraining(page);
  await untilStop(page, DASH);
  const off = () =>
    page.evaluate(() => {
      const mid = (s: string) => {
        const b = document.querySelector(s)!.getBoundingClientRect();
        return b.x + b.width / 2;
      };
      return mid(".joystick-knob") - mid(".joystick");
    });
  await expect.poll(off).toBeGreaterThan(20);
  const before = await off();
  await page.waitForTimeout(500);
  expect(await off()).toBe(before);
  await snap(page, info, "training-still");
  await page.context().close();
});

test("on a keyboard the way out is a key to hold and the dash's own", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await exposeBattleGame(page, GAME);
  await newPlayer(page);
  await hostTraining(page, DASH);
  await page.locator("#lobby-play").click();
  await startTraining(page);
  await untilStop(page, DASH);
  const caps = page.locator(".tg-words p kbd");
  await expect(caps.first()).toHaveText("D");
  await expectGuideOn(page, DASH_TILE);
  await expect.poll(() => coveredUp(page)).toBe("");
  await snap(page, info, "training-keys-dash");
  await page.keyboard.down("d");
  // Held: now only the dash's own key is named.
  await expect(caps).toHaveCount(1);
  await snap(page, info, "training-keys-held");
  // The dash's own is the right mouse button.
  await expect(caps).toHaveText("RMB");
  await page.mouse.click(900, 300, { button: "right" });
  await expect.poll(() => stepNow(page), { intervals: [60] }).toBe(DASH + 1);
  await page.keyboard.up("d");
  expect(await frozen(page)).toBe(false);
});

test("a controller plays it by its own buttons' names, and View asks to skip", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => {
    const pad = {
      connected: true,
      mapping: "standard",
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    };
    (window as any).__pad = pad;
    Object.defineProperty(navigator, "getGamepads", {
      configurable: true,
      value: () => [pad],
    });
  });
  const press = (index: number, on: boolean) =>
    page.evaluate(
      ([index, on]) => {
        const button = (window as any).__pad.buttons[index as number];
        button.pressed = on;
        button.value = on ? 1 : 0;
      },
      [index, on] as const,
    );
  const lean = (x: number) =>
    page.evaluate((x) => ((window as any).__pad.axes[0] = x), x);
  const RT = 7,
    VIEW = 8,
    B = 1;
  await newPlayer(page);
  await hostTraining(page);
  await page.locator("#lobby-play").click();
  await startTraining(page);
  await lean(-1);
  await expect(page.locator(".tg-words p kbd")).toHaveText("L-STICK");
  await expect.poll(() => stepNow(page), { intervals: [60] }).toBe(1);
  await lean(0);
  await untilStop(page, 1);
  await expect(page.locator(".tg-words p kbd")).toHaveText("RT");
  await expect(page.locator("[data-training-skip] kbd")).toHaveText("VIEW");
  await snap(page, info, "training-pad");

  const ask = page.locator("[data-ui-confirm]");
  await press(VIEW, true);
  await expect(ask).toBeVisible();
  await press(VIEW, false);
  await press(B, true);
  await expect(ask).toHaveCount(0);
  await press(B, false);

  await untilStop(page, 1);
  await press(RT, true);
  await expect
    .poll(() => stepNow(page), { timeout: 30_000 })
    .toBeGreaterThan(1);
});

test("an account that has played opens PLAY's modes, never the training", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(
    () => ((window as any).__training = { result: null, due: false }),
  );
  await newPlayer(page);
  await hostTraining(page);
  await expect(page.locator(".lobby-step").first()).toBeEnabled();
  await page.locator("#lobby-play").click();
  await page.waitForTimeout(1500);
  expect(await lesson(page)).toBeUndefined();
});

test("a new player with a friend's invite goes straight to the friend", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => {
    const w = window as any;
    w.__asked = [];
    w.__reply = (event: string, data: unknown) => {
      w.__asked.push([event, data]);
      return { ok: false, error: "No such room" };
    };
    if (!w.name) sessionStorage.setItem("arena-invite", "ABC123");
    w.name = "asked once";
  });
  await newPlayer(page);
  const asked = () =>
    page.evaluate(() => (window as any).__asked as [string, any][]);
  await expect
    .poll(async () => (await asked()).find(([event]) => event === "join")?.[1])
    .toMatchObject({ code: "ABC123" });
  expect((await asked()).map(([event]) => event)).not.toContain("training");
});

test("what comes up on the Lobby by itself waits for the training and the fighter after it", async ({
  browser,
}) => {
  const page = await phone(browser, PHONES[0]);
  // The Founder pack's thank-you, due: it goes by the same rule as the
  // story's premiere (app/lobby-free.ts).
  await page.addInitScript(() => ((window as any).__founderGift = 5200));
  await newPlayer(page);
  await hostTraining(page);
  const thanks = page.locator("#reward-reveal");
  await page.waitForTimeout(1500);
  await expect(thanks).toHaveCount(0);
  await page.locator("#lobby-play").tap();
  await startTraining(page);
  await page.locator("[data-training-skip]").tap();
  await expect(page.locator("[data-ui-confirm]")).toBeVisible();
  await expect(thanks).toHaveCount(0);
  await page.locator("[data-ui-confirm-ok]").tap();
  await expect(page.locator(".roster-room")).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(thanks).toHaveCount(0);
  await page.context().close();

  // The same account with the training behind it: there it is, at once.
  const later = await phone(browser, PHONES[0]);
  await later.addInitScript(() => {
    const w = window as any;
    w.__founderGift = 5200;
    w.__training = { result: "done", due: false };
  });
  await newPlayer(later);
  await expect(later.locator("#reward-reveal")).toBeVisible();
  await later.context().close();
});

const tour = (page: Page) => page.locator(".hub-tour");
/** The Lobby tour is not up now, nor in the next moment. */
async function noTour(page: Page) {
  await page.waitForTimeout(1600);
  await expect(tour(page)).toHaveCount(0);
}
for (const how of ["skipped", "done"] as const)
  test(`a new account goes straight into the training, and the Lobby tour comes once it is ${how}`, async ({
    browser,
  }, info) => {
    const page = await phone(browser, PHONES[0]);
    await newPlayer(page, { tour: true, from: how === "done" ? LAST : 0 });
    // Nothing is pressed: the Lobby opens it.
    await startTraining(page);
    await expect(tour(page)).toHaveCount(0);
    if (how === "done") {
      const hand = await fingers(page);
      await hand.down(await middle(page, controlOf(1)));
      await finished(page);
      await hand.up();
      await expect(page.locator(".rx")).toBeVisible();
      await noTour(page);
      await page.locator(".rx-foot .is-primary").tap();
    } else {
      await page.locator("[data-training-skip]").tap();
      await page.locator("[data-ui-confirm-ok]").tap();
    }
    // First the fighter, with nothing on top, then the tour.
    await expect(page.locator(".roster-room")).toBeVisible();
    await noTour(page);
    await page.locator(".roster-room .ui-close").first().tap();
    await expect(tour(page)).toBeVisible({ timeout: 15_000 });
    await snap(page, info, `training-then-tour-${how}`);
    await page.locator("[data-tour=skip]").tap();
    await noTour(page);
    // Neither comes a second time.
    expect(await lesson(page)).toBeUndefined();
    expect(
      await page.evaluate(() => [
        (window as any).__trainingEnds.map((end: any) => end.result),
        (window as any).__tourEnds.length,
      ]),
    ).toEqual([[how], 1]);
    await page.context().close();
  });

test("a new guest's Got it leads straight into the training, never over the warning", async ({
  browser,
}) => {
  const page = await phone(browser, PHONES[2]);
  await newAccount(page, { tour: true });
  const { modal } = await newGuest(page);
  await page.waitForTimeout(2500);
  expect(await lesson(page)).toBeUndefined();
  await modal.locator("[data-ui-cancel]").tap();
  await startTraining(page);
  await expect(tour(page)).toHaveCount(0);
  await page.context().close();
});

test("with a friend in the party the tour comes, and the training waits for PLAY", async ({
  browser,
}) => {
  const page = await phone(browser, PHONES[0]);
  await page.addInitScript(() => {
    const w = window as any;
    const soon = setInterval(() => {
      if (!document.querySelector("#lobby-play")) return;
      clearInterval(soon);
      const me = "11111111-1111-4111-8111-111111111111";
      w.__sock.fire("party", {
        code: "PARTY2",
        leader: me,
        members: [
          { id: me, name: "tester", character: "voltkit" },
          { id: me.replaceAll("1", "2"), name: "Pal", character: "tidefin" },
        ],
      });
    }, 50);
  });
  await newPlayer(page, { tour: true });
  await expect(tour(page)).toBeVisible({ timeout: 15_000 });
  expect(await lesson(page)).toBeUndefined();
  await page.context().close();
});

test("when the training can't be opened the tour comes all the same", async ({
  browser,
}) => {
  const page = await phone(browser, PHONES[0]);
  await page.addInitScript(
    () =>
      ((window as any).__reply = () => ({ ok: false, error: "Server full" })),
  );
  await newPlayer(page, { tour: true, hosted: false });
  await expect(tour(page)).toBeVisible({ timeout: 15_000 });
  await page.context().close();
});
