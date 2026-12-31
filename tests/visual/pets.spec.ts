import { expect, test, type Page } from "@playwright/test";
import { box, openLobby, settle, snap, wearBought } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { shopServer } from "./shop-server";
import { canvasesInMemory } from "./memory-canvases";
import { PET_FX_FRAME } from "../../apps/client/src/pets/pet-frame";

// The Shop's Pets tab (docs/pets.md, screens/pets-view.ts): the three pets,
// the picked pet's power plans (a pet you have is renewed in My Pets:
// my-pets.spec.ts) and its 21 skins, at the review sizes. Every
// control takes a finger, nothing overlaps, and a whole flow (the free day,
// a skin bought and taken along, put away) sends the calls the server owns.
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "1280x720", width: 1280, height: 720, phone: false },
];
const calls = (page: Page) =>
  page.evaluate(() => (window as any).__shop.calls as unknown[]);
/** The pets' own calls: what was looked at ("seen") is saved a moment later,
 *  so it can land between any two of them. */
const petCalls = async (page: Page) =>
  ((await calls(page)) as unknown[][]).filter(([call]) => call === "pets");

async function openPets(page: Page, island = false) {
  const errors = await openLobby(page);
  if (island) await setInsets(page, ISLAND);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(page.locator(".fit-room")).toBeVisible();
  await page.click('[data-ui-section="pets"]');
  await expect(page.locator(".pet-grid .ui-tile")).toHaveCount(21);
  await settle(page);
  return errors;
}

