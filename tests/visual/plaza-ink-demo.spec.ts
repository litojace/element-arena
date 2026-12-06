import { expect, test, type Page } from "@playwright/test";
import { openLobby, openPlaza } from "./helpers";

/*
 * DEMO (not for merge): the Plaza drawn with three pens, 1.0 (today), 0.8
 * (the champions' and pets' weight) and 0.6 (the dens' pen), at the main
 * square, the dock and the shops, with champions and pets standing there.
 * PLAZA_INK_OUT=<folder> saves the pictures; scripts/plaza-ink-demo/sheet.py
 * lays them out.
 */
const OUT = process.env.PLAZA_INK_OUT ?? "test-results/plaza-ink";
const LEVELS = [1, 0.8, 0.6, 0.5];
const SIZES = [
  { name: "667", width: 667, height: 375, dpr: 1 },
  { name: "844", width: 844, height: 390, dpr: 1 },
  { name: "zoom", width: 667, height: 375, dpr: 3 },
];
/** Where the player stands, and where two friends stand next to them. */
const SPOTS = [
  {
    name: "square",
    x: 1350,
    y: 1030,
    friends: [
      [-110, 40],
      [120, 30],
    ],
  },
  {
    name: "dock",
    x: 2038,
    y: 1427,
    friends: [
      [-170, -40],
      [-150, 45],
    ],
  },
  {
    name: "shops",
    x: 1745,
    y: 560,
    friends: [
      [-120, 30],
      [110, 40],
    ],
  },
  // The cherry and round trees by the track: the zoom is on the trees.
  {
    name: "trees",
    x: 700,
    y: 1360,
    friends: [
      [-110, 30],
      [90, -40],
    ],
    focus: { x: 690, y: 1400 },
  },
];

async function stage(page: Page, spot: (typeof SPOTS)[number]) {
  await page.evaluate(
    ({ x, y }) => (window as any).__plazaPosition(x, y),
    spot,
  );
  await page.evaluate((spot) => {
    const w = window as any,
      world = w.__plazaWorld;
    const people = [
      ["mika", "Mika", "tidefin", "pet-sproutling-sakura", "sproutling"],
      ["juno", "Juno", "astrabun", "pet-shellkin-captain", "shellkin"],
    ] as const;
    people.forEach(([key, name, character, skin, species], i) => {
      if (!world.bodyOf(key))
        world.join(key, `acct-${key}`, {
          name,
          title: "",
          titleColor: "",
          level: 31,
          character,
          skin: null,
        });
      const [dx, dy] = spot.friends[i];
      Object.assign(world.bodyOf(key), { x: spot.x + dx, y: spot.y + dy });
      world.updateProfile(key, { pet: { species, skin } });
    });
    const profile = world.profileOf("local");
    Object.assign(profile, {
      pet: { species: "quillpup", skin: "pet-quillpup-cometking" },
    });
    w.__sock.fire("plaza-profiles", [profile]);
  }, spot);
  // The camera eases after a teleport: wait until the view holds still.
  let was = { x: 0, y: 0 };
  await expect
    .poll(
      async () => {
        const c = await page.evaluate(
          ({ x, y }) => (window as any).__plaza.worldClient(x, y),
          spot,
        );
        const still = Math.hypot(c.x - was.x, c.y - was.y) < 0.5;
        was = c;
        return still;
      },
      { timeout: 20_000, intervals: [400] },
    )
    .toBe(true);
  // The townsfolk wander: park them in a far corner, so each pen's picture
  // shows the same people.
  await page.evaluate(() => {
    const c = (window as any).__plazaWorld.copies.get(1);
    for (const f of c.folk) Object.assign(f.body, { x: 2650, y: 150 });
  });
  await page.waitForTimeout(1500);
  return was;
}

for (const size of SIZES)
  for (const k of LEVELS)
    test(`plaza pen ${k} at ${size.name}`, async ({ browser }) => {
      test.setTimeout(240_000);
      const ctx = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        deviceScaleFactor: size.dpr,
        hasTouch: true,
      });
      const page = await ctx.newPage();
      if (k !== 1)
        await page.addInitScript((k) => ((window as any).__plazaInk = k), k);
      await openPlaza(page);
      await page.evaluate(() => (window as any).__plaza.setTod(0.42));
      for (const spot of SPOTS) {
        let at = await stage(page, spot);
        if (spot.focus)
          at = await page.evaluate(
            ({ x, y }) => (window as any).__plaza.worldClient(x, y),
            spot.focus,
          );
        const shot = `${OUT}/${spot.name}-${size.name}-${k}.png`;
        if (size.dpr === 1) await page.screenshot({ path: shot });
        else
          await page.screenshot({
            path: shot,
            clip: {
              x: Math.max(0, at.x - 150),
              y: Math.max(0, at.y - 95),
              width: 300,
              height: 140,
            },
          });
      }
      await ctx.close();
    });

test("the den at 0.6, beside the Plaza", async ({ browser }) => {
  const ctx = await browser.newContext({
    viewport: { width: 667, height: 375 },
    hasTouch: true,
  });
  const page = await ctx.newPage();
  await openLobby(page);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}/den-667.png` });
  await ctx.close();
  const zoom = await browser.newContext({
    viewport: { width: 667, height: 375 },
    deviceScaleFactor: 3,
    hasTouch: true,
  });
  const z = await zoom.newPage();
  await openLobby(z);
  await z.waitForTimeout(2500);
  await z.screenshot({
    path: `${OUT}/den-zoom.png`,
    clip: { x: 183, y: 150, width: 300, height: 140 },
  });
  await zoom.close();
});
