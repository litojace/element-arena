import { expect, test, type Browser, type Page } from "@playwright/test";
import { TRAINING_STEPS } from "../../packages/shared/src/training";
import { openHub, snap } from "./helpers";
import { newGuest, toTheGuestDoor } from "./new-guest";
import {
  controlOf,
  fingers,
  finished,
  hostTraining,
  lesson,
  middle,
  newAccount,
  newOnLobby,
  newPlayer,
  startTraining,
  untilStop,
} from "./training-play";

/*
 * A new player's way in (docs/onboarding.md, training/first-battle.ts): one
 * loading, the training match, a fighter, and only then the Lobby with what
 * it has to say, one thing at a time.
 */
const LAST = TRAINING_STEPS.length - 1;
const ME = "11111111-1111-4111-8111-111111111111";

async function phone(browser: Browser, lang = "es") {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  return page;
}
const tour = (page: Page) => page.locator(".hub-tour");
const warning = (page: Page) =>
  page.locator(".ui-modal:has([data-ui-confirm-ok])");
const roster = (page: Page) => page.locator(".roster-room");

/**
 * From now on, every frame: which screen shows (the loading, the Lobby, the
 * battle, its own black loading) and how full the loading's bar is.
 */
const watchScreens = (page: Page) =>
  page.addInitScript(() => {
    const w = window as any;
    w.__screens = [];
    w.__bar = [];
    const now = () => {
      // (The last one: a curtain on its way out may still be there.)
      const curtain = [...document.querySelectorAll("#server-startup")].at(-1),
        list = document.body?.classList;
      if (!list) return "";
      const solid = (el: Element) => +getComputedStyle(el).opacity === 1;
      if (curtain) {
        const at = curtain.querySelector("[aria-valuenow]");
        if (at && !curtain.classList.contains("is-leaving"))
          w.__bar.push(Number(at.getAttribute("aria-valuenow")));
        if (solid(curtain)) return "loading";
      }
      if (document.getElementById("app-boot")) return "loading";
      if (list.contains("battle-active"))
        return document.querySelector(".practice-loading") ? "black" : "battle";
      if (list.contains("gate-active")) return "door";
      return document.querySelector("#lobby-play") ? "lobby" : "";
    };
    const look = () => {
      const screen = now();
      if (screen && w.__screens.at(-1) !== screen) w.__screens.push(screen);
      requestAnimationFrame(look);
    };
    look();
  });
const screens = (page: Page) =>
  page.evaluate(() => (window as any).__screens as string[]);

/** Nothing of `what` now, nor in the next moment. */
async function none(page: Page, what: ReturnType<typeof tour>) {
  await page.waitForTimeout(1600);
  await expect(what).toHaveCount(0);
}
async function skip(page: Page) {
  await page.locator("[data-training-skip]").tap();
  await page.locator("[data-ui-confirm-ok]").tap();
}
/** The fighter this device starts with. */
const homeFighter = (page: Page) =>
  page.evaluate(() => localStorage.getItem("arena-featured-fighter"));
const closeFighters = (page: Page) =>
  page.locator(".roster-room .ui-close").first().tap();

