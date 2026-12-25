import { expect, test, type Page } from "@playwright/test";
import {
  openHub,
  pushUntilBattle,
  openPlayPanel,
  startPractice,
  exposeBattleGame,
} from "./helpers";

// Predicted casts: your own skill starts on the key press, not one network
// round trip later. The offline harness never sends the server's "cast"
// echo unless a test pushes one, so whatever moves the fighter here was the
// client's own prediction.
async function practice(page: Page, character = "voltkit") {
  await exposeBattleGame(page, "__castGame");
  await openHub(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__events = [];
    w.__emit = (event: string, data: unknown) =>
      w.__events.push({ event, data });
    // The server's "cast" event for my own move (its echo), in a snapshot.
    let echoId = 90000;
    w.__echoCast = (abilityId: string) => {
      const me = w.__snap.players.find((p: any) => p.id === "me");
      w.__snap.events = [
        {
          id: ++echoId,
          kind: "cast",
          owner: "me",
          abilityId,
          x: me.x,
          y: me.y,
          color: 0xffe18b,
        },
      ];
      w.__push();
      w.__snap.events = [];
    };
  });
  await page.evaluate(
    (character) =>
      (window as any).__room("practice", {
        arena: "classic",
        pos: [800, 760, 1300, 200],
        character,
      }),
    character,
  );
  await openPlayPanel(page);
  await startPractice(page);
  await pushUntilBattle(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.phase = "playing";
    w.__snap.remaining = 90;
    const me = w.__snap.players.find((p: any) => p.id === "me");
    me.cooldowns = [0, 0, 0, 0];
    me.recoveryUntil = 0;
    me.basicAt = 0;
    me.statuses = [];
    me.charge = undefined;
    // The match's moves were rehearsed behind the loading screen
    // (rehearsal/): only what the fight itself plays counts from here on.
    w.__effects = [];
    w.__push();
  });
  await page.mouse.move(700, 450);
}
const rig = (page: Page) =>
  page.evaluate(() => {
    const c = (window as any).__castGame.scene
      .getScene("arena")
      .rigs.get("me").controller;
    return { state: c.state as string };
  });

/** What my rig was asked to play, and when the server's echo came. */
interface CastWatch {
  /**
   * Every animation my rig was asked to start, in order: ms since the watch
   * began, the server event that asked for it (none: my own press,
   * predicted) and whether the rig took it.
   */
  asked: { at: number; state: string; event?: number; taken: boolean }[];
  /** The echo: ms after the press's cast, and what the rig played right after it. */
  echo?: { after: number; state: string };
}
/**
 * Watch my rig from now on, and answer the first predicted `skill0` with the
 * server's echo (its "cast" event and its cooldown) as soon as the task that
 * sent the press is over: the earliest a server's answer can be handled.
 */
const answerCastWithEcho = (page: Page, abilityId: string) =>
  page.evaluate((abilityId) => {
    const w = window as any;
    const c = w.__castGame.scene.getScene("arena").rigs.get("me").controller;
    const watch: CastWatch = { asked: [] };
    w.__castWatch = watch;
    const began = performance.now();
    let answered = false;
    const trigger = c.trigger.bind(c);
    c.trigger = (state: string, now: number, ms?: number, event?: number) => {
      const taken: boolean = trigger(state, now, ms, event);
      const at = performance.now();
      watch.asked.push({ at: Math.round(at - began), state, event, taken });
      const predicted = state === "skill0" && taken && event === undefined;
      if (predicted && !answered) {
        answered = true;
        queueMicrotask(() => {
          const me = w.__snap.players.find((p: any) => p.id === "me");
          me.cooldowns = [w.__snap.time + 8, 0, 0, 0];
          const after = Math.round(performance.now() - at);
          w.__echoCast(abilityId);
          watch.echo = { after, state: c.state };
        });
      }
      return taken;
    };
  }, abilityId);
const castWatch = (page: Page) =>
  page.evaluate(() => (window as any).__castWatch as CastWatch);
