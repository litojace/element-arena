// The fishing guide's pictures, from the game itself (paint.config.ts here
// says how to run it): the real Plaza with a fighter on the dock, a line in
// the water, a bite, the close-up of a hooked fish and the fish it caught.
// Cut from the Plaza's own canvas, so no button and no word is in them; the
// guide lays its live, translated ones over them.
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { openPlaza } from "../../tests/visual/helpers";
import { GUIDE_FISH } from "../../apps/client/src/plaza/fishing-guide/guide-icons";
import { PLAZA_POND, PLAZA_SPOTS } from "../../packages/shared/src/plaza";

const OUT =
  process.env.OUT ??
  fileURLToPath(
    new URL(
      "../../apps/client/src/plaza/fishing-guide/painted/",
      import.meta.url,
    ),
  );
/** Who fishes, and what they catch. */
const ANGLER = "tidefin",
  FISH = GUIDE_FISH;
/** The saved picture: 4:3, sharp at a phone's three pixels to one. */
const SIZE = { w: 960, h: 720 },
  QUALITY = 0.86;
/** Each picture's cut of the canvas (px of its 2880 × 1800), 4:3 too. */
const CUTS = {
  // Room at the bottom right for the round button, clear of the bobber.
  cast: { x: 500, y: 165, w: 1560, h: 1170 },
  bite: { x: 500, y: 165, w: 1560, h: 1170 },
  // Right of the gauge, which the guide draws live.
  fight: { x: 240, y: 0, w: 2400, h: 1800 },
  catch: { x: 330, y: 330, w: 1000, h: 750 },
} as const;
type Name = keyof typeof CUTS;
/** The close-up held at a calm moment: the fish half way in. */
const FIGHT = {
  rarity: "rare",
  tension: 0.55,
  progress: 0.5,
  thrash: false,
  strain: 0,
  lo: 0.4,
  hi: 0.72,
  holding: true,
  result: "going",
  t: 3,
};

const phaseIs = (page: Page, phase: string) =>
  expect
    .poll(
      () => page.evaluate(() => (window as any).__plaza.fishingMode.phase),
      { timeout: 60_000 },
    )
    .toBe(phase);
/** One press of the round button, whatever it says now. */
const press = (page: Page) =>
  page.locator("#pz-fish-act").dispatchEvent("pointerdown", { button: 0 });

/** The hooked fish seen from the side: clear of the gauge the guide lays over
 * the left, swimming toward the rod (its way is a sine of the Plaza's clock:
 * fish-pose.ts). Where it turns it is a narrow blob. */
const fishSideOn = (page: Page) =>
  page.waitForFunction(() => {
    const way = (performance.now() / 1000) * 1.3;
    return Math.cos(way) > 0.9 && Math.sin(way) > 0;
  });

/** The ducks only swim: they upend at random moments, and a still picture of
 * feet in the air reads as a duck in trouble. */
const ducksStayUp = (page: Page) =>
  page.evaluate(() => {
    for (const duck of (window as any).__plaza.ducks())
      Object.defineProperty(duck, "dab", { get: () => 0, set: () => {} });
  });

/** The ducks where one is whole in the picture and the other outside it (they
 * go round together, so the first one's angle places both). */
const placeDucks = (page: Page) =>
  page.evaluate(() => {
    (window as any).__plaza.ducks()[0].a = 0.5;
  });

/** The dragonflies hover by the pond's east end, past every picture's edge:
 * small as a phone shows them, one by the duck reads as the duck's feet. */
const dragonfliesAside = (page: Page) =>
  page.evaluate(
    ({ x, y }) => {
      for (const [i, fly] of (window as any).__plaza.dragonflies().entries()) {
        fly.x = fly.tx = x;
        fly.y = fly.ty = y + i * 25;
        fly.wait = Infinity;
      }
    },
    { x: PLAZA_POND.x + PLAZA_POND.rx - 40, y: PLAZA_POND.y - 25 },
  );

/** Save a cut of the canvas as it is now, or of a picture kept in the page. */
async function save(page: Page, name: Name, kept?: string) {
  const base64 = await page.evaluate(
    ([cut, size, quality, kept]) => {
      const from = kept
        ? ((window as any)[kept] as HTMLCanvasElement)
        : document.querySelector<HTMLCanvasElement>("#pz-cv")!;
      if (from.width !== 2880 || from.height !== 1800)
        throw new Error(`the canvas is ${from.width} × ${from.height}`);
      const to = document.createElement("canvas");
      to.width = size.w;
      to.height = size.h;
      const g = to.getContext("2d")!;
      g.imageSmoothingQuality = "high";
      g.drawImage(from, cut.x, cut.y, cut.w, cut.h, 0, 0, size.w, size.h);
      return to.toDataURL("image/webp", quality).split(",")[1];
    },
    [CUTS[name], SIZE, QUALITY, kept] as const,
  );
  const bytes = Buffer.from(base64, "base64");
  writeFileSync(`${OUT}/fishing-guide-${name}.webp`, bytes);
  console.log(`${name}  ${(bytes.length / 1024).toFixed(0)} KB`);
}

