import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  openPlaza,
  pickRoomMode,
  pushUntilBattle,
  settle,
  snap,
} from "./helpers";
import { setInsets } from "./ui-measure";
import { plazaControls } from "../../apps/client/src/plaza/plaza-screen-size";
import {
  PLAZA_FISHING,
  PLAZA_PLACES,
  PLAZA_SPOTS,
} from "../../packages/shared/src/plaza";

/*
 * Where the Plaza's Dash (KICK), Jump and the button of the spot you stand
 * by are on a touch screen (plaza/plaza-screen-size.ts, plazaControls): in a
 * phone's corner on a phone, and on a tablet or an open fold as much further
 * in and higher as a fight's controls, so the thumb rests in the same place
 * in both (owner, 25 Dec 2026). Fishing's Cast, Reel and Hold take Jump's
 * corner. Their sizes: plaza-controls.spec.ts.
 */
type Size = { width: number; height: number };
const label = (s: Size) => `${s.width}x${s.height}`;
const TABLETS: Size[] = [
  { width: 841, height: 701 },
  { width: 1133, height: 744 },
  { width: 1180, height: 820 },
  { width: 1366, height: 1024 },
];
const PHONES = [
  { width: 667, height: 375, inset: null },
  { width: 844, height: 390, inset: null },
  {
    width: 852,
    height: 393,
    inset: { left: 59, right: 59, top: 0, bottom: 21 },
  },
];
/** How far (px) Jump's middle may be from the fight's basic attack's: they
 *  are not one size, so their middles are not one point. About 3 mm. */
const SAME_PLACE = 20;

async function openTouch(browser: Browser, size: Size) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: true,
    hasTouch: true,
  });
  return { context, page: await context.newPage() };
}

/** A control's box, from the screen's right and bottom edges. */
const fromCorner = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => {
    const r = el.getBoundingClientRect();
    return {
      right: innerWidth - r.right,
      bottom: innerHeight - r.bottom,
      width: r.width,
      height: r.height,
      middle: {
        right: innerWidth - r.x - r.width / 2,
        bottom: innerHeight - r.y - r.height / 2,
      },
    };
  });

/** Once the Plaza is laid out for `size`. It hears of a new window a moment
 *  after the window has it; read before that, Jump is where the last size had
 *  it (CI, 26 Dec 2026: 841x701's place taken for 1133x744's). */
async function laidOutFor(page: Page, size: Size) {
  const controls = plazaControls(true, size.width, size.height);
  await expect
    .poll(
      () =>
        page
          .locator(".plaza-layer")
          .evaluate(
            (layer, names) =>
              Object.fromEntries(
                names.map((name) => [
                  name,
                  (layer as HTMLElement).style.getPropertyValue(name),
                ]),
              ),
            Object.keys(controls),
          ),
      { message: `the Plaza laid out for ${label(size)}` },
    )
    .toEqual(controls);
  await settle(page);
}

for (const phone of PHONES)
  test(`a phone's Dash and Jump stay in their corner (${label(phone)})`, async ({
    browser,
  }) => {
    const { context, page } = await openTouch(browser, phone);
    const errors = await openPlaza(page);
    if (phone.inset) await setInsets(page, phone.inset);
    const right = Math.max(14, phone.inset?.right ?? 0),
      bottom = Math.max(14, phone.inset?.bottom ?? 0);
    expect(await fromCorner(page, "#pz-jump")).toMatchObject({
      right,
      bottom,
      width: 88,
    });
    // Dash left of Jump (88 px and a 10 px gap), on the same line.
    expect(await fromCorner(page, "#pz-dash")).toMatchObject({
      right: right + 98,
      bottom,
      width: 70,
    });
    // Fishing's in the same corner (its mode is shown here without a walk).
    expect(
      await page.locator("#pz-fishhud").evaluate((hud) => {
        (hud as HTMLElement).hidden = false;
        const act = hud.querySelector("#pz-fish-act")!.getBoundingClientRect();
        (hud as HTMLElement).hidden = true;
        return [innerWidth - act.right, innerHeight - act.bottom, act.width];
      }),
    ).toEqual([right, bottom, 92]);
    // The round buttons right over Jump.
    expect(await fromCorner(page, ".plaza-layer .pz-left")).toMatchObject({
      right,
      bottom: bottom + 98,
    });
    expect(errors).toEqual([]);
    await context.close();
  });

