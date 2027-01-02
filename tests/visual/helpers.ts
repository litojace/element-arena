import { expect, type Page, type TestInfo } from "@playwright/test";

/**
 * Load the client signed in and wait for the hub. The hub opens on the Lobby
 * (the screen after login); the Plaza is its other tab.
 */
/**
 * The file that starts the battle's Phaser game, as the harness serves it,
 * and the line where it does: specs reach the game through it
 * (exposeBattleGame). The battle renderer moved out of main.ts in
 * code-health step C4b; a later move changes only this pattern.
 */
export const BATTLE_GAME_FILE =
  /\/apps\/client\/src\/battle\/battle-renderer\.ts(?:\?|$)/;
export const BATTLE_LOOP =
  "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);";

/**
 * Exposes the battle's Phaser game as `window[name]` once it is made, by
 * adding `window.<name>=gameInstance;` (and `also`, more statements in the
 * same place) just before BATTLE_LOOP in the served file. Fails loudly,
 * naming the line and the file, when the line isn't there: a move of the
 * code must not silently stop exposing the game.
 */
export async function exposeBattleGame(page: Page, name: string, also = "") {
  await page.route(BATTLE_GAME_FILE, async (route) => {
    const response = await route.fetch(),
      body = await response.text();
    expect(
      body,
      `exposeBattleGame: "${BATTLE_LOOP}" not found in ${route.request().url()}`,
    ).toContain(BATTLE_LOOP);
    await route.fulfill({
      response,
      body: body.replace(
        BATTLE_LOOP,
        `window.${name}=gameInstance;${also}${BATTLE_LOOP}`,
      ),
    });
  });
}

export const openHub = (page: Page) =>
  openGame(page, () => page.locator("#lobby-play").isVisible());

/** The game from its start, connected, until `inside` and the loading gone. */
export async function openGame(page: Page, inside: () => Promise<boolean>) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  // VISUAL_DELTA=1: every room in this run is sent as the server sends it
  // with snapshots as changes on (harness/rooms.ts), to run any spec that way.
  if (process.env.VISUAL_DELTA)
    await page.addInitScript(() => ((window as any).__delta = true));
  // This machine renders on the CPU (a few frames a second), so Auto would
  // always pick Low: pin High unless a test asks for Auto (__graphicsAuto)
  // or picked a quality itself.
  await page.addInitScript(() => {
    try {
      if (
        !(window as any).__graphicsAuto &&
        localStorage.getItem("ea-graphics") === null
      )
        localStorage.setItem("ea-graphics", "high");
      if (localStorage.getItem("ea-hub-scene") === null)
        localStorage.setItem("ea-hub-scene", "lobby");
    } catch {
      /* No storage: Auto. */
    }
    // Tests find the client's module URLs in resource timing (the dev
    // server serves them by path). Its buffer holds 250 entries by default
    // and drops later ones; the hub now loads about that many, so a module
    // loaded late (boss-prepaint.ts) went missing.
    performance.setResourceTimingBufferSize(20_000);
  });
  await page.goto("/");
  await page.waitForFunction(() => !!(window as any).__sock);
  // The client listens for "connect" once its account has loaded.
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__sock.fire("connect"));
        return inside();
      },
      { timeout: 30_000, intervals: [500, 1000] },
    )
    .toBe(true);
  // The startup curtain lifts once the hub is complete underneath. On a
  // slow runner that is late: with the CPU 4x slowed it reached 100% after
  // about 15-18 s and was gone at about 21 s (the status's reading pause,
  // then the fade), past the default 20 s (quick-match 956x440 on main,
  // 21 Nov). It must still lift: this only waits longer for it.
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 60_000,
  });
  return errors;
}

/** The hub, always starting on the Lobby. */
/**
 * A new account (level 5 or below) gets the Lobby tour (hub-tour.ts) over
 * the Lobby. Specs about something else mark it seen for the harness's
 * account, so it doesn't cover what they click. The story's premiere, which
 * greets a player whose story is open and not begun, counts as seen too, and
 * so does the Lobby fighter's one line about it, said on the first tap
 * (story-intro.spec.ts, which is about it, says otherwise: story-told.ts).
 */
export async function skipTour(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem(
        "arena-tour:11111111-1111-4111-8111-111111111111",
        "done",
      );
      const told = "arena-story-told:11111111-1111-4111-8111-111111111111";
      if (!localStorage.getItem(told))
        localStorage.setItem(
          told,
          JSON.stringify({ premiere: true, quip: true }),
        );
    } catch {
      /* No storage. */
    }
  });
}

export async function openLobby(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ea-hub-scene", "lobby");
    } catch {
      /* No storage. */
    }
  });
  return openHub(page);
}

