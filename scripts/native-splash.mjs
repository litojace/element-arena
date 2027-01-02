// Draws the apps' launch pictures: the dawn sky's own colors, the same as the
// page's first frame (`--dawn` in apps/client/index.html), so the app goes
// from one to the other without a jump:
//
//   node scripts/native-splash.mjs
//
// Colors only go from top to bottom, and both systems stretch the picture to
// the screen (iPhone: LaunchScreen.storyboard, scaleToFill; Android 11 and
// older: a window background fills), so one narrow picture is right on every
// shape of screen. Android 12 and later show no picture, only the app's icon
// on one color (values/styles.xml).
//
// Run it after changing `--dawn` (tests/visual/dawn-sky.spec.ts tells).
// PW_CHROMIUM: another Chromium than Playwright's.
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";

const PICTURES = [
  ["apps/client/ios/App/App/Assets.xcassets/Splash.imageset/dawn.png", 2732],
  ["apps/client/android/app/src/main/res/drawable-nodpi/splash.png", 1440],
];
const WIDTH = 16;

const dawn = readFileSync("apps/client/index.html", "utf8").match(
  /--dawn: (linear-gradient\([\s\S]*?\));/,
)?.[1];
if (!dawn) throw new Error("native-splash: no --dawn in index.html");

const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
for (const [path, height] of PICTURES) {
  const page = await browser.newPage({ viewport: { width: WIDTH, height } });
  await page.setContent(
    `<body style="margin:0;height:100vh;--horizon:50%;background:${dawn.replace(/\s+/g, " ")}">`,
  );
  writeFileSync(path, await page.screenshot());
  console.log(`${path} (${WIDTH} x ${height})`);
}
await browser.close();
