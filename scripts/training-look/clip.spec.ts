import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { TRAINING_STEPS } from "../../packages/shared/src/training";
import {
  controlOf,
  fingers,
  hostTraining,
  lesson,
  middle,
  newPlayer,
  startTraining,
  untilStop,
} from "../../tests/visual/training-play";

const OUT = process.env.LOOK_OUT ?? "test-results/training-look/clips";
const LAST = TRAINING_STEPS.length - 1;
/** A new player reads the line before they press (ms). */
const READS = 1400;

/** Records the page as it is shown; the returned function writes the clip. */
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
    execFileSync("ffmpeg", [
      ...["-y", "-loglevel", "error", "-f", "concat", "-safe", "0"],
      ...["-i", `${dir}/frames.txt`, "-r", "30"],
      ...["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2"],
      ...["-pix_fmt", "yuv420p", "-crf", "21", `${OUT}/${name}.mp4`],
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

const finished = (page: Page) =>
  expect
    .poll(async () => (await lesson(page))?.phase, { timeout: 60_000 })
    .toBe("finished");

test.beforeEach(async ({ page }) => {
  await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
});
test.use(phone);

test("the whole training, by touch", async ({ page }) => {
  await newPlayer(page);
  await hostTraining(page);
  const save = await record(page, `training-${lang}`);
  await page.waitForTimeout(1200);
  await page.locator("#lobby-play").tap();
  await startTraining(page);
  await page.waitForTimeout(READS);
  const hand = await fingers(page);
  const stick = await middle(page, "#mobile-controls .joystick");
  await hand.down(stick);
  await hand.move({ x: stick.x + 45, y: stick.y });
  await expect
    .poll(async () => (await lesson(page))?.step, { intervals: [60] })
    .toBe(1);
  await hand.up();
  for (let step = 1; step < LAST; step++) {
    await untilStop(page, step);
    await page.waitForTimeout(READS);
    await hand.down(await middle(page, controlOf(step)));
    if (step > 1) await hand.up();
    await expect
      .poll(async () => (await lesson(page))?.step, { timeout: 30_000 })
      .toBeGreaterThan(step);
    if (step === 1) await hand.up();
  }
  // Everything she has just learned, then the basic attack to the end.
  for (const step of [2, 3, 4, 1]) {
    await page.waitForTimeout(900);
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
  await save();
});

test("the skip", async ({ page }) => {
  await newPlayer(page);
  await hostTraining(page);
  const save = await record(page, `skip-${lang}`);
  await page.locator("#lobby-play").tap();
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