/** The hub's Plaza tab (the harness runs the real PlazaWorld in the page). */
/**
 * The cover between the Lobby and the Plaza (hub-cover.ts) no longer holds
 * or hides anything: down, or leaving with its fade played out. A leaving
 * cover lets taps through (`.is-leaving`, pointer-events: none) and fades
 * on the CSS clock; a timer then hides it. That timer runs on the page's
 * clock, which a spec that installs Playwright's (page.clock.install)
 * fakes: on a slow runner its fake time moves one Plaza frame at a time,
 * and the cover stood faded out but not hidden for the whole 30 s (main's
 * full runs 48948122242, 49074331921 and 49093859188, twice). Only the
 * scene being whole starts the fade, so it is the ready signal.
 */
export async function waitHubCoverGone(page: Page) {
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const cover = document.getElementById("hub-cover");
          if (!cover || cover.hidden) return "gone";
          if (!cover.classList.contains("is-leaving")) return "up";
          return getComputedStyle(cover).opacity === "0" ? "gone" : "fading";
        }),
      { timeout: 30_000, message: "the Lobby–Plaza cover never went" },
    )
    .toBe("gone");
}

export async function openPlaza(page: Page, { giftHint = false } = {}) {
  const errors = await openLobby(page);
  await page.evaluate((giftHint) => {
    localStorage.setItem("ea-plaza-help", "1");
    // The gift boxes' once-a-device line in the feed: only where asked for.
    if (!giftHint) localStorage.setItem("ea-plaza-gift-hint", "1");
  }, giftHint);
  await page.click('#hub-scenes [data-hub-scene="plaza"]');
  await expect(page.locator(".plaza-layer #pz-cv")).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => (window as any).__plazaWorld.size))
    .toBe(1);
  // The loading cover (hub-cover.ts) holds taps until the Plaza is whole:
  // wait for it to go, or a tap lands on the cover, not the scene.
  await waitHubCoverGone(page);
  // Midday, whatever the clock says (night lighting is slow on a CPU renderer).
  await page.evaluate(() => (window as any).__plaza.setTod(0.42));
  return errors;
}

/**
 * Leaving a raid room returns to the boss list (that boss's page, opened
 * after the Lobby is back), not to the Lobby: close it with Back to the
 * Lobby and wait until it has gone.
 */
export async function closeRaids(page: Page) {
  const hall = page.locator(".ui-panel.rh-room:not([data-ui-leaving])");
  await expect(hall).toBeVisible({ timeout: 20_000 });
  // A screen of its own now: out by its Back (a boss's page first goes to
  // the list), then out of PLAY's mode screen if Back went there.
  await leaveRaids(page);
  await expect(page.locator(".ui-panel.rh-room")).toHaveCount(0, {
    timeout: 10_000,
  });
}

/**
 * PLAY's mode screen (play-modes.ts): every way to play over the Lobby.
 * A new player's first PLAY goes to the coached bot instead; tests that
 * start there finish the tour first (skipTour).
 */
export async function openPlayModes(page: Page) {
  await page.click("#lobby-play");
  await expect(page.locator(".play-modes")).toBeVisible();
}
/**
 * PLAY, then a mode on the mode screen (a card or a tile's `data-play`).
 * The screen opens on Solo alone (Party in a party); a mode only the other
 * tab lists (Rooms: Party) is found there, as a player would.
 */
export async function playMode(page: Page, mode: string) {
  await openPlayModes(page);
  const pick = page.locator(`.play-modes [data-play="${mode}"]`);
  if (!(await pick.count()))
    await page.click('.play-modes [data-play-tab][aria-pressed="false"]');
  await pick.click();
  await expect(page.locator(".play-modes")).toHaveCount(0);
}
/**
 * Out of Raids or the Spire (a screen of its own, screens/raid-hall.ts):
 * its red Back until the screen is gone (a boss's page goes to the list
 * first), then PLAY's mode screen closed if Back went there. On the Lobby.
 */
export async function leaveRaids(page: Page) {
  const open = page.locator(".raid-screen:not(.is-leaving)");
  for (let i = 0; i < 3 && (await open.count()); i++)
    await open.locator(".rs-back").click();
  await expect(page.locator(".raid-screen")).toHaveCount(0);
  if (await page.locator(".play-modes:not(.is-leaving)").count())
    await page.click(".play-modes [data-play-close]");
  await expect(page.locator(".play-modes")).toHaveCount(0);
}
/** Raids (the boss list): PLAY, then its Raids tile (no Raids on the rail). */
export async function openRaidHall(page: Page) {
  await playMode(page, "raid");
  // The tap's pointer would rest on a boss card that opens under it: a
  // card lifting on hover can slip out from under it and back for ever
  // (a finger lifts; a mouse stays). Move it off, to the corner.
  await page.mouse.move(1, 1);
  await expect(
    page.locator(".rh-hall, [data-raid-mode]").first(),
  ).toBeVisible();
}
/** The Play panel (join or watch by code, start a private room): PLAY's
 * Rooms tile, then Code (rooms-browser.ts). */