test("on tablets and folds the thumb rests in the Plaza where it does in a fight", async ({
  browser,
}) => {
  test.setTimeout(240_000);
  const { context, page } = await openTouch(browser, TABLETS[0]);
  const errors = await openPlaza(page);
  const jump = new Map<string, Awaited<ReturnType<typeof fromCorner>>>();
  for (const size of TABLETS) {
    await page.setViewportSize(size);
    await laidOutFor(page, size);
    jump.set(label(size), await fromCorner(page, "#pz-jump"));
  }
  expect(errors).toEqual([]);
  await context.close();

  const fight = await openTouch(browser, TABLETS[0]);
  await openHub(fight.page);
  await fight.page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
  );
  await openPlayPanel(fight.page);
  await pickRoomMode(fight.page, "duel");
  await createRoom(fight.page);
  await pushUntilBattle(fight.page);
  for (const size of TABLETS) {
    await fight.page.setViewportSize(size);
    const plaza = jump.get(label(size))!.middle;
    // Both sides at one moment: the fight, too, hears of its window late.
    await expect
      .poll(
        async () => {
          const attack = (await fromCorner(fight.page, ".touch-attack")).middle;
          return Math.max(
            Math.abs(attack.right - plaza.right),
            Math.abs(attack.bottom - plaza.bottom),
          );
        },
        { message: `${label(size)}: Jump from the basic attack` },
      )
      .toBeLessThanOrEqual(SAME_PLACE);
  }
  await fight.context.close();
});

/** Every visible piece of HUD near the controls, by name. */
const pieces = (page: Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        ".plaza-layer .pz-act, .plaza-layer .pz-round, .plaza-layer #pz-runcard, .plaza-layer #pz-feed > div, .plaza-layer #pz-ring, #pz-fish-act, #pz-fish-hint, #pz-fish-exit, #toast.show",
      ),
    ]
      .filter((el) => el.checkVisibility() && el.offsetWidth > 0)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          name: el.id || el.className || el.textContent!,
          moved: el.matches(
            ".pz-act, #pz-runcard, #pz-ring, #pz-fish-act, .pz-fish-side *",
          ),
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          /** On its way in or out (not a pulse, which never ends). */
          sliding: el
            .getAnimations()
            .some(
              (a) =>
                a.effect?.getTiming().iterations !== Infinity &&
                a.playState !== "finished",
            ),
        };
      }),
  );
/** The pieces where they rest. The pitch's bots score whenever they do, and
 *  a goal's line that came between settling and reading was read on the first
 *  frame of its way in: 2 px past the edge, and unseen (CI, 28 Dec 2026). */
async function piecesAtRest(page: Page) {
  let all: Awaited<ReturnType<typeof pieces>> = [];
  await expect
    .poll(
      async () => {
        await settle(page);
        all = await pieces(page);
        return all.filter((p) => p.sliding).map((p) => p.name);
      },
      { message: "the Plaza's pieces still sliding" },
    )
    .toEqual([]);
  return all;
}
/** The names seen, once every piece is on screen, and the ones that moved
 *  (and the stick, held) are clear of everything. */