test("a new guest: one loading, the training, a fighter, the Lobby, then the warning and the tour, one at a time", async ({
  browser,
}, info) => {
  const page = await phone(browser, "vi");
  await watchScreens(page);
  await newAccount(page, { tour: true, from: LAST });
  const { enter, errors } = await toTheGuestDoor(page);
  await enter(async () => !!(await lesson(page)));
  await startTraining(page);
  // The door, one loading, the battle: no Lobby, no second loading.
  expect(await screens(page)).toEqual(["loading", "door", "loading", "battle"]);
  await snap(page, info, "first-battle-open");

  const hand = await fingers(page);
  await hand.down(await middle(page, controlOf(1)));
  await finished(page);
  await hand.up();
  await expect(page.locator(".rx")).toBeVisible();
  await none(page, warning(page));
  await page.locator(".rx-foot .is-primary").tap();
  await expect(roster(page)).toBeVisible();
  await none(page, warning(page));
  // The choice says so, and its one gold button follows the card picked.
  const choice = roster(page),
    gold = choice.locator("[data-roster-select]");
  await expect(choice.locator(".ui-title")).toHaveText("Chọn tướng của bạn");
  await expect(gold).toHaveText("Chơi với Pyranda");
  await expect(gold).toBeEnabled();
  await snap(page, info, "first-battle-choice");
  await choice.locator('[data-roster-card="tidefin"]').tap();
  await expect(gold).toHaveText("Chơi với Tidefin");
  // (The heading whole beside its ×; the Lobby behind is its own screen's.)
  expect(
    await choice
      .locator(".ui-title")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(0);
  await gold.tap();
  await expect(choice).toBeHidden();
  expect(await homeFighter(page)).toBe("tidefin");

  await expect(warning(page)).toBeVisible();
  await snap(page, info, "first-battle-warning");
  await none(page, tour(page));
  await page.locator(".ui-modal [data-ui-cancel]").tap();
  await expect(tour(page)).toBeVisible({ timeout: 15_000 });
  await expect(warning(page)).toHaveCount(0);
  await snap(page, info, "first-battle-tour");
  expect(errors).toEqual([]);
  await page.context().close();
});

test("the one loading's bar goes on all the way and never back", async ({
  browser,
}) => {
  const page = await phone(browser);
  await watchScreens(page);
  await newPlayer(page, { tour: true });
  await startTraining(page);
  const bar = await page.evaluate(() => (window as any).__bar as number[]);
  expect(bar).toEqual([...bar].sort((a, b) => a - b));
  // While the match loads too: no jump near the end, to stand there (88%).
  const loading = new Set(bar.filter((at) => at > 50 && at < 97));
  expect(loading.size).toBeGreaterThan(10);
  expect(await screens(page)).toEqual(["loading", "battle"]);
  await page.context().close();
});

test("from the title, a tap goes through one loading into the training", async ({
  browser,
}) => {
  const page = await phone(browser);
  await watchScreens(page);
  await page.addInitScript(() => ((window as any).__showTitle = true));
  await newAccount(page, { tour: true });
  await page.goto("/");
  await page.waitForFunction(() => !!(window as any).__sock);
  const start = page.locator("#title-start:not([disabled])");
  await expect
    .poll(async () => {
      await page.evaluate(() => (window as any).__sock.fire("connect"));
      return start.count();
    })
    .toBe(1);
  // At once, with the startup's curtain still on its way out.
  await start.tap();
  await startTraining(page);
  // (The door may not have been seen clear of that curtain.)
  const shown = (await screens(page)).join(" ");
  expect(shown).toMatch(/^loading (door loading )?battle$/);
  await page.context().close();
});

for (const how of ["skipped", "done"] as const)
  test(`the Lobby tour comes after the fighter, once, with the training ${how}`, async ({
    browser,
  }, info) => {
    const page = await phone(browser);
    await newPlayer(page, { tour: true, from: how === "done" ? LAST : 0 });
    await startTraining(page);
    await expect(tour(page)).toHaveCount(0);
    if (how === "done") {
      const hand = await fingers(page);
      await hand.down(await middle(page, controlOf(1)));
      await finished(page);
      await hand.up();
      await expect(page.locator(".rx")).toBeVisible();
      await none(page, tour(page));
      await page.locator(".rx-foot .is-primary").tap();
    } else await skip(page);
    // First the fighter, with nothing on top, then the tour.
    await expect(roster(page)).toBeVisible();
    await none(page, tour(page));
    await closeFighters(page);
    await expect(tour(page)).toBeVisible({ timeout: 15_000 });
    await snap(page, info, `training-then-tour-${how}`);
    await page.locator("[data-tour=skip]").tap();
    await none(page, tour(page));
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

test("the finger that won the match presses nothing as it lifts, where the browser counts no click for it", async ({
  browser,
}) => {
  const page = await phone(browser);
  // `detail` is 0 for a key's click, and may be for a finger's held that long
  // (input/click-origin.ts). Here it is for every finger's.
  await page.addInitScript(() => {
    const counted = Object.getOwnPropertyDescriptor(
      UIEvent.prototype,
      "detail",
    )!;
    Object.defineProperty(UIEvent.prototype, "detail", {
      ...counted,
      get(this: PointerEvent) {
        const finger = this.type === "click" && this.pointerType === "touch";
        return finger ? 0 : counted.get!.call(this);
      },
    });
  });
  await newPlayer(page, { tour: true, from: LAST });
  await startTraining(page);
  const hand = await fingers(page);
  await hand.down(await middle(page, controlOf(1)));
  await finished(page);
  const gold = page.locator(".rx-foot .is-primary");
  await expect(gold).toBeVisible();
  await hand.up();
  await none(page, roster(page));
  // A press made for the button does press it.
  await gold.tap();
  await expect(roster(page)).toBeVisible();
  await page.context().close();
});

test("what comes up on the Lobby by itself waits for the training and the fighter after it", async ({
  browser,
}) => {
  const page = await phone(browser);
  // The Founder pack's thank-you, due: it goes by the same rule as the
  // story's premiere (app/lobby-free.ts).
  await page.addInitScript(() => ((window as any).__founderGift = 5200));
  await newPlayer(page);
  const thanks = page.locator("#reward-reveal");
  await startTraining(page);
  await expect(thanks).toHaveCount(0);
  await skip(page);
  await expect(roster(page)).toBeVisible();
  await none(page, thanks);
  await page.context().close();

  // The same account with the training behind it: there it is, at once.
  const later = await phone(browser);
  await later.addInitScript(() => {
    const w = window as any;
    w.__founderGift = 5200;
    w.__training = { result: "done", due: false };
  });
  await newOnLobby(later);
  await expect(later.locator("#reward-reveal")).toBeVisible();
  await later.context().close();
});

test("closed in the middle, the game opens in the training again, and the guest is still warned after it", async ({
  browser,
}) => {
  const page = await phone(browser);
  await newAccount(page, { tour: true });
  const { enter } = await toTheGuestDoor(page);
  await enter(async () => !!(await lesson(page)));
  await startTraining(page);
  // The app is closed: its session's memory goes, the device's stays.
  await page.evaluate(() => sessionStorage.clear());
  await watchScreens(page);
  await page.reload();
  await page.waitForFunction(() => !!(window as any).__sock);
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__sock.fire("connect"));
        return !!(await lesson(page));
      },
      { timeout: 30_000, intervals: [500] },
    )
    .toBe(true);
  await startTraining(page);
  expect(await screens(page)).toEqual(["loading", "battle"]);
  await skip(page);
  await expect(roster(page)).toBeVisible();
  await closeFighters(page);
  await expect(warning(page)).toBeVisible();
  await page.context().close();
});

