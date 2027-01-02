import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  TRAINING_STEPS,
  trainingAction,
  wayMove,
} from "../../packages/shared/src/training";
import {
  controlOf,
  fingers,
  finished,
  lesson,
  middle,
  newAccount,
  newPlayer,
  orbStep,
  pressStep,
  readFacts,
  startTraining,
  untilOrb,
  untilStop,
  walkToTheOrb,
  walkToTheSpot,
  wayShown,
} from "../../tests/visual/training-play";
import { toTheGuestDoor } from "../../tests/visual/new-guest";
import { recordSound } from "./clip-sound";

const OUT = process.env.LOOK_OUT ?? "test-results/training-look/clips";
const LAST = TRAINING_STEPS.length - 1;
const DASH = TRAINING_STEPS.findIndex((s) => s.id === "dash");
const STICK = "#mobile-controls .joystick";
type Hand = Awaited<ReturnType<typeof fingers>>;
/** A new player reads the line before they press (ms). */
const READS = 1400;
/** And a page of the orbs' facts, beside what the press itself takes (ms). */
const READS_FACT = 1600;

let saveSound: Awaited<ReturnType<typeof recordSound>>;
/** Records the page as it is shown; the returned function writes the clip,
 *  with the sound. */
async function record(page: Page, name: string) {
  const dir = `${OUT}/${name}`;
  mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const shown: { t: number; file: string }[] = [];
  cdp.on("Page.screencastFrame", async (frame) => {
    const file = `${String(shown.length).padStart(5, "0")}.jpg`;
    shown.push({ t: frame.metadata.timestamp ?? Date.now() / 1000, file });
    writeFileSync(`${dir}/${file}`, Buffer.from(frame.data, "base64"));
    await cdp
      .send("Page.screencastFrameAck", { sessionId: frame.sessionId })
      .catch(() => {});
  });
  const { width, height } = page.viewportSize()!;
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 90,
    maxWidth: width * 2,
    maxHeight: height * 2,
  });
  return async () => {
    await cdp.send("Page.stopScreencast");
    const end = Date.now() / 1000;
    const list = shown.map(({ t, file }, i) => {
      const lasts = Math.max(0.001, (shown[i + 1]?.t ?? end) - t);
      return `file '${file}'\nduration ${lasts.toFixed(4)}`;
    });
    writeFileSync(`${dir}/frames.txt`, list.join("\n") + "\n");
    const sound = `${dir}/sound.webm`,
      began = await saveSound(sound),
      late = began === undefined ? 0 : began - shown[0].t;
    execFileSync("ffmpeg", [
      ...["-y", "-loglevel", "error", "-f", "concat", "-safe", "0"],
      ...["-i", `${dir}/frames.txt`],
      ...(began === undefined
        ? []
        : ["-itsoffset", late.toFixed(3), "-i", sound, "-c:a", "aac"]),
      ...["-r", "30", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2"],
      ...["-pix_fmt", "yuv420p", "-crf", "21", "-movflags", "+faststart"],
      `${OUT}/${name}.mp4`,
    ]);
  };
}
const phone = {
  viewport: { width: 667, height: 375 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
};
const lang = process.env.LOOK_LANG ?? "vi";

test.beforeEach(async ({ page }) => {
  await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  saveSound = await recordSound(page);
});
test.use(phone);

/** A slide of the joystick to the way out, as a thumb does it, then the dash. */
async function slideAndDash(page: Page, hand: Hand) {
  const stick = await middle(page, STICK),
    { dx, dy } = wayMove((await wayShown(page)).dir);
  await hand.down(stick, 2);
  for (let i = 1; i <= 12; i++)
    await hand.move({ x: stick.x + dx * 4 * i, y: stick.y + dy * 4 * i }, 2);
  await page.waitForTimeout(READS);
  await hand.down(await middle(page, controlOf(DASH)));
  await hand.up();
  await page.waitForTimeout(500);
  await hand.up(2);
}

test("a new player's whole way in, by touch", async ({ page }) => {
  test.setTimeout(600_000);
  await page.addInitScript(() => {
    localStorage.setItem("ea-graphics", "high");
    localStorage.setItem("ea-hub-scene", "lobby");
  });
  await newAccount(page, { tour: true });
  const look = () => page.waitForTimeout(1200);
  let save: Awaited<ReturnType<typeof record>> | undefined,
    began = 0;
  const { enter } = await toTheGuestDoor(page, async () => {
    if (!save) began = Date.now();
    save ??= await record(page, `training-${lang}`);
    await look();
  });
  await enter(async () => !!(await lesson(page)));
  await startTraining(page);
  await page.waitForTimeout(READS);
  const hand = await fingers(page);
  await walkToTheSpot(page, hand);
  for (let step = 1; step < LAST; step++) {
    if (orbStep(step)) await untilOrb(page, step);
    else await untilStop(page, step);
    const { id } = TRAINING_STEPS[step];
    console.log(`${id} at ${((Date.now() - began) / 1000).toFixed(1)} s`);
    // (Long enough to see the paw slide the joystick.)
    await page.waitForTimeout(step === DASH ? READS * 2 : READS);
    if (step === DASH) await slideAndDash(page, hand);
    else if (orbStep(step)) {
      await walkToTheOrb(page, hand);
      if (trainingAction(step))
        await readFacts(page, () => page.waitForTimeout(READS_FACT));
    } else await pressStep(page, hand, step);
  }
  // Everything she has just learned, then the basic attack to the end.
  for (const step of [2, 3, 4, 1]) {
    // (Slow enough to see the match's own first orb come.)
    await page.waitForTimeout(step === 1 ? 900 : 2200);
    if ((await lesson(page))?.phase !== "playing") break;
    await hand.down(await middle(page, controlOf(step)));
    if (step === 1) await finished(page);
    await hand.up();
  }
  await finished(page);
  await page.waitForTimeout(4500);
  await page.locator(".rx-foot .is-primary").tap();
  await expect(page.locator(".roster-room")).not.toHaveCount(0);
  await page.waitForTimeout(2500);
  await page.locator('[data-roster-card="tidefin"]').tap();
  await page.waitForTimeout(2000);
  await page.locator("[data-roster-select]").tap();
  const gotIt = page.locator(".ui-modal [data-ui-cancel]");
  await expect(gotIt).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(READS);
  await gotIt.tap();
  await expect(page.locator(".hub-tour")).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(3000);
  await save!();
});

test("the skip", async ({ page }) => {
  await newPlayer(page);
  const save = await record(page, `skip-${lang}`);
  await startTraining(page);
  await page.waitForTimeout(READS);
  const skip = page.locator("[data-training-skip]"),
    ask = page.locator("[data-ui-confirm]");
  await skip.tap();
  await page.waitForTimeout(2200);
  // Back to the training first, then out of it.
  await ask.locator("[data-ui-cancel]").tap();
  await page.waitForTimeout(1500);
  await skip.tap();
  await page.waitForTimeout(1500);
  await ask.locator("[data-ui-confirm-ok]").tap();
  await expect(page.locator(".roster-room")).not.toHaveCount(0);
  await page.waitForTimeout(2500);
  await save();
});
