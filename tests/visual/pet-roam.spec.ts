import { expect, test, type Page } from "@playwright/test";
import { openPlaza, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * A pet with a mind of its own (owner, 4 Dec: "pet sẽ thông minh, tướng
 * đứng yên sau 1 chút thì nó sẽ di chuyển cử động làm trò xung quanh"):
 * you stand still a while and your pet, good as gold at your heel (owner,
 * 4 Dec: "đứng ngoan ngoãn hơn"), now and then goes on a little errand
 * round you, stops to look back at you, sniffs or does a trick; you walk
 * and it comes back to heel (pets/pet-roam.ts). With Reduce motion it
 * stays at heel. How long it sits between errands, and how many stay by
 * its heel, is pet-roam.test.ts's: here its rests are cut short and its
 * errands are all strolls (`__roamHurry`), to see them.
 */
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

/**
 * Watch your pet each frame from now (CI's slow renderer may look late):
 * how far it got from where it stood, the tricks it did on its own, and
 * whether it ever stood at a spot of its own facing you.
 */
const watch = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      pet = w.__plaza.P.pet;
    w.__roam = {
      x0: pet.x,
      y0: pet.y,
      far: 0,
      tricks: [] as string[],
      facedYou: false,
    };
    w.__roamHurry = true;
    if (w.__roamWatch) return;
    w.__roamWatch = true;
    let last: string | null = null;
    const look = () => {
      const P = w.__plaza.P,
        pet = P.pet,
        r = w.__roam;
      if (pet?.ready) {
        if (w.__roamHurry) {
          const roam = pet.roam;
          if (!roam.active) roam.nextIn = Math.min(roam.nextIn, 0.3);
          // An errand that stays by its heel (one at heel, or a spot just
          // beside it) is picked again, so each one here is a stroll to
          // see. On CI's slow renderer the Plaza's 0.05 s frame cap leaves
          // only a few seconds of its time in the polls' 40 s.
          else if (
            roam.leg === "out" &&
            Math.hypot(roam.spot.x - roam.home.x, roam.spot.y - roam.home.y) <
              36
          ) {
            roam.active = false;
            roam.nextIn = 0;
          }
        }
        r.far = Math.max(r.far, Math.hypot(pet.x - r.x0, pet.y - r.y0));
        if (pet.roam.active && pet.trick && pet.trick !== last)
          r.tricks.push(pet.trick);
        last = pet.trick;
        if (
          pet.roam.active &&
          !pet.moving &&
          Math.abs(pet.x - P.x) > 8 &&
          pet.flip === P.x > pet.x
        )
          r.facedYou = true;
      }
      requestAnimationFrame(look);
    };
    look();
  });
const roamSeen = (page: Page) =>
  page.evaluate(() => {
    const r = (window as any).__roam;
    return {
      far: r.far as number,
      tricks: r.tricks as string[],
      facedYou: r.facedYou as boolean,
    };
  });

/** Your pet, ready in parts, on the open path south of the fountain. */
async function standWithPet(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__plazaPosition(1350, 1560);
    w.__plaza.place({ face: -1 });
    w.__plazaWorld.updateProfile("local", {
      pet: { species: "sproutling", skin: "pet-sproutling-honeybee" },
    });
  });
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const pet = (window as any).__plaza.P.pet;
          return !!pet?.ready && pet.rigged;
        }),
      { timeout: 20_000 },
    )
    .toBe(true);
}

for (const size of SIZES)
  test(`your pet wanders about you and does tricks while you stand (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(150_000);
    const ctx = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await ctx.newPage();
      const errors = await openPlaza(page);
      if (size.island) await setInsets(page, ISLAND);
      await standWithPet(page);
      await watch(page);

      // Standing: it soon sets off, strolls a good way round you, stops to
      // look back at you and does a trick of its own.
      await expect
        .poll(
          async () => {
            const r = await roamSeen(page);
            return r.far > 30 && r.tricks.length > 0 && r.facedYou;
          },
          { timeout: 40_000 },
        )
        .toBe(true);
      // Never far: within its ring round you (pet-roam's 34–60 px; the
      // ground's depth squeezes up and down).
      const gap = await page.evaluate(() => {
        const P = (window as any).__plaza.P;
        return Math.hypot(P.pet.x - P.x, P.pet.y - P.y);
      });
      expect(gap).toBeLessThan(90);
      await snap(page, info, `pet-roam-away-${size.name}`);
      // Caught mid-trick, for the eye.
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const pet = (window as any).__plaza.P.pet;
              return pet.roam.active && !!pet.trick;
            }),
          { timeout: 40_000, intervals: [50] },
        )
        .toBe(true);
      await snap(page, info, `pet-roam-trick-${size.name}`);

      // You walk off: it stops wandering and trots back to heel.
      await page.evaluate(() => ((window as any).__roamHurry = false));
      const layer = page.locator(".plaza-layer");
      await layer.focus();
      await page.keyboard.down("d");
      await expect
        .poll(() =>
          page.evaluate(() => (window as any).__plaza.P.pet.roam.active),
        )
        .toBe(false);
      await page.keyboard.up("d");
      // Back at heel (40 px behind you, a step aside) within a moment of
      // stopping, well before it may set off again (5 s of the Plaza's
      // time, which on CI's slow renderer runs well behind the clock).
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const P = (window as any).__plaza.P;
              return (
                !P.pet.roam.active &&
                Math.abs(P.pet.x - P.x) < 48 &&
                Math.abs(P.pet.y - P.y) < 16
              );
            }),
          { timeout: 5_000, intervals: [50] },
        )
        .toBe(true);
      expect(errors).toEqual([]);
    } finally {
      await ctx.close();
    }
  });

test("with Reduce motion your pet stays at heel", async ({ browser }) => {
  test.setTimeout(90_000);
  const ctx = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await ctx.newPage();
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = await openPlaza(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__plazaPosition(1350, 1560);
      w.__plazaWorld.updateProfile("local", {
        pet: { species: "sproutling", skin: "pet-sproutling-honeybee" },
      });
    });
    await expect
      .poll(() => page.evaluate(() => !!(window as any).__plaza.P.pet?.ready))
      .toBe(true);
    // Let it settle at heel, then watch it through a long stand.
    await page.waitForTimeout(800);
    await watch(page);
    await page.waitForTimeout(7_000);
    const r = await roamSeen(page);
    expect(r.far).toBeLessThan(2);
    expect(r.tricks).toEqual([]);
    expect(
      await page.evaluate(() => (window as any).__plaza.P.pet.roam.active),
    ).toBe(false);
    expect(errors).toEqual([]);
  } finally {
    await ctx.close();
  }
});