test("when the room can't be opened the Lobby and its tour come, and PLAY leads to the training", async ({
  browser,
}) => {
  const page = await phone(browser);
  await page.addInitScript(
    () =>
      ((window as any).__reply = () => ({ ok: false, error: "Server full" })),
  );
  await newOnLobby(page, { tour: true });
  await expect(tour(page)).toBeVisible({ timeout: 15_000 });
  await page.locator("[data-tour=skip]").tap();
  // Until then the fighter is the one the training teaches.
  await expect(page.locator(".lobby-step").first()).toBeDisabled();
  await hostTraining(page);
  await page.locator("#lobby-play").tap();
  await startTraining(page);
  await page.context().close();
});

/** The account's word on the training waits for `__answer()`, each start;
 *  `__asks` counts what asked for it. */
const holdAnswer = (page: Page) =>
  page.addInitScript(() => {
    const w = window as any,
      real = window.fetch.bind(window);
    w.__asks = 0;
    const answered = new Promise<void>((go) => (w.__answer = go));
    // (Over the harness's own, which is put in later.)
    let under = real;
    const late: typeof fetch = async (input, init) => {
      if (String(input).includes("/api/account/training")) {
        w.__asks++;
        await answered;
      }
      return under(input, init);
    };
    Object.defineProperty(window, "fetch", {
      configurable: true,
      get: () => late,
      set: (next) => (under = next),
    });
  });