for (const size of SIZES)
  test(`the Pets tab at ${size.name}`, async ({ browser }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, {
        balance: 5000,
        pets: {
          pets: {
            quillpup: {
              adopted: true,
              trialUsed: true,
              powerUntil: new Date(Date.now() + 6 * 86_400_000).toISOString(),
            },
          },
          skins: ["pet-quillpup-dj"],
          active: "quillpup",
          wearing: { quillpup: "pet-quillpup-dj" },
        },
      });
      const errors = await openPets(page, size.island);
      const inset = size.island ? ISLAND : undefined;
      // The pet following you is the one shown, in the skin it wears.
      await expect(
        page.locator('.pet-card[aria-pressed="true"]'),
      ).toHaveAttribute("data-pet-species", "quillpup");
      await expect(page.locator(".pet-stage-show .pet-art")).toHaveAttribute(
        "data-pet-skin",
        "pet-quillpup-dj",
      );
      await expect(page.locator(".pet-stage-power")).toContainText("Awake");
      await snap(page, info, `pets-${size.name}-open`);
      // No live fighter on a pet's stage.
      await expect(page.locator(".fit-stage .shop-live-stage")).toHaveCount(0);
      expect(
        await layoutProblems(page, { inset, phone: size.phone }),
        "Pets, opened",
      ).toEqual([]);
      // A pet you have is renewed in My Pets (my-pets.spec.ts): here, no
      // second set of plans, only where they are.
      await expect(page.locator(".pet-power-mine")).toBeVisible();
      await expect(page.locator("[data-pet-rent]")).toHaveCount(0);

      // Another pet: Sproutling's free day, then a skin bought and worn.
      await page.click('[data-pet-species="sproutling"]');
      await expect(page.locator(".pet-plans > .ui-btn")).toHaveCount(4);
      await settle(page);
      await snap(page, info, `pets-${size.name}-free-day`);
      expect(
        await layoutProblems(page, { inset, phone: size.phone }),
        "Sproutling, its free day offered",
      ).toEqual([]);
      // Every button a finger can take; plans one size.
      const sizes = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLElement>(
            ".pet-card, .pet-plans > .ui-btn",
          ),
        ].map((b) => {
          const r = b.getBoundingClientRect();
          return {
            name: b.textContent!.trim().replace(/\s+/g, " "),
            w: r.width,
            h: r.height,
            plan: b.matches(".pet-plans > *"),
            clipped: b.scrollWidth > b.clientWidth + 1,
          };
        }),
      );
      for (const s of sizes) {
        expect(s.h, `${s.name} tall enough`).toBeGreaterThanOrEqual(44);
        expect(s.clipped, `${s.name} reads in full`).toBe(false);
      }
      const plans = sizes.filter((s) => s.plan);
      expect(plans).toHaveLength(4);
      expect(new Set(plans.map((p) => Math.round(p.w))).size).toBe(1);
      await page.click('.pet-plans [data-pet-try="sproutling"]');
      // Adopted: its plans are now My Pets' (one place to renew).
      await expect(page.locator(".pet-power-mine")).toBeVisible();
      await expect(page.locator(".pet-plans")).toHaveCount(0);
      const skin = "pet-sproutling-grove";
      await page.click(`.pet-grid [data-pet-skin="${skin}"]`);
      await expect(page.locator(".pet-stage-show .pet-art")).toHaveAttribute(
        "data-pet-skin",
        skin,
      );
      await expect(page.locator(".fit-room .ui-panel-foot")).toBeVisible();
      await settle(page);
      await snap(page, info, `pets-${size.name}-skin`);
      await page.click(`[data-pet-buy="${skin}"]`);
      await page.locator("[data-ui-confirm-ok]").click();
      await wearBought(page);
      // Bought and taken along; dressing and putting away are My Pets'.
      await expect(
        page.locator(".ui-panel-foot [data-fit-pets]"),
      ).toBeVisible();
      await expect(
        page.locator("[data-pet-hide], [data-pet-wear]"),
      ).toHaveCount(0);
      await expect
        .poll(() => petCalls(page))
        .toEqual([
          ["pets", "try", { species: "sproutling" }],
          ["pets", "skin", { skin }],
          ["pets", "choose", { species: "sproutling", skin }],
        ]);
      await expect(
        page.locator(`.pet-grid [data-pet-skin="${skin}"] .ui-tile-foot`),
      ).toContainText("Out");
      // Put away, in My Pets: no pet follows you.
      await page.click(".ui-panel-foot [data-fit-pets]");
      await expect(page.locator(".fit-room")).toHaveAttribute(
        "data-fit-mode",
        "pets",
      );
      await page.click("[data-pet-hide]");
      await expect(page.locator(`[data-pet-wear="${skin}"]`)).toBeVisible();
      await expect
        .poll(async () => (await petCalls(page)).at(-1))
        .toEqual(["pets", "choose", { species: null, skin: null }]);
      await settle(page);
      expect(
        await layoutProblems(page, { inset, phone: size.phone }),
        "after the flow",
      ).toEqual([]);
      // Back to a fighter's tab: the fighter is on the stage again.
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await page.click('[data-ui-section="skins"]');
      await expect(page.locator(".fit-stage .shop-live-stage")).toHaveCount(1);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("a pet plan asks first, and the 120-day limit greys out a plan", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await shopServer(page, {
      balance: 3000,
      pets: {
        pets: {
          shellkin: {
            adopted: true,
            trialUsed: true,
            // 100 days ahead: a 30-day plan would pass 120.
            powerUntil: new Date(Date.now() + 100 * 86_400_000).toISOString(),
          },
        },
        active: "shellkin",
      },
    });
    const errors = await openPets(page);
    // Renewed in My Pets, the Wardrobe's tab (the Shop's Pets tab adopts).
    await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
    await page.click('.fit-room [data-ui-mode="pets"]');
    await expect(page.locator('[data-pet-rent="month"]')).toBeDisabled();
    await expect(page.locator('[data-pet-rent="week"]')).toBeEnabled();
    await page.click('[data-pet-rent="week"]');
    const modal = page.locator("[data-ui-confirm] .ui-modal");
    await expect(modal).toContainText("Shellkin");
    await expect(modal).toContainText("7 days");
    // Cancelled: nothing sent.
    await page.locator("[data-ui-cancel]").click();
    expect(await calls(page)).toEqual([]);
    await page.click('[data-pet-rent="week"]');
    await page.locator("[data-ui-confirm-ok]").click();
    await expect(page.locator(".pet-power-left")).toContainText("106d");
    expect(await calls(page)).toEqual([
      ["pets", "rent", { species: "shellkin", plan: "week" }],
    ]);
    // The coins in the header follow.
    expect(await page.evaluate(() => (window as any).__shop.balance)).toBe(
      2400,
    );
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("the stage's pet stands still with Reduce motion", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    // Its pixels are held to the bit, which a canvas on the GPU can't be.
    await canvasesInMemory(page);
    await shopServer(page, {
      pets: { skins: [], active: null },
    });
    await openPets(page);
    // A Mythical: the liveliest pet there is.
    await page.click('[data-pet-species="quillpup"]');
    await page.click('.pet-grid [data-pet-skin="pet-quillpup-cometking"]');
    const running = await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) =>
            (a.effect as KeyframeEffect | null)?.target?.closest?.(
              ".pet-stage-show",
            ),
          ).length,
    );
    expect(running).toBe(0);
    // ...and the moving pet (pet-stage-rig.ts) isn't there: one picture with
    // its aura round it (pet-stage-still.ts), never drawn again.
    const still = page.locator(".pet-stage-show .pet-stage-rig");
    await expect(still).toHaveCount(1);
    await expect(page.locator(".pet-stage-show .is-rigged")).toHaveCount(1);
    // Paintings from here on, beside its pixels: a red run says whether it
    // was drawn again or only read back differently.
    await still.evaluate((c: HTMLCanvasElement) => {
      const g = c.getContext("2d")!,
        draw = g.drawImage as (...args: unknown[]) => void;
      c.dataset.paintings = "0";
      g.drawImage = ((...args: unknown[]) => {
        c.dataset.paintings = String(Number(c.dataset.paintings) + 1);
        draw.apply(g, args);
      }) as typeof g.drawImage;
    });
    const pixels = () =>
      still.evaluate((c: HTMLCanvasElement) => {
        const { data } = c
          .getContext("2d")!
          .getImageData(0, 0, c.width, c.height);
        let sum = 0,
          painted = 0;
        for (let i = 0; i < data.length; i++) {
          sum = (sum * 31 + data[i]) >>> 0;
          if (i % 4 === 3 && data[i]) painted++;
        }
        return { sum, painted, paintings: c.dataset.paintings };
      });
    const before = await pixels();
    expect(before.painted).toBeGreaterThan(1000);
    expect(before.paintings).toBe("0");
    await page.waitForTimeout(1200);
    expect(await pixels()).toEqual(before);
    // Another rarity shows all it has in the svg: no canvas for it.
    await page.click('.pet-grid [data-pet-skin="pet-quillpup-classic"]');
    await expect(still).toHaveCount(0);
    expect((await box(page, ".pet-stage-show .pet-art")).width).toBeGreaterThan(
      80,
    );
  } finally {
    await context.close();
  }
});

