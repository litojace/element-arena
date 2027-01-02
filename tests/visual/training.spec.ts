import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  leadsOut,
  TRAINING_STEPS,
  trainingAction,
} from "../../packages/shared/src/training";
import { exposeBattleGame, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import {
  controlOf,
  factsProblems,
  blocked,
  coveredUp,
  fingers,
  finished,
  flickStick,
  GAME,
  hammerWhenItShows,
  lesson,
  letStickGo,
  middle,
  newPlayer,
  pressStep,
  pushStick,
  readFacts,
  startTraining,
  orbStep,
  pauseRoom,
  untilFacts,
  untilOrb,
  untilStop,
  walkToTheOrb,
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
      const walk = orbStep(step),
        stops = !!trainingAction(step);
      if (walk) await untilOrb(page, step);
      else await untilStop(page, step);
      const control = controlOf(step);
      await expectGuideOn(page, step === DASH ? STICK : control);
      await expect.poll(() => coveredUp(page)).toBe("");
      await expectMarksWhole(page, `training-${size.lang}-${step}`);
      await snap(page, info, `training-${size.width}-${size.lang}-${step}`);
      // Time stands still: the room's clock, and everyone in it.
      const before = await lesson(page);
      await page.waitForTimeout(400);
      if (stops) expect((await lesson(page))!.time).toBe(before!.time);
      if (walk) {
        await walkToTheOrb(page, hand);
        if (!stops) continue;
        // What to know of orbs, one thing at a time, while time stands still.
        await untilFacts(page);
        const { time } = (await lesson(page))!;
        await readFacts(page, async (fact) => {
          await expect(page.locator(".tf-page.is-on")).toHaveCSS(
            "opacity",
            "1",
          );
          expect(await factsProblems(page)).toBe("");
          await expectMarksWhole(page, `training-${size.lang}-fact-${fact}`);
          await snap(
            page,
            info,
            `training-${size.width}-${size.lang}-fact-${fact}`,
          );
          expect((await lesson(page))!.time).toBe(time);
        });
        continue;
      }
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
    // The match's own first orb comes as the facts said.
    await expect
      .poll(
        () => page.evaluate(() => (window as any).__rooms.arena.orbs.length),
        { timeout: 20_000 },
      )
      .toBe(1);
    // It lies at the top of the picture, where the line is: both are seen.
    await pauseRoom(page, true);
    await expect.poll(() => coveredUp(page)).toBe("");
    await page.waitForTimeout(300);
    await snap(page, info, `training-${size.width}-${size.lang}-first-orb`);
    await pauseRoom(page, false);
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

test("an orb under the step's marks shows through them, whole and off the line", async ({
  browser,
}, info) => {
  const page = await phone(browser, { width: 852, height: 393, lang: "vi" });
  await exposeBattleGame(page, GAME);
  const heal = TRAINING_STEPS.findIndex(({ id }) => id === "heal");
  await newPlayer(page, { from: heal });
  // Low on the court: the orb lies at the top of the picture.
  await page.evaluate(() => {
    Object.assign((window as any).__rooms.arena.players[0], {
      x: 1000,
      y: 560,
    });
  });
  await startTraining(page);
  await untilOrb(page, heal);
  await expect(page.locator(".training-pips")).toHaveClass(/is-faded/);
  await expect.poll(() => coveredUp(page)).toBe("");
  await snap(page, info, "training-orb-under-marks");
});

test("Skip asks first, and its main button goes back to the training", async ({
  browser,
}, info) => {
  const page = await phone(browser, PHONES[0]);
  await newPlayer(page);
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
  // From the Hot Coals on, as after an earlier try.
  await newPlayer(page, { from: 2 });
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
  await newPlayer(page, { from: step });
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

for (const [when, letGoFirst] of [
  ["held", false],
  ["just flicked", true],
] as const)
  test(`Skip and its question answer a second finger, the stick ${when}`, async ({
    browser,
  }) => {
    const { page, hand } = await phoneAt(browser, DASH);
    const ask = page.locator("[data-ui-confirm]");
    /** One press beside the stick's thumb, which a phone gives no click. */
    const press = async (button: string) => {
      const at = await middle(page, button);
      await (letGoFirst ? flickStick : pushStick)(
        page,
        hand,
        (await wayShown(page)).dir,
      );
      await hand.down(at);
      await hand.up();
      if (!letGoFirst) await letStickGo(hand);
    };
    await press("[data-training-skip]");
    await expect(ask).toBeVisible();
    await hand.down(await middle(page, "[data-ui-cancel]"));
    await hand.up();
    await expect(ask).toHaveCount(0);
    // (It takes the taps until it has faded.)
    await expect(page.locator("[data-ui-leaving]")).toHaveCount(0);
    await press("[data-training-skip]");
    await expect(ask).toBeVisible();
    await page.context().close();
  });

const HEAL = at("heal");
/** The green orb under the player's feet, as if they had walked there. */
const takeTheOrb = (page: Page) =>
  page.evaluate(() => {
    const { arena } = (window as any).__rooms;
    arena.lesson.waiting = false;
    Object.assign(arena.players[0], {
      x: arena.orbs[0].x,
      y: arena.orbs[0].y,
    });
  });
test("a thumb still hammering turns no page of the orbs' facts", async ({
  browser,
}) => {
  const { page } = await phoneAt(browser, HEAL);
  const next = page.locator("[data-facts-next]"),
    first = page.locator(".tf-page").first();
  await hammerWhenItShows(page, ".training-facts.is-on [data-facts-next]");
  await takeTheOrb(page);
  await untilFacts(page);
  await expect
    .poll(() => page.evaluate(() => (window as any).__hammered))
    .toBe(4);
  await expect(first).toHaveClass(/is-on/);
  await page.waitForTimeout(700);
  await next.tap();
  await expect(first).not.toHaveClass(/is-on/);
  await page.context().close();
});

test("Skip asks over the orbs' facts, goes back to them, and leaves", async ({
  browser,
}, info) => {
  const { page } = await phoneAt(browser, HEAL);
  await takeTheOrb(page);
  await untilFacts(page);
  const skip = page.locator("[data-training-skip]"),
    ask = page.locator("[data-ui-confirm]");
  await skip.tap();
  await expect(ask).toBeVisible();
  await snap(page, info, "training-facts-skip");
  // Touched or not, it is the red of leaving: no blue tap mark over it.
  await expect(skip).toHaveCSS(
    "-webkit-tap-highlight-color",
    "rgba(0, 0, 0, 0)",
  );
  await ask.locator("[data-ui-cancel]").tap();
  await expect(ask).toHaveCount(0);
  await expect(page.locator(".tf-page").first()).toHaveClass(/is-on/);
  expect((await lesson(page))!.held).toBe(true);
  await skip.tap();
  await ask.locator("[data-ui-confirm-ok]").tap();
  await expect(page.locator(".roster-room")).not.toHaveCount(0);
  await expect(page.locator(".training-facts")).toHaveCount(0);
  await page.context().close();
});

test("on a keyboard Space turns the orbs' facts, and nobody jumps for it", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await newPlayer(page, { from: HEAL });
  await startTraining(page);
  await untilStop(page, HEAL);
  await takeTheOrb(page);
  const look = async (fact: number) => {
    await expect(page.locator(".tf-page.is-on")).toHaveCSS("opacity", "1");
    expect(await factsProblems(page)).toBe("");
    await snap(page, info, `training-keys-fact-${fact}`);
  };
  await readFacts(page, look, () => page.keyboard.press("Space"));
  expect(
    await page.evaluate(
      () => (window as any).__rooms.arena.players[0].jumpUntil ?? 0,
    ),
  ).toBe(0);
  await expect.poll(() => stepNow(page)).toBe(HEAL + 1);
  // The facts' reading is no waiting: the next line comes without its second.
  await expect(page.locator(".training-guide.is-on")).toBeVisible();
  await expect(page.locator(".tg-words small")).toHaveText("", {
    timeout: 2000,
  });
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
  await newPlayer(page, { from: DASH });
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
  await newPlayer(page, { from: DASH });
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
  await press(RT, false);

  // The orbs' facts are turned with A.
  await page.evaluate(
    (step) => (window as any).__rooms.arena.lesson.begin(step),
    HEAL,
  );
  await untilStop(page, HEAL);
  await takeTheOrb(page);
  await readFacts(
    page,
    async (fact) => {
      if (fact) return;
      await expect(page.locator("[data-facts-next] kbd")).toHaveText("A");
      await snap(page, info, "training-pad-facts");
    },
    async () => {
      await press(0, true);
      await page.waitForTimeout(80);
      await press(0, false);
    },
  );
});
