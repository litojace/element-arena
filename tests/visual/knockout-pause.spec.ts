import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { pauseClock } from "./paused-clock";
import { ISLAND, setInsets } from "./ui-measure";
import { uncountClicks } from "./uncounted-clicks";

/*
 * A round or match that ends on a knockout stays on the court for 1.1 s,
 * then its screen fades in (battle/knockout-pause.ts). The page's clock is
 * held, so a slow renderer can't run the wait out before it is looked at.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
/** Where your fighter stands, mid-court. */
const STAND = { x: 700, y: 520 };
const RITES = ["voltkit-quick-lance", "voltkit-tailwind"];

/** Let the game run on by `ms`, a frame at a time. */
async function run(page: Page, ms: number) {
  await page.clock.runFor(ms);
}

async function openDuel(page: Page, size: (typeof SIZES)[number]) {
  // Before the page opens: put in later, the clock starts the page's time
  // over, and your fighter is drawn where it stood in the time before.
  await page.clock.install();
  await exposeBattleGame(page, "__pauseGame");
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", {
      mode: "duel",
      phase: "playing",
      arena: "classic",
    }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.evaluate((stand) => {
    const w = window as any,
      send = w.__emit;
    w.__rites = [];
    w.__emit = (event: string, data: any) => {
      if (event === "rite") w.__rites.push(data.id);
      send?.(event, data);
    };
    const s = (w.__snap = structuredClone(w.__snap));
    s.phase = "playing";
    s.remaining = 60;
    const [me, foe] = s.players;
    Object.assign(me, { ...stand, vx: 0, vy: 0, hp: 100 });
    Object.assign(foe, { x: 860, y: 500, vx: 0, vy: 0, hp: 20 });
    w.__push();
  }, STAND);
  // Your fighter walks its steps on the input clock, which a held page clock
  // doesn't run: let it arrive before the hold.
  await expect
    .poll(
      () =>
        page.evaluate((x) => {
          const w = window as any;
          w.__snap = structuredClone(w.__snap);
          w.__snap.time += 0.2;
          w.__push();
          const scene = w.__pauseGame.scene.getScene("arena");
          return Math.abs(scene.positions.get("me").x - x) < 1;
        }, STAND.x),
      { timeout: 30_000 },
    )
    .toBe(true);
  await pauseClock(page);
  await cameraStill(page);
}

/** The camera has caught up with your fighter: how long that takes depends on
 * how many frames a slow renderer drew on the way there. */
async function cameraStill(page: Page) {
  let last = (await shown(page)).camera;
  await expect
    .poll(
      async () => {
        await run(page, 500);
        const now = (await shown(page)).camera,
          moved = Math.max(...now.map((v, i) => Math.abs(v - last[i])));
        last = now;
        return moved;
      },
      { message: "how far the camera still moves in half a second" },
    )
    .toBeLessThan(0.1);
}

/** Play ends: on a knockout, or (`ko` false) because the time ran out, with
 * `rites` to pick from in the break. */
function end(
  page: Page,
  phase: "intermission" | "finished",
  { ko = true, rites = RITES } = {},
) {
  return page.evaluate(
    ({ phase, ko, rites }) => {
      const w = window as any,
        // A snapshot of its own, as the server's is: the game compares it
        // with the one before.
        s = (w.__snap = structuredClone(w.__snap)),
        [me, foe] = s.players;
      if (ko) {
        foe.hp = 0;
        s.events.push({
          id: 1 + Math.max(0, ...s.events.map((e: any) => e.id)),
          at: s.time,
          kind: "hit",
          x: foe.x,
          y: foe.y,
          color: 0xffffff,
          value: 20,
          source: me.id,
          target: foe.id,
          ko: true,
        });
      }
      s.phase = phase;
      s.remaining = 12;
      s.roundWinner = s.winner = me.id;
      if (phase === "intermission") me.riteOffer = rites;
      w.__push();
    },
    { phase, ko, rites },
  );
}

/**
 * The touch controls have faded out. Their fade is CSS, which runs on real
 * time and not on the page's held clock: wait for it, while the game stands
 * still at the moment looked at, and hold the fade itself to `ms`.
 */
async function controlsGone(page: Page, ms: number) {
  const fade = await page.evaluate(() => {
    const style = getComputedStyle(document.querySelector(".touch-pad")!),
      list = (value: string) => value.split(",").map(parseFloat),
      delays = list(style.transitionDelay);
    return Math.max(
      ...list(style.transitionDuration).map((s, i) => (s + delays[i]) * 1000),
    );
  });
  expect(fade, "the controls' fade, in ms").toBeLessThanOrEqual(ms);
  await expect
    .poll(async () => (await shown(page)).controls, {
      message: "the touch controls step aside for the fallen",
    })
    .toBe("hidden");
}