async function expectClear(page: Page, size: Size, scene: string) {
  const all = await piecesAtRest(page);
  all.forEach((a, i) => {
    const where = `${scene}: ${a.name}`;
    expect(a.left, where).toBeGreaterThanOrEqual(0);
    expect(a.top, where).toBeGreaterThanOrEqual(0);
    expect(a.right, where).toBeLessThanOrEqual(size.width);
    expect(a.bottom, where).toBeLessThanOrEqual(size.height);
    for (const b of all.slice(i + 1).filter((b) => a.moved || b.moved))
      expect(
        Math.max(
          b.left - a.right,
          a.left - b.right,
          b.top - a.bottom,
          a.top - b.bottom,
        ),
        `${where} by ${b.name}`,
      ).toBeGreaterThanOrEqual(0);
  });
  return all.map((p) => p.name);
}

/** Somebody's goal, for the feed. */
const GOAL = { kind: "goal", id: 900_001, name: "Striker", side: 0 };

test("a goal's line that comes while the pieces are read is measured where it rests", async ({
  browser,
}) => {
  const size = TABLETS[1];
  const { context, page } = await openTouch(browser, size);
  const errors = await openPlaza(page);
  // Right after the next settling, held on the first frame of its way in.
  await page.evaluate((goal) => {
    const animations = document.getAnimations.bind(document);
    document.getAnimations = () => {
      document.getAnimations = animations;
      queueMicrotask(() => {
        (window as any).__sock.fire("plaza-news", goal);
        const line = document.querySelector("#pz-feed > div")!;
        for (const a of line.getAnimations()) a.pause();
      });
      return animations();
    };
  }, GOAL);
  const names = await expectClear(page, size, "a goal's line");
  expect(names.some((name) => name.includes("Striker"))).toBe(true);
  expect(errors).toEqual([]);
  await context.close();
});

for (const size of TABLETS)
  for (const lang of ["es", "vi"])
    test(`the moved controls run into nothing (${label(size)}, ${lang})`, async ({
      browser,
    }, info) => {
      test.setTimeout(240_000);
      const { context, page } = await openTouch(browser, size);
      await page.addInitScript(
        (l) => localStorage.setItem("ea-locale", l),
        lang,
      );
      // The longest toast the Plaza says (plaza-toast-clear.spec.ts).
      const errors = await openPlaza(page, { giftHint: true });
      await expect(page.locator("#toast.show")).toBeVisible();
      const words = await page.locator("#toast").textContent();
      // Its own time over, nothing takes it down but the test.
      await expect(page.locator("#toast")).not.toHaveClass(/show/);
      const toast = () =>
        page.evaluate((words) => {
          const el = document.getElementById("toast")!;
          el.textContent = words;
          el.classList.add("show");
        }, words);
      const stand = (at: { x: number; y: number }) =>
        page.evaluate(
          ([x, y]) => (window as any).__plazaPosition(x, y),
          [at.x, at.y],
        );
      const shot = `plaza-place-${label(size)}-${lang}`;

      // Every spot's button, with the toast up and the stick held where a
      // fight's stands.
      await page.evaluate(() =>
        document.getElementById("pz-joy")!.dispatchEvent(
          new PointerEvent("pointerdown", {
            bubbles: true,
            pointerId: 7,
            pointerType: "touch",
            clientX: 167,
            clientY: innerHeight - 200,
          }),
        ),
      );
      for (const spot of PLAZA_SPOTS) {
        await stand(spot);
        const button = page.locator("#pz-interact");
        await expect(button).toBeVisible();
        await expect(button).toHaveAttribute("data-id", spot.id);
        await toast();
        expect(await expectClear(page, size, spot.id)).toEqual(
          expect.arrayContaining(["pz-interact", "toast", "pz-ring"]),
        );
        await snap(page, info, `${shot}-${spot.id}`);
      }
      await page.evaluate(() =>
        dispatchEvent(
          new PointerEvent("pointerup", { pointerId: 7, bubbles: true }),
        ),
      );

      // On the runway: its card, over the row, with a goal's news.
      await stand(PLAZA_PLACES.find((p) => p.id === "runway")!);
      await expect(page.locator("#pz-runcard")).toBeVisible();
      await page.evaluate(
        (goal) => (window as any).__sock.fire("plaza-news", goal),
        GOAL,
      );
      await expect(page.locator("#pz-feed > div").first()).toBeVisible();
      await toast();
      await expectClear(page, size, "runway");
      await snap(page, info, `${shot}-runway`);

      // KICK.
      await page.evaluate(() => {
        const w = window as any,
          match = [...w.__plazaWorld.copies.values()][0].pitch.match,
          at = { x: 2250, y: 900 };
        match.bots = [];
        Object.assign(match.ball, { x: at.x + 45, y: at.y, z: 0 });
        Object.assign(match.ball, { vx: 0, vy: 0, vz: 0, lock: 0 });
        w.__plazaPosition(at.x, at.y);
        w.__plaza.place(at);
      });
      await expect(page.locator("#pz-dash")).toHaveClass(/kick/);
      await toast();
      await expectClear(page, size, "kick");
      await snap(page, info, `${shot}-kick`);
      expect(errors).toEqual([]);
      await context.close();
    });