test("the stage's pet fidgets once at a time, never for ever", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });
  try {
    const page = await context.newPage();
    await shopServer(page, { pets: { skins: [], active: null } });
    await openPets(page);
    await page.click('[data-pet-species="quillpup"]');
    await page.click('.pet-grid [data-pet-skin="pet-quillpup-cometking"]');
    const running = () =>
      page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) =>
            (a.effect as KeyframeEffect | null)?.target?.closest?.(
              ".pet-stage-show",
            ),
          )
          .map((a) => a.effect!.getTiming().iterations),
      );
    // A picked skin moves at once: its motion, glow and shimmer. (A
    // Mythical's particles are its own sprites on the canvas, not CSS:
    // pets/mythic-fx.ts.)
    await expect
      .poll(async () => (await running()).length)
      .toBeGreaterThanOrEqual(3);
    expect((await running()).every((n) => Number.isFinite(n))).toBe(true);
    // Then it rests until the next fidget.
    await expect
      .poll(async () => (await running()).length, { timeout: 6000 })
      .toBe(0);
  } finally {
    await context.close();
  }
});

// The svg's idle move used to play while its parts were painted: a flier sank
// to the floor and hopped up again as they took over (Chromium drops its
// `translate` under the move's `transform`), and a Mythical's colours turned
// and snapped back. An ordinary flier too; and a pet whose parts fail to
// paint keeps its idle.
for (const skin of ["pet-sproutling-worldseed", "pet-sproutling-mint"])
  for (const painted of [true, false])
    test(`${skin} stands still until its parts take over${painted ? "" : ", and fidgets if they never do"}`, async ({
      browser,
    }) => {
      const WAIT = 12;
      const context = await browser.newContext({
        viewport: { width: 844, height: 390 },
      });
      try {
        const page = await context.newPage();
        await shopServer(page, { pets: { skins: [], active: null } });
        await openPets(page);
        await page.click('[data-pet-species="quillpup"]');
        // Painted, or given up, only once the svg has stood there for WAIT
        // frames, not after a set time: CI's slow renderer drew one frame in
        // a second. What the stage shows each frame until then, and whether
        // its pet fidgets.
        await page.evaluate(
          ([skin, painted, WAIT]) => {
            let waited = 0;
            let release = () => {};
            const stood = new Promise<void>((done) => (release = done));
            const decode = HTMLImageElement.prototype.decode;
            HTMLImageElement.prototype.decode = async function () {
              await stood;
              if (!painted)
                throw new DOMException("not painted", "EncodingError");
              return decode.call(this);
            };
            const seen = ((window as unknown as { __idle: string[] }).__idle =
              [] as string[]);
            const look = () => {
              const pet = document.querySelector(".pet-stage-show .pet-art");
              seen.push(
                [
                  pet?.getAttribute("data-pet-skin"),
                  pet?.classList.contains("is-rigged") ? "rigged" : "svg",
                  pet?.classList.contains("is-fidget") ? "fidget" : "rest",
                ].join(" "),
              );
              if (seen.at(-1)!.startsWith(skin) && ++waited === WAIT) release();
              requestAnimationFrame(look);
            };
            requestAnimationFrame(look);
          },
          [skin, painted, WAIT] as const,
        );
        await page.evaluate((id) => {
          document
            .querySelector<HTMLElement>('[data-pet-species="sproutling"]')!
            .click();
          document
            .querySelector<HTMLElement>(
              `.pet-grid button[data-pet-skin="${id}"]`,
            )!
            .click();
        }, skin);
        const seen = () =>
          page.evaluate(
            () => (window as unknown as { __idle: string[] }).__idle,
          );
        const last = `${skin} ${painted ? "rigged" : "svg"} fidget`;
        await expect
          .poll(async () => (await seen()).includes(last), { timeout: 30000 })
          .toBe(true);
        const frames = await seen();
        const waited = frames
          .slice(0, frames.indexOf(last))
          .filter((f) => f.startsWith(skin));
        expect(waited.length).toBeGreaterThanOrEqual(WAIT);
        expect(waited.filter((f) => f.endsWith(" fidget")).length).toBe(0);
      } finally {
        await context.close();
      }
    });