export async function openPlayPanel(page: Page) {
  await playMode(page, "room");
  await page.click(".rooms-screen [data-rooms-code]");
  await expect(page.locator(".rooms-screen")).toHaveCount(0);
  await expect(page.locator("#join")).toBeVisible();
}

/*
 * The play drawer shows your name, Join / Watch and the room types with
 * Create; the bot levels and the practice room are PLAY's mode screen.
 * Their buttons stay in the drawer, hidden, because PLAY starts matches
 * through them (lobbyPlay in main.ts). Tests that only need a match press
 * them directly: the same handlers PLAY runs.
 */
const pressHidden = (page: Page, selector: string) =>
  page.evaluate((s) => {
    const b = document.querySelector<HTMLButtonElement>(s);
    if (!b) throw new Error(`no ${s}`);
    b.click();
  }, selector);
/**
 * After `__room` made a room already in its fight: the server would refuse
 * the Lobby fighter the client sends on entering ("browse"), and its toast
 * would lie over the picture. No player enters a room that way.
 */
export const allowBrowse = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      reply = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "browse" ? { ok: true } : reply(ev, data);
  });
/** Create a private room (the fake server decides what kind). */
export const createRoom = (page: Page) => pressHidden(page, "#play-create");
/** The practice room. */
export const startPractice = (page: Page) => pressHidden(page, "#practice");
/** Choose the room type a created room will have. */
export const pickRoomMode = (page: Page, mode: string) =>
  pressHidden(page, `#menu [data-mode="${mode}"]`);

/**
 * A Lobby screen. The menu rail has fighters, shop, raids, missions, ranks
 * and friends; the Wardrobe is the Shop's other tab, and the Journey opens
 * from its card.
 */
export async function hubMenu(page: Page, action: string) {
  if (action === "wardrobe") return openWardrobe(page);
  if (action === "journey") return page.click("#lobby-journey");
  // Raids open from PLAY's tile (no Raids on the rail since 6 Dec 2026).
  if (action === "raids") return openRaidHall(page);
  await page.click(`.lobby-rail [data-lobby-action="${action}"]`);
}

/** Ranks at PvP's page (it opens on "My ranks": rankings.spec.ts). */
export async function openPvpRanks(page: Page) {
  await page.click('.lobby-rail [data-lobby-action="ranks"]');
  await page.click('.ranks-panel .rnk-rail [data-ranking-page="pvp"]');
}

/** The Wardrobe: its own place on the rail, under the Shop (16 Dec). */
export async function openWardrobe(page: Page) {
  await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
  // The live screen: a Shop opened before may still be leaving or parked.
  await expect(
    page.locator(
      ".ui-panel-host:not([data-ui-parked]) > .fit-room:not([data-ui-leaving])",
    ),
  ).toHaveAttribute("data-fit-mode", "wardrobe");
}

/**
 * Push the prepared room's snapshot until the battle screen is up.
 *
 * The first battle of a page boots Phaser's WebGL renderer. This machine does
 * GL on the CPU (SwiftShader), so for 10–25 s after that boot starts the page
 * barely runs a task, and every evaluate here waits behind it: a spec that
 * pushed "playing" itself before calling this used to burn its whole 20 s
 * budget on a single round trip, though the battle was already up. So push and
 * check in one round trip, and give the boot room. A flow that never reaches
 * the battle still fails here.
 *
 * Then until the court shows. The battle's screen is up before its renderer
 * (Phaser loads after the first screen, and is still on its way when a test
 * reaches a battle quickly), and the renderer before its court (painted
 * across frames, court-paint/). Until the court shows the battle is still
 * loading: no fighters or nameplates, and on a computer the frame and the
 * HUD still to move to the court's layout (hud-layout.ts, setCourtLayout).
 * This used to wait only "once the renderer is up", so a battle whose
 * renderer came a moment later was handed back while it loaded, and the
 * test measured it mid-load (#1420). `court: false` is for a test that
 * holds the renderer back on purpose: it gets the battle's screen alone.
 * `courtWithin` is how long the court may take (ms), for a heavy arena.
 */
export async function pushUntilBattle(
  page: Page,
  { court = true, courtWithin = 60_000 } = {},
) {
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          (window as any).__push();
          return document.body.classList.contains("battle-active");
        }),
      { timeout: 60_000, intervals: [400] },
    )
    .toBe(true);
  // The scene marks the ground it shows on #game (data-ground). The poll
  // says how far the battle is, so a timeout names what never came.
  if (court)
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            (window as any).__push();
            const game = document.getElementById("game");
            return game?.dataset.ground
              ? "the court shows"
              : game?.querySelector("canvas")
                ? "the renderer is up, its court not yet shown"
                : "no renderer yet";
          }),
        { timeout: courtWithin, intervals: [200] },
      )
      .toBe("the court shows");
  // A few more frames so the floor and fighters settle.
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => (window as any).__push());
    await page.waitForTimeout(300);
  }
}

