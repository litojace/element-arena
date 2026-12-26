// Pictures of the fishing close-up from the game itself: the real Plaza, a
// really hooked fish, its fight then held at chosen moments (docs/fishing-scene.md
// says how to run it).
import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openPlaza, settle } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { PLAZA_SPOTS } from "../../packages/shared/src/plaza";

const OUT = process.env.OUT ?? "test-results/fishing-scene";
const SCALE = Number(process.env.SCALE ?? 2);
const pick = (v?: string) => v?.split(",").filter(Boolean);
const SIZES = (
  [
    ["667x375", 667, 375],
    ["844x390", 844, 390],
    ["852x393", 852, 393],
    ["1180x820", 1180, 820],
    ["1440x900", 1440, 900],
    ["390x844", 390, 844],
    ["2560x1080", 2560, 1080],
  ] as const
).filter(([n]) => (pick(process.env.SIZES) ?? [n]).includes(n));
/** Time of day by name. */
const TODS = { day: 0.42, dusk: 0.75, night: 0.02 } as const;
/** The fight held at a moment. */
const base = {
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
const MOMENTS: Record<string, object> = {
  far: { ...base, rarity: "common", progress: 0.12 },
  mid: { ...base, rarity: "rare" },
  breach: {
    ...base,
    rarity: "legendary",
    progress: 0.55,
    thrash: true,
    tension: 0.8,
  },
  breachblue: {
    ...base,
    rarity: "rare",
    progress: 0.45,
    thrash: true,
    tension: 0.7,
  },
  breachgreen: {
    ...base,
    rarity: "uncommon",
    progress: 0.7,
    thrash: true,
    tension: 0.6,
  },
  slack: {
    ...base,
    rarity: "uncommon",
    progress: 0.85,
    tension: 0.15,
    holding: false,
  },
  strain: {
    ...base,
    rarity: "legendary",
    progress: 0.3,
    tension: 0.96,
    strain: 0.3,
  },
};
const times = pick(process.env.TODS) ?? ["day", "night"];
const moments = pick(process.env.MOMENTS) ?? ["mid", "breach"];

for (const [name, width, height] of SIZES)
  test(name, async ({ browser }) => {
    mkdirSync(OUT, { recursive: true });
    const context = await browser.newContext({
      viewport: { width, height },
      // A portrait window is a desktop recording: a phone held so is asked
      // to turn.
      isMobile: width < 1300 && width > height,
      hasTouch: width < 1300 && width > height,
      deviceScaleFactor: SCALE,
    });
    const page = await context.newPage();
    page.on("console", (m) => {
      if (m.type() === "error") console.log(m.text());
    });
    // GFX=low: Low graphics; GFX=calm: Reduce motion.
    if (process.env.GFX === "low")
      await page.addInitScript(() =>
        localStorage.setItem("ea-graphics", "low"),
      );
    if (process.env.GFX === "calm")
      await page.emulateMedia({ reducedMotion: "reduce" });
    await openPlaza(page);
    if (name === "852x393") await setInsets(page, ISLAND);
    const spot = PLAZA_SPOTS.find((s) => s.id === "fish")!;
    const phaseIs = (phase: string) =>
      expect
        .poll(() =>
          page.evaluate(() => (window as any).__plaza.fishingMode.phase),
        )
        .toBe(phase);
    await page.evaluate(({ x, y }) => {
      const w = window as any;
      w.__plazaBiteAfter = 600_000;
      w.__plazaBiteHold = true;
      w.__plaza.holdFishLanding(true);
      w.__plazaPosition(x, y);
    }, spot);
    await page.locator("#pz-interact").click();
    const act = page.locator("#pz-fish-act");
    await act.click();
    await phaseIs("wait");
    await page.waitForTimeout(1200);
    if (moments.includes("pond"))
      for (const tod of times) {
        await page.evaluate(
          (t) => (window as any).__plaza.setTod(t),
          TODS[tod as keyof typeof TODS],
        );
        await page.waitForTimeout(600);
        await page.screenshot({ path: `${OUT}/${name}-${tod}-pond.png` });
      }
    await page.evaluate(() => (window as any).__plazaBiteNow());
    await phaseIs("bite");
    await act.dispatchEvent("pointerdown");
    await phaseIs("fight");
    await settle(page);
    await page.waitForTimeout(700);
    for (const tod of times)
      for (const m of moments.filter((m) => MOMENTS[m])) {
        await page.evaluate(
          ([t, v]) => {
            (window as any).__plaza.setTod(t);
            (window as any).__plaza.holdFight(v);
          },
          [TODS[tod as keyof typeof TODS], MOMENTS[m]] as const,
        );
        await page.waitForTimeout(500);
        await page.screenshot({ path: `${OUT}/${name}-${tod}-${m}.png` });
      }
    await context.close();
  });