/**
 * The stage's canvas, read: the lowest row its pet's solid pixels reach
 * (its feet, in the box's 100 units: the ground is at 92), and a hash of
 * what it draws (to tell it moves).
 */
const stageRig = (page: Page) =>
  page.evaluate((frame) => {
    const c = document.querySelector<HTMLCanvasElement>(
      ".pet-stage-show .pet-stage-rig",
    );
    if (!c || !c.width) return null;
    const g = c.getContext("2d")!,
      d = g.getImageData(0, 0, c.width, c.height).data;
    let low = -1,
      sum = 0;
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++) {
        const a = d[(y * c.width + x) * 4 + 3];
        sum = (sum + a * (x + 1) * (y + 7)) % 1e9;
        if (a > 200) low = y;
      }
    // (The canvas reaches past the box by its frame: pets/pet-frame.ts.)
    const k = c.width / frame.size;
    return { feet: low / k + frame.y, sum };
  }, PET_FX_FRAME);

// Owner, 5 Dec: "trong shop pet cứng đờ, tay chân body mắt mũi bộ phận cơ
// thể ko cử động được sinh động như ở ngoài plaza". The stage's pet moves
// part by part as in the Plaza (screens/pet-stage-rig.ts): it breathes and
// blinks standing on its floor, hops facing you (never a turn to its side,
// owner, 6 Dec), and a flier takes off and lands; a Shellkin stays on the
// ground.
for (const size of SIZES)
  test(`the stage's pet moves part by part, like the Plaza's (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, { pets: { skins: [], active: null } });
      const errors = await openPets(page, size.island);
      await page.click('[data-pet-species="sproutling"]');
      await page.click('.pet-grid [data-pet-skin="pet-sproutling-sakura"]');
      await expect(page.locator(".pet-stage-show .pet-art")).toHaveClass(
        /is-rigged/,
      );
      // Picked, it says hello once, its species' own (owner, 7 Dec: "chỉ
      // cần 1 hành động chào của riêng từng pet lúc bấm chọn là đc rồi")...
      const stage = () =>
        page.evaluate(() => (window as any).__petStage.state());
      expect((await stage()).greets).toBe(1);
      await expect.poll(async () => (await stage()).trick).toBe(null);
      // ...and then nothing more plays of itself: it hovers, breathing.
      for (let i = 0; i < 8; i++) {
        await page.waitForTimeout(1000);
        const st = await stage();
        expect(st.trick, "no act of its own").toBe(null);
        expect(st.flight, "no flight of its own").toBeLessThan(0.05);
      }
      expect((await stage()).greets).toBe(1);
      await page.waitForTimeout(400);
      const a = (await stageRig(page))!;
      // A Sproutling hovers over its floor (owner, 6 Dec): its feet well
      // above the ground (92), never far off its stage.
      expect(a.feet, "hovering").toBeLessThan(88);
      expect(a.feet, "hovering").toBeGreaterThan(70);
      // Alive: what it draws changes as it breathes and looks about.
      await page.waitForTimeout(700);
      expect((await stageRig(page))!.sum).not.toBe(a.sum);
      await settle(page);
      await snap(page, info, `pets-rig-${size.name}-standing`);
      // A tap on it: hello again.
      const petBox = (await page
        .locator(".pet-stage-show .pet-stage-pet")
        .boundingBox())!;
      await page.mouse.click(
        petBox.x + petBox.width / 2,
        petBox.y + petBox.height / 2,
      );
      await expect.poll(async () => (await stage()).greets).toBe(2);
      expect((await stage()).trick).toBe("cheer");
      await expect.poll(async () => (await stage()).trick).toBe(null);
      // ...or on its tile again.
      await page.click('.pet-grid [data-pet-skin="pet-sproutling-sakura"]');
      await expect.poll(async () => (await stage()).greets).toBe(3);
      await expect.poll(async () => (await stage()).trick).toBe(null);
      // A hop: it faces you all through it, never a turn to its side
      // (owner, 6 Dec).
      await page.evaluate(() =>
        (window as any).__petStage.act({ kind: "trick", trick: "hop" }),
      );
      const views = new Set<string>();
      for (let i = 0; i < 10; i++) {
        views.add(
          await page.evaluate(() => (window as any).__petStage.state().view),
        );
        await page.waitForTimeout(120);
      }
      expect([...views]).toEqual(["front"]);
      // A flight: up off its floor, wings beating, then down again.
      await page.evaluate(() =>
        (window as any).__petStage.act({ kind: "fly", seconds: 2 }),
      );
      await expect
        .poll(() =>
          page.evaluate(() => (window as any).__petStage.state().flight),
        )
        .toBeGreaterThan(0.9);
      // (Flying is only 1.7 Plaza px over its hover, less than its bob:
      // the gait says it flies; its feet say it is still up.)
      const up = (await stageRig(page))!;
      expect(up.feet, "aloft").toBeLessThan(88);
      await snap(page, info, `pets-rig-${size.name}-flying`);
      await expect
        .poll(
          () => page.evaluate(() => (window as any).__petStage.state().flight),
          { timeout: 6000 },
        )
        .toBeLessThan(0.05);
      await page.waitForTimeout(400);
      expect(
        Math.abs((await stageRig(page))!.feet - a.feet),
        "back to its hover",
        // (Its hover bobs ±1.7 Plaza px, about ±3.8 units: two looks can
        // fall a whole bob apart.)
      ).toBeLessThan(8.5);

      // A Shellkin: on the ground, even asked to fly.
      await page.click('[data-pet-species="shellkin"]');
      await expect
        .poll(() =>
          page.evaluate(() => (window as any).__petStage.state().skin),
        )
        .toMatch(/^pet-shellkin/);
      await page.evaluate(() => {
        const s = (window as any).__petStage;
        s.act({ kind: "fly", seconds: 2 });
      });
      await page.waitForTimeout(1500);
      expect(
        await page.evaluate(() => (window as any).__petStage.state().air),
      ).toBe(0);
      await settle(page);
      await snap(page, info, `pets-rig-${size.name}-shellkin`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Owner, 6 Dec: Sproutling stood over its shadow, a gap under its feet in
// the Lobby, the Plaza, the Shop and matches. Every skin's feet, in every
// view, now reach the ground at y 92 (pets/pet-art.ts PET_STAND_DROP): all
// of them draw from the same art, so this holds wherever a pet shows.
test("every pet's feet reach the ground in every view", async ({ page }) => {
  test.setTimeout(120_000);
  await openLobby(page);
  const out: string[] = await page.evaluate(async () => {
    const { petFeet } = await import("/pet-feet.ts");
    return petFeet();
  });
  expect(out.length).toBeGreaterThan(50);
  for (const row of out) {
    const feetY = Number(row.split(" ")[2]);
    expect(feetY, row).toBeGreaterThanOrEqual(91);
    expect(feetY, row).toBeLessThanOrEqual(94);
  }
});

// Owner, 6 Dec: pets read soft, their outlines jagged, on a phone. The
// stage paints its pet as finely as it shows on the screen: on a 3×
// phone, at least as many pixels a unit as its canvas has.
test("the stage's pet is painted as finely as a 3× phone shows it", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await shopServer(page, { pets: { skins: [], active: null } });
    await openPets(page);
    await page.click('[data-pet-species="sproutling"]');
    await expect(page.locator(".pet-stage-show .pet-art")).toHaveClass(
      /is-rigged/,
    );
    const s = await page.evaluate(() => (window as any).__petStage.state());
    expect(s.need, "the canvas's px a unit").toBeGreaterThan(3);
    expect(s.res, "painted px a unit").toBeGreaterThanOrEqual(
      Math.min(6.4, s.need - 0.05),
    );
  } finally {
    await context.close();
  }
});