export async function snap(page: Page, info: TestInfo, name: string) {
  // Finish CSS transitions first: this machine renders on the CPU, a few
  // frames a second, so a sheet sliding in can still be off-screen.
  // As a file, not as a body: a body goes into the report's events as text,
  // and merging CI's 30 reports holds all of those in memory at once (out of
  // its 8 GB with chapter 5's pages in, 28 Dec 2026). Numbered, since a test
  // may take two of one name.
  const path = info.outputPath("snaps", `${info.attachments.length}.png`);
  const body = await page.screenshot({ animations: "disabled", path });
  await info.attach(name, { path, contentType: "image/png" });
  // Locally, VISUAL_SHOTS=<folder> also saves each screen there to look over.
  const dir = process.env.VISUAL_SHOTS;
  if (dir) {
    const { mkdirSync, writeFileSync } = await import("node:fs");
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/${name}.png`, body);
  }
}

/**
 * Let the UI motion end (ui/motion.ts): every finite animation jumps to its
 * end, so a screen sliding in or a stage gliding aside is measured where it
 * settles, and a screen fading out is gone. Looping animations (an idle bob,
 * PLAY's sweep) keep running.
 */
export const settle = (page: Page) =>
  page.evaluate(async () => {
    for (const a of document.getAnimations())
      if (
        a.effect?.getTiming().iterations !== Infinity &&
        a.playState !== "finished"
      )
        a.finish();
    // Let what waits on them (removing a closed screen) run.
    await new Promise((r) => setTimeout(r, 0));
  });

export type Box = { x: number; y: number; width: number; height: number };
export const box = async (page: Page, selector: string) => {
  await settle(page);
  return page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    });
};
/** Is `inner` inside `outer`, give or take a pixel? */
export const inside = (inner: Box, outer: Box) =>
  inner.x >= outer.x - 1 &&
  inner.y >= outer.y - 1 &&
  inner.x + inner.width <= outer.x + outer.width + 1 &&
  inner.y + inner.height <= outer.y + outer.height + 1;

/**
 * A computed colour in rgb()/rgba() form. Colours made with color-mix()
 * (the see-through shades of a token, ui/tokens.css) come back from
 * getComputedStyle as `color(srgb r g b / a)`; this writes them the way
 * plain colours come back, so a test can compare either.
 */
export const asRgb = (css: string) =>
  css.replace(
    /color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/g,
    (_, r, g, b, a) => {
      const c = [r, g, b].map((v) => Math.round(parseFloat(v) * 255));
      return a === undefined
        ? `rgb(${c.join(", ")})`
        : `rgba(${c.join(", ")}, ${parseFloat(a)})`;
    },
  );

/**
 * Ask for reduced motion (or full motion again) in a page already loaded.
 * The game no longer follows the device (apps/client/src/reduced-motion.ts);
 * in the harness the browser's emulated setting flips the game's own switch
 * (harness/motion-asked.ts). The browser reports the change with its next
 * frame, which behind the front door took CI's renderer over 20 s, so this
 * has the harness read the setting now, and waits until the switch followed.
 */
export async function askReducedMotion(page: Page, reduce: boolean) {
  await page.emulateMedia({
    reducedMotion: reduce ? "reduce" : "no-preference",
  });
  await expect
    .poll(() =>
      page.evaluate(() => {
        (window as { __followMotion?: () => void }).__followMotion?.();
        return document.documentElement.dataset.motion ?? "";
      }),
    )
    .toBe(reduce ? "reduced" : "");
}

/** The look on the page: Poster, the only one (ui-theme.ts). A budget
 *  checks it, so it can never pass by measuring a page without it. */
export const lookShown = (page: Page) =>
  page.evaluate(() => document.documentElement.dataset.ui ?? "none");

/** "It's yours!", after a purchase: its gold button puts the item on. */
export async function wearBought(page: Page) {
  await page.locator(".bought:not([data-held]) [data-bought-wear]").click();
  await expect(page.locator(".bought")).toHaveCount(0);
}
/** The same popup, closed without wearing what was bought. */
export async function dismissBought(page: Page) {
  await page
    .locator(".bought:not([data-held]) .bought-actions [data-bought-later]")
    .click();
  await expect(page.locator(".bought")).toHaveCount(0);
}

/** The results are up and take a press: one that leaves them waits until the
 *  thumb of the fight has rested (results/screen/match-thumb.ts). */
export async function resultsTakePresses(page: Page) {
  await expect(page.locator(".rx")).toBeVisible();
  await page.waitForTimeout(750);
}
