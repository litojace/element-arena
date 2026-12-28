// The landing as strips of frames: landing.config.ts says how to run it.
// Time moves only in frame steps, so a strip shows what a phone would.
import { test, type Browser } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { openPlaza } from "../../tests/visual/helpers";
import { PLAZA_FISH_BY_ID, PLAZA_SPOTS } from "../../packages/shared/src/plaza";

const list = (v: string | undefined, or: string) => (v ?? or).split(",");
const OUT = process.env.OUT ?? "test-results/fishing-landing",
  WHO = list(process.env.WHO, "voltkit,mystowl"),
  FISH = list(process.env.FISH, "static-urchin,geode-lobster"),
  GFX = process.env.GFX,
  [W, H] = (process.env.SIZE ?? "844x390").split("x").map(Number),
  EVERY = Number(process.env.EVERY ?? 0.1);
/** What is filmed of the leap (s), and the frame round the angler: how far it
 * reaches past their feet (Plaza px). */
const UNTIL = 1.4,
  FRAME = { left: 48, right: 62, up: 84, down: 22 };

const ffmpeg = (...args: string[]) =>
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);

for (const who of WHO)
  test(who, async ({ browser }) => {
    const rows: string[] = [];
    for (const fish of FISH) {
      if (!PLAZA_FISH_BY_ID[fish]) throw new Error(`no such fish: ${fish}`);
      const dir = `${OUT}/${who}-${fish}`;
      mkdirSync(dir, { recursive: true });
      const frames = await landing(browser, who, fish, dir);
      ffmpeg(
        ...["-i", `${dir}/%02d.png`, "-frames:v", "1"],
        ...["-vf", `tile=${frames}x1`, `${dir}.png`],
      );
      rows.push(`${dir}.png`);
    }
    if (rows.length > 1)
      ffmpeg(
        ...rows.flatMap((r) => ["-i", r]),
        ...["-filter_complex", `vstack=inputs=${rows.length}`],
        `${OUT}/${who}.png`,
      );
  });

/** A champion ("voltkit"), or one in a skin ("voltkit-stormcrown"). */
const lookOf = (who: string) => ({
  character: who.split("-")[0],
  skin: who.includes("-") ? { skin: who, stage: 1 } : null,
});

/** One catch, played to its card: its frames in `dir`, and how many. */
async function landing(
  browser: Browser,
  who: string,
  fish: string,
  dir: string,
) {
  const context = await browser.newContext({
      viewport: { width: W, height: H },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      reducedMotion: GFX === "calm" ? "reduce" : "no-preference",
    }),
    page = await context.newPage();
  if (GFX === "low")
    await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  await page.clock.install();
  await openPlaza(page);
  const spot = PLAZA_SPOTS.find((s) => s.id === "fish")!;
  await page.evaluate(
    ({ x, y, look }) => {
      const w = window as any;
      w.__plazaBiteAfter = 600_000;
      w.__plazaBiteHold = true;
      w.__plazaWorld.updateProfile("local", look);
      Object.assign(w.__plaza.P, look);
      w.__plazaPosition(x, y);
    },
    { x: spot.x, y: spot.y, look: lookOf(who) },
  );
  await page.locator("#pz-interact").click();
  await page.waitForTimeout(1500);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
  const phase = () =>
    page.evaluate(() => (window as any).__plaza.fishingMode.phase as string);
  const until = async (want: string, step = 50) => {
    for (let i = 0; i < 900; i++) {
      if ((await phase()) === want) return;
      await page.clock.runFor(step);
    }
    throw new Error(
      `${who}, ${fish}: waited for "${want}" at "${await phase()}"`,
    );
  };
  const at = (await page.locator("#pz-fish-act").boundingBox())!;
  await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
  const tap = async () => {
    await page.mouse.down();
    await page.mouse.up();
  };
  await tap();
  await until("wait");
  await page.evaluate((fish: string) => {
    const w = window as any;
    w.__plazaWorld.visitors.get("local").line.fish = fish;
    w.__plazaBiteNow();
  }, fish);
  await until("bite");
  await tap();
  await until("fight");
  let held = false;
  for (let i = 0; i < 900 && (await phase()) === "fight"; i++) {
    const f = await page.evaluate(
      () => (window as any).__plaza.fishingMode.fight,
    );
    const pull = !!f && f.tension < (f.lo + f.hi) / 2;
    if (pull !== held) await (pull ? page.mouse.down() : page.mouse.up());
    held = pull;
    await page.clock.runFor(33);
  }
  if (held) await page.mouse.up();
  if ((await phase()) !== "leap")
    throw new Error(`${who}, ${fish}: it got away; run it again`);
  const { me, view } = await page.evaluate(() => {
      const { P, fishingMode } = (window as any).__plaza;
      return { me: { x: P.x, y: P.y }, view: fishingMode.view };
    }),
    px = W / (view.x1 - view.x0),
    clip = {
      x: (me.x - FRAME.left - view.x0) * px,
      y: (me.y - FRAME.up - view.y0) * px,
      width: (FRAME.left + FRAME.right) * px,
      height: (FRAME.up + FRAME.down) * px,
    };
  let n = 0;
  for (; n * EVERY <= UNTIL + 1e-6; n++) {
    await page.screenshot({
      path: `${dir}/${String(n).padStart(2, "0")}.png`,
      clip,
      scale: "device",
    });
    await page.clock.runFor(EVERY * 1000);
  }
  await context.close();
  return n;
}