/** A cast with the fish on it, once the bobber floats. */
async function cast(page: Page) {
  await press(page);
  await phaseIs(page, "wait");
  await page.evaluate((fish) => {
    (window as any).__plazaWorld.visitors.get("local").line.fish = fish;
  }, FISH);
}
async function bite(page: Page) {
  await page.evaluate(() => (window as any).__plazaBiteNow());
  await phaseIs(page, "bite");
}

/** Reel the fish in from the keyboard, and keep the picture of it held. */
const land = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done, fail) => {
        const w = window as any,
          cv = document.querySelector<HTMLCanvasElement>("#pz-cv")!,
          until = performance.now() + 60_000;
        const key = (type: "keydown" | "keyup") =>
          document.activeElement!.dispatchEvent(
            new KeyboardEvent(type, { key: " ", bubbles: true }),
          );
        let held = false,
          frames = 0;
        const look = () => {
          const { phase, fight } = w.__plaza.fishingMode;
          if (phase === "fight" && fight?.result === "going") {
            const want = fight.tension < (fight.lo + fight.hi) / 2;
            if (want !== held) key((held = want) ? "keydown" : "keyup");
          }
          // The first frames still fade out of the close-up.
          if (phase === "leap" && ++frames === 3) {
            const kept = document.createElement("canvas");
            kept.width = cv.width;
            kept.height = cv.height;
            kept.getContext("2d")!.drawImage(cv, 0, 0);
            w.__guideCatch = kept;
            return done();
          }
          if (performance.now() > until)
            return fail(new Error(`no catch after 60 s: ${phase}`));
          requestAnimationFrame(look);
        };
        look();
      }),
  );

/** Where the guide lays the day's count over the catch (parts of its cut):
 * open water, where a koi swimming by makes the number hard to read. */
const COUNT = { x: 0.68, y: 0.62, w: 0.32, h: 0.38 };
/** Is there only water there? A koi is the one thing not blue. */
const countOnWater = (page: Page) =>
  page.evaluate(
    ({ cut, at }) => {
      const kept = (window as any).__guideCatch as HTMLCanvasElement,
        { data } = kept
          .getContext("2d")!
          .getImageData(
            cut.x + cut.w * at.x,
            cut.y + cut.h * at.y,
            cut.w * at.w,
            cut.h * at.h,
          );
      let koi = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i] > data[i + 2] * 0.8) koi++;
      return koi < data.length / 4 / 1000;
    },
    { cut: CUTS.catch, at: COUNT },
  );

test("the fishing guide's pictures", async ({ browser }) => {
  mkdirSync(OUT, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.addInitScript(
    (id) => localStorage.setItem("arena-featured-fighter", id),
    ANGLER,
  );
  await openPlaza(page);
  await ducksStayUp(page);
  await dragonfliesAside(page);
  const spot = PLAZA_SPOTS.find((s) => s.id === "fish")!;
  await page.evaluate(({ x, y }) => {
    const w = window as any;
    w.__plazaBiteAfter = 600_000;
    w.__plazaBiteHold = true;
    // No name over the fighter: no word in a picture.
    w.__plazaWorld.updateProfile("local", { name: " " });
    w.__plazaPosition(x, y);
  }, spot);
  await page.locator("#pz-interact").click();
  // In close, and walked out onto the dock.
  await page.waitForTimeout(4000);

  await placeDucks(page);
  await cast(page);
  await page.waitForTimeout(1500);
  await save(page, "cast");
  await bite(page);
  await page.waitForTimeout(350);
  await save(page, "bite");

  // Nobody reels, so this fish gets away: the close-up stays until told.
  await page.evaluate(() => (window as any).__plaza.holdFishLanding(true));
  await press(page);
  await phaseIs(page, "fight");
  await page.evaluate((v) => (window as any).__plaza.holdFight(v), FIGHT);
  await page.waitForTimeout(1500);
  await fishSideOn(page);
  await save(page, "fight");
  await page.evaluate(() => {
    const { __plaza } = window as any;
    __plaza.holdFight(null);
    __plaza.holdFishLanding(false);
  });
  await phaseIs(page, "idle");

  // Reduce motion lays the fish in the paw at once: no flight to catch.
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (let tries = 1; ; tries++) {
    await cast(page);
    await bite(page);
    await press(page);
    await phaseIs(page, "fight");
    await land(page);
    if (await countOnWater(page)) break;
    if (tries === 6) throw new Error(`a koi under the count ${tries} times`);
    await phaseIs(page, "idle");
  }
  await save(page, "catch", "__guideCatch");
  await context.close();
});