/** What a player has in front of them. */
function shown(page: Page) {
  return page.evaluate(() => {
    const w = window as any,
      scene = w.__pauseGame.scene.getScene("arena"),
      pad = document.querySelector(".touch-pad"),
      overlay = document.getElementById("arena-overlay")!;
    return {
      screen: !overlay.childElementCount
        ? ""
        : overlay.querySelector(".rx")
          ? "results"
          : (["is-break", "is-rites"].find((mark) =>
              overlay.classList.contains(mark),
            ) ?? "other"),
      dimmed: getComputedStyle(overlay).backgroundImage !== "none",
      chip: !document.getElementById("phase-label")!.hidden,
      controls: pad ? getComputedStyle(pad).visibility : "none",
      camera: [
        scene.aimView.x,
        scene.aimView.y,
        scene.aimView.zoomX,
      ] as number[],
    };
  });
}

for (const size of SIZES)
  test(`a knockout is seen before the round's break at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await openDuel(page, size);
      const before = await shown(page);
      await end(page, "intermission");
      await run(page, 700);
      const held = await shown(page);
      await snap(page, info, `knockout-held-${size.name}`);
      expect(held.screen, "no screen over the knockout").toBe("");
      expect(held.chip, "the badge as play left it").toBe(before.chip);
      // The camera's own framing (its view, without the knockout's punch).
      for (const [i, v] of before.camera.entries())
        expect(Math.abs(held.camera[i] - v)).toBeLessThan(0.5);
      if (size.phone) {
        await controlsGone(page, 200);
        // The camera is on your fighter, not merely still.
        expect(Math.abs(held.camera[0] - STAND.x)).toBeLessThan(60);
      }
      await run(page, 380);
      expect((await shown(page)).screen, "still held at 1.08 s").toBe("");
      await run(page, 60);
      expect((await shown(page)).screen).toBe("is-rites");
      await run(page, 1500);
      await snap(page, info, `knockout-break-${size.name}`);
      // The controls stay aside.
      if (size.phone) await controlsGone(page, 200);
      await expect(page.locator(".choice-card")).toHaveCount(2);
    } finally {
      await context.close();
    }
  });

/*
 * The break's camera used to pick your fighter's place at the zoom of the
 * moment: under the cards at first, then, as the win's push-in grew and that
 * no longer fitted, above them. The court went one way and all the way back.
 */
test("the camera goes to the break's place in one move", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await openDuel(page, SIZES[1]);
    // Nothing to pick: the break's own words (the rite cards cover the court).
    await end(page, "intermission", { rites: [] });
    await run(page, 1150);
    const feet: number[] = [];
    for (let i = 0; i < 20; i++) {
      feet.push(
        await page.evaluate((y) => {
          const v = (window as any).__pauseGame.scene.getScene("arena").aimView;
          return (y - v.y) * v.zoomY;
        }, STAND.y),
      );
      await run(page, 100);
    }
    const way = Math.sign(feet[feet.length - 1] - feet[0]);
    const back = feet.map((y, i) => (i ? way * (feet[i - 1] - y) : 0));
    expect(Math.abs(feet[feet.length - 1] - feet[0])).toBeGreaterThan(30);
    expect(Math.max(...back), `feet: ${feet.map(Math.round)}`).toBeLessThan(6);
  } finally {
    await context.close();
  }
});

test("the results wait for a match's last knockout, and need no new snapshot", async ({
  browser,
}, info) => {
  test.setTimeout(180_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await openDuel(page, SIZES[1]);
    await end(page, "finished");
    await run(page, 1080);
    expect((await shown(page)).screen).toBe("");
    await run(page, 60);
    expect((await shown(page)).screen).toBe("results");
    await run(page, 600);
    await snap(page, info, "knockout-results-844x390");
  } finally {
    await context.close();
  }
});

test("a round that ends on time shows its break at once", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await openDuel(page, SIZES[1]);
    await end(page, "intermission", { ko: false, rites: [] });
    await run(page, 50);
    const now = await shown(page);
    expect(now.screen).toBe("is-break");
    expect(now.controls).toBe("visible");
  } finally {
    await context.close();
  }
});

for (const counted of [true, false])
  test(`a finger or key still fighting never picks an upgrade (${counted ? "clicks counted" : "clicks the browser counts 0"})`, async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    try {
      const page = await context.newPage();
      await openDuel(page, SIZES[3]);
      if (!counted) await uncountClicks(page);
      const picked = () => page.evaluate(() => (window as any).__rites);
      await end(page, "intermission");
      // The skill keys pick a rite in a break: not during the wait…
      await run(page, 500);
      await page.keyboard.press("KeyQ");
      await run(page, 560);
      // …nor with the button down since before the cards…
      await page.mouse.move(720, 60);
      await page.mouse.down();
      await run(page, 150);
      const card = page.locator(".choice-card").first();
      await expect(card).toHaveCount(1);
      const at = (await card.boundingBox())!;
      await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
      await page.mouse.up();
      // …nor as they fade in.
      await page.mouse.down();
      await page.mouse.up();
      await page.keyboard.press("KeyQ");
      expect(await picked()).toEqual([]);
      // …nor with a press begun as they fade in and let go once they are in:
      // what counts is when the finger went down (main.ts, notePointerDown).
      await page.mouse.down();
      await run(page, 400);
      await page.mouse.up();
      expect(await picked()).toEqual([]);
      // Once they are in, a click picks.
      await page.mouse.down();
      await page.mouse.up();
      expect(await picked()).toEqual([RITES[0]]);
    } finally {
      await context.close();
    }
  });