/** The times my rig started `state`, in order. */
const starts = (watch: CastWatch, state: string) =>
  watch.asked.filter((a) => a.state === state && a.taken);

test("a ready skill starts on the press, before the server answers", async ({
  page,
}) => {
  await practice(page);
  // The server's echo of the same cast must not restart the animation. The
  // game takes an echo for its own cast only inside the prediction window
  // (300 ms here: the offline harness has no round trip); a later one is a
  // new cast, rightly. So the page sends the echo itself, right after the
  // press's own task: sent later (after the test runner's round trips, or
  // after a timer and a frame), a busy machine was past the window.
  // And the check counts the casts my rig starts, from the press to the
  // cast's end, instead of reading its state at one moment: the cast lasts
  // 360 ms on the animation clock, which a slow renderer spends in one or two
  // frames (a frame counts for up to 250 ms), so a read a frame after the
  // echo found the rig idle again, with no replay at all (the issue #1246).
  // The watch is in place before the press: under load the press was
  // handled before a watch started with it.
  await answerCastWithEcho(page, "static-lance");
  await page.keyboard.press("KeyQ");
  // The cast started on the press: no server event asked for it.
  await expect
    .poll(async () => starts(await castWatch(page), "skill0").length, {
      message: "the press starts the cast",
    })
    .toBeGreaterThan(0);
  expect(starts(await castWatch(page), "skill0")[0].event).toBeUndefined();
  // The button answered at once and its cooldown runs.
  await expect(page.locator("#ability-0")).toHaveClass(/cooling/);
  // The press was sent to the server too.
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as any).__events.some(
          (e: any) => e.event === "input" && e.data.skill === 0,
        ),
      ),
    )
    .toBe(true);
  // Let the cast play out, then read what the rig was asked for.
  await expect
    .poll(async () => (await rig(page)).state, {
      message: "the cast plays out",
    })
    .not.toBe("skill0");
  const watch = await castWatch(page);
  const record = JSON.stringify(watch);
  // The echo came while the cast played, inside the window: it is an echo.
  expect(watch.echo, `no echo was sent: ${record}`).toBeDefined();
  expect(
    watch.echo!.after,
    `the echo came after the prediction window, so it is a new cast: ${record}`,
  ).toBeLessThan(300);
  expect(watch.echo!.state, record).toBe("skill0");
  // The echo did not restart the cast: my rig started it once, on the press.
  expect(
    starts(watch, "skill0"),
    `the cast was started more than once: ${record}`,
  ).toHaveLength(1);
  // The server's cooldown has taken over from the guess.
  await expect(page.locator("#ability-0")).toHaveClass(/cooling/);
});

test("a skill still cooling shakes its button and does not move the fighter", async ({
  page,
}) => {
  await practice(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.players.find((p: any) => p.id === "me").cooldowns = [
      0,
      w.__snap.time + 6,
      0,
      0,
    ];
    w.__push();
  });
  // The flash lasts a quarter second: record it rather than race it.
  await page.evaluate(() => {
    const w = window as any,
      el = document.getElementById("ability-1")!;
    w.__flashes = [];
    new MutationObserver(() => w.__flashes.push(el.className)).observe(el, {
      attributes: true,
      attributeFilter: ["class"],
    });
  });
  await page.keyboard.press("KeyE");
  await expect
    .poll(
      () =>
        page.evaluate(() =>
          (window as any).__flashes.some((c: string) =>
            c.includes("press-denied"),
          ),
        ),
      { timeout: 3000 },
    )
    .toBe(true);
  await page.waitForTimeout(150);
  expect((await rig(page)).state).not.toBe("skill1");
});

test("a refused prediction ends early instead of playing out", async ({
  page,
}) => {
  await practice(page);
  await page.keyboard.press("KeyQ");
  await expect
    .poll(async () => (await rig(page)).state, {
      timeout: 2000,
      intervals: [16, 50],
    })
    .toBe("skill0");
  // No echo ever comes: within the prediction window (about one round trip
  // plus a margin, at most 1.2 s) the move is over.
  await expect
    .poll(async () => (await rig(page)).state, { timeout: 3000 })
    .not.toBe("skill0");
});