for (const size of TABLETS)
  test(`fishing's buttons take Jump's corner and cover nothing (${label(size)})`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const { context, page } = await openTouch(browser, size);
    await page.addInitScript(() => localStorage.setItem("ea-locale", "es"));
    const errors = await openPlaza(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__plazaBiteAfter = 600_000;
      w.__plazaBiteHold = true;
    });
    const jump = await fromCorner(page, "#pz-jump");
    const spot = PLAZA_SPOTS.find((s) => s.id === "fish")!;
    await page.evaluate(
      ([x, y]) => (window as any).__plazaPosition(x, y),
      [spot.x, spot.y],
    );
    await page.locator("#pz-interact").click();
    const act = page.locator("#pz-fish-act");
    await expect(act).toBeVisible();
    const phase = () =>
      page.evaluate(() => (window as any).__plaza.fishingMode.phase);
    /** The button in Jump's corner, clear of what else fishing shows. */
    const inPlace = async (scene: string) => {
      // (Laid out, not drawn: Reel pulses while a fish bites.)
      const at = await act.evaluate((el) => {
        const s = getComputedStyle(el);
        return { right: parseFloat(s.right), bottom: parseFloat(s.bottom) };
      });
      expect(at.right, scene).toBeCloseTo(jump.right, 0);
      expect(at.bottom, scene).toBeCloseTo(jump.bottom, 0);
      await expectClear(page, size, scene);
      await snap(page, info, `plaza-place-${label(size)}-${scene}`);
    };
    // The camera settled on the pond.
    await page.waitForTimeout(1500);
    await inPlace("cast");
    await act.click();
    await expect.poll(phase).toBe("wait");
    // The float, where the line went, clear of every button.
    const float = await page.evaluate(({ x, y }) => {
      const v = (window as any).__plaza.view();
      return {
        x: (x - v.x0) * v.z,
        y: (y - v.y0) * v.z,
      };
    }, PLAZA_FISHING.bobber);
    for (const p of await piecesAtRest(page))
      expect(
        Math.max(
          p.left - float.x,
          float.x - p.right,
          p.top - float.y,
          float.y - p.bottom,
        ),
        `the float by ${p.name}`,
      ).toBeGreaterThan(40);
    await inPlace("reel");
    await page.evaluate(() => (window as any).__plazaBiteNow());
    await expect.poll(phase).toBe("bite");
    // The fight's end waits until Hold has been read (plaza-controls.spec.ts).
    await page.evaluate(() => (window as any).__plaza.holdFishLanding(true));
    await act.click({ force: true });
    // (A slow machine's tap can come after the bite: no fight then.)
    const hooked = await expect
      .poll(phase, { intervals: [50], timeout: 5_000 })
      .toBe("fight")
      .then(
        () => true,
        () => false,
      );
    if (hooked) {
      await expect(act).toHaveAttribute("data-kind", "fight");
      await inPlace("hold");
    }
    expect(errors).toEqual([]);
    await context.close();
  });