test("an account that doesn't answer holds nobody: the Lobby comes, and PLAY leads to the training once it has", async ({
  browser,
}) => {
  const page = await phone(browser);
  await holdAnswer(page);
  await newOnLobby(page, { tour: true, hosted: true });
  await expect(tour(page)).toBeVisible({ timeout: 15_000 });
  await page.locator("[data-tour=skip]").tap();
  await page.evaluate(() => (window as any).__answer());
  // It doesn't pull them out of the Lobby by itself.
  await page.waitForTimeout(2000);
  expect(await lesson(page)).toBeUndefined();
  await page.locator("#lobby-play").tap();
  await startTraining(page);
  await page.context().close();
});

test("once the first battle is behind them, a start neither asks nor waits for it", async ({
  browser,
}) => {
  const page = await phone(browser);
  await holdAnswer(page);
  await page.addInitScript(
    () => ((window as any).__training = { result: null, due: false }),
  );
  await newOnLobby(page);
  const asks = () => page.evaluate(() => (window as any).__asks as number);
  expect(await asks()).toBe(1);
  await page.evaluate(() => (window as any).__answer());
  await expect
    .poll(() => page.evaluate(() => Object.keys(localStorage)))
    .toContain("arena-first-battle-behind");
  await openHub(page);
  expect(await asks()).toBe(0);
  await page.context().close();
});

test("an account that has played opens PLAY's modes, never the training", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(
    () => ((window as any).__training = { result: null, due: false }),
  );
  await newOnLobby(page, { hosted: true });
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
  });
  await newAccount(page, { hosted: false });
  await page.goto("/?room=ABC123");
  const asked = () =>
    page.evaluate(() => (window as any).__asked as [string, any][]);
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__sock?.fire("connect"));
        return (await asked()).find(([event]) => event === "join")?.[1];
      },
      { timeout: 30_000 },
    )
    .toMatchObject({ code: "ABC123" });
  await expect(page.locator("#lobby-play")).toBeVisible();
  await page.waitForTimeout(2000);
  expect((await asked()).map(([event]) => event)).not.toContain("training");
});

test("with a friend in the party the tour comes, and the training waits", async ({
  browser,
}) => {
  const page = await phone(browser);
  await page.addInitScript((me) => {
    const w = window as any;
    const soon = setInterval(() => {
      if (!document.querySelector("#lobby-play")) return;
      clearInterval(soon);
      w.__sock.fire("party", {
        code: "PARTY2",
        leader: me,
        members: [
          { id: me, name: "tester", character: "voltkit" },
          { id: me.replaceAll("1", "2"), name: "Pal", character: "tidefin" },
        ],
      });
    }, 1);
  }, ME);
  // (The account answers a moment after the party is there.)
  await newOnLobby(page, { tour: true });
  await expect(tour(page)).toBeVisible({ timeout: 15_000 });
  expect(await lesson(page)).toBeUndefined();
  await page.context().close();
});

test("sound comes on with the first touch for someone who returns straight into the training", async ({
  browser,
}) => {
  const page = await phone(browser);
  // As an iPhone has it: sound starts only from a touch of the player's.
  // (Chromium's own rule can't be asked: each look a test takes at the page
  // counts as a touch there.)
  await page.addInitScript(() => {
    const w = window as any;
    w.__audio = [];
    const Real = window.AudioContext;
    window.AudioContext = class extends Real {
      constructor(...given: any[]) {
        super(...given);
        w.__audio.push(this);
        void super.suspend();
      }
      resume() {
        const touch = window.event;
        return touch?.isTrusted && /^(pointer|touch|key)/.test(touch.type)
          ? super.resume()
          : Promise.reject(new DOMException("No touch", "NotAllowedError"));
      }
    };
  });
  const playing = () =>
    page.evaluate(() =>
      (window as any).__audio.some((c: AudioContext) => c.state === "running"),
    );
  await newPlayer(page, { from: 1 });
  await startTraining(page);
  await untilStop(page, 1);
  expect(await playing()).toBe(false);
  const hand = await fingers(page);
  await hand.down(await middle(page, controlOf(1)));
  await hand.up();
  await expect.poll(playing).toBe(true);
  await page.context().close();
});