test("the battle gear shows the round trip to the server", async ({ page }) => {
  await practice(page);
  const badge = page.locator("#battle-menu .ping-badge");
  await expect(badge).toBeVisible({ timeout: 6000 });
  await expect(badge).toHaveText(/^\d+ ms$/);
  // The level follows the measured round trip (this offline test answers
  // at once, but a busy test machine can still be slow).
  await expect(badge).toHaveAttribute("data-level", /^(good|fair|poor)$/);
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as any).__events.some((e: any) => e.event === "rtt"),
      ),
    )
    .toBe(true);
});

/** Record every skill effect played (playCast), with when it started. */
async function countEffects(page: Page) {
  await page.route(
    /\/apps\/client\/src\/skill-effects\.ts(?:\?|$)/,
    async (route) => {
      const response = await route.fetch(),
        body = await response.text();
      const marker = "export function playCast(";
      expect(body).toContain(marker);
      await route.fulfill({
        response,
        body: body.replace(
          marker,
          "export function playCast(...a) { (window.__effects ??= []).push(a[1].id); return playCastNow(...a); }\nfunction playCastNow(",
        ),
      });
    },
  );
}
const effects = (page: Page, id: string) =>
  page.evaluate(
    (id) =>
      ((window as any).__effects ?? []).filter((e: string) => e === id).length,
    id,
  );
const echo = (page: Page, abilityId: string) =>
  page.evaluate(
    (abilityId) => (window as any).__echoCast(abilityId),
    abilityId,
  );

test("a shot's effect plays on the press, and once only when the server confirms", async ({
  page,
}) => {
  await countEffects(page);
  await practice(page);
  await page.keyboard.press("KeyQ");
  // No server answer yet (this harness sends none): the effect is already up.
  await expect
    .poll(() => effects(page, "static-lance"), {
      timeout: 2000,
      intervals: [16, 50, 100],
    })
    .toBe(1);
  await echo(page, "static-lance");
  await page.waitForTimeout(150);
  expect(await effects(page, "static-lance")).toBe(1);
});

test("a move the server places still waits for it (a zone at the aim)", async ({
  page,
}) => {
  await countEffects(page);
  await practice(page, "cindrake");
  await page.keyboard.press("KeyR");
  await expect
    .poll(async () => (await rig(page)).state, {
      timeout: 2000,
      intervals: [16, 50],
    })
    .toBe("skill2");
  expect(await effects(page, "heat-cracks")).toBe(0);
  await echo(page, "heat-cracks");
  await expect
    .poll(() => effects(page, "heat-cracks"), { timeout: 2000 })
    .toBe(1);
});

/**
 * Note each of your own presses the skills' sounds are told of, from the
 * page's own class (its served file gets a few lines at its end).
 */
async function notePressSounds(page: Page) {
  await page.route(/\/skill-audio\/skill-audio\.ts(\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    expect(body, "the skills' sounds").toContain("class SkillAudio");
    await route.fulfill({
      response,
      body: `${body}
{
  window.__pressSounds = [];
  const press = SkillAudio.prototype.press;
  SkillAudio.prototype.press = function (ability, me, does) {
    window.__pressSounds.push(does + " " + ability);
    return press.call(this, ability, me, does);
  };
}`,
    });
  });
}
const pressSounds = (page: Page) =>
  page.evaluate(() => (window as any).__pressSounds as string[]);

for (const [what, champion, expected] of [
  ["a skill's sound", "voltkit", "cast static-lance"],
  ["a wind-up's sound", "coilemur", "windUp magnet-lash"],
] as const)
  test(`${what} plays on the press, before the server answers`, async ({
    page,
  }) => {
    await notePressSounds(page);
    await practice(page, champion);
    await page.keyboard.press("KeyQ");
    // (No server answer: this harness sends none.)
    await expect
      .poll(() => pressSounds(page), {
        timeout: 2000,
        intervals: [16, 50, 100],
      })
      .toEqual([expected]);
  });
