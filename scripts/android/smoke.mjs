// Installs the Android app on a running emulator and checks it starts and
// runs the game (.github/workflows/android.yml, docs/android-app.md):
//
//   node scripts/android/smoke.mjs <apk> <out folder>
//
// Through the web view's DevTools (debug builds turn them on) it reads what
// the game sees, then presses Back. It fails, saying what was wrong, when:
// - the app isn't running a minute after launch, or crashed;
// - the page isn't the built game at https://localhost on "android";
// - the store plugin is in the app (it must sell nothing: native-app/app-platform.ts);
// - the page has no size a minute after it loaded, or isn't landscape;
// - beside the camera, where the page isn't drawn, the phone shows another
//   color than the game's own dark, in light or dark mode (camera-strip.mjs);
// - the match's Wi-Fi lock isn't held and released (MatchNetworkPlugin);
// - Back closed or left the app (native-app/android-back.ts);
// - adb or the app doesn't answer a call in its time (within, ADB_MS).
// A failure also says which window was in front. It saves screenshots, the
// facts it read (facts.json) and the log.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { _android } from "@playwright/test";
import { cameraStripFault, readScreen } from "./camera-strip.mjs";

const [apk, out] = process.argv.slice(2);
if (!apk || !out) {
  console.error("usage: node scripts/android/smoke.mjs <apk> <out folder>");
  process.exit(2);
}
const APP = "com.litojace.elementarena";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** The longest an adb call may take: installing the app is the slowest. */
const ADB_MS = 120_000;
const adb = (...args) =>
  execFileSync("adb", args, {
    encoding: "utf8",
    maxBuffer: 64 << 20,
    timeout: ADB_MS,
  });
/** A call into the app that must answer in `ms`. Without a limit, a page that
 *  had no size kept the job until its own 40 minutes were up (26 Dec). */
const within = (ms, what, call) => {
  let timer;
  const late = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`${what}: no answer in ${ms / 1000} s`)),
      ms,
    );
  });
  return Promise.race([call, late]).finally(() => clearTimeout(timer));
};
const fail = (message) => {
  console.error(`::error::Android smoke test: ${message}`);
  process.exitCode = 1;
};

mkdirSync(out, { recursive: true });
const pidOf = () => {
  try {
    return adb("shell", "pidof", APP).trim();
  } catch {
    return "";
  }
};
const foreground = () =>
  adb("shell", "dumpsys", "activity", "activities")
    .split("\n")
    .some((l) => /ResumedActivity/.test(l) && l.includes(APP));
const screenshot = (name) =>
  writeFileSync(
    `${out}/${name}.png`,
    execFileSync("adb", ["exec-out", "screencap", "-p"], {
      maxBuffer: 64 << 20,
      timeout: ADB_MS,
    }),
  );
/** The window in front and the app it belongs to, as Android names them: a
 *  system dialog over the game shows here. */
const windowInFront = () =>
  adb("shell", "dumpsys", "window")
    .split("\n")
    .filter((l) => /mCurrentFocus|mFocusedApp/.test(l))
    .map((l) => l.trim())
    .join("; ") || "not listed";
/** Waits until the page has a size, and says whether it got one: twice the
 *  emulator's page was still 0 x 0 well after it loaded (25 and 26 Dec). */
async function hasSize(page) {
  const until = Date.now() + 60_000;
  while (Date.now() < until) {
    const sized = await within(
      10_000,
      "the page's size",
      page.evaluate(() => innerWidth > 0 && innerHeight > 0),
    );
    if (sized) return true;
    await sleep(1000);
  }
  return false;
}

/** Beside the camera, in the phone's light mode and its dark mode. */
async function checkCameraStrip(page) {
  for (const night of ["no", "yes"]) {
    adb("shell", "cmd", "uimode", "night", night);
    await sleep(3000);
    const shown = await within(
      10_000,
      "the page's width",
      page.evaluate(() => ({
        width: innerWidth * devicePixelRatio,
        cameraOnLeft: screen.orientation.type === "landscape-primary",
      })),
    );
    const raw = execFileSync("adb", ["exec-out", "screencap"], {
      maxBuffer: 64 << 20,
      timeout: ADB_MS,
    });
    screenshot(`night-${night}`);
    const fault = cameraStripFault(readScreen(raw), shown);
    if (fault) fail(`with dark mode "${night}", ${fault}`);
  }
  adb("shell", "cmd", "uimode", "night", "no");
}

async function main() {
  adb("install", "-r", apk);
  adb("logcat", "-c");
  // Android's "Viewing full screen" notice would cover and dim the game.
  const noticeSeen = ["immersive_mode_confirmations", "confirmed"];
  adb("shell", "settings", "put", "secure", ...noticeSeen);
  adb("shell", "am", "start", "-W", "-n", `${APP}/.MainActivity`);

  let pid = "";
  for (let i = 0; i < 60 && !pid; i++, await sleep(1000)) pid = pidOf();
  if (!pid) return fail("the app is not running a minute after launch");

  // The web view, through Playwright's Android support (a plain CDP
  // connection asks the web view for browser features it lacks). Its
  // on-device driver is only for taps, which adb does here.
  const [device] = await _android.devices({ omitDriverInstall: true });
  if (!device) return fail("adb sees no emulator");
  const webView = await device.webView({ pkg: APP }, { timeout: 60_000 });
  const page = await webView.page();
  await page.waitForLoadState("load");
  // The game's first screen: let its scripts and fonts settle.
  await sleep(15_000);
  if (!(await hasSize(page)))
    return fail("the page is still 0 wide or high a minute after it loaded");

  // Whether the app may call the game server (its CORS answer for
  // https://localhost). Only reported: the production server answers it
  // once the change that allows the Android app is deployed.
  const server = process.env.VITE_SERVER_URL ?? "";
  const readFacts = async (server) => {
    const cap = window.Capacitor;
    const style = getComputedStyle(document.documentElement);
    let serverAnswer = "not asked";
    if (server)
      try {
        const res = await fetch(`${server}/api/health`);
        serverAnswer = `${res.status}`;
      } catch (error) {
        serverAnswer = `refused: ${error instanceof Error ? error.message : error}`;
      }
    return {
      href: location.href,
      platform: cap?.getPlatform?.(),
      native: cap?.isNativePlatform?.(),
      storePlugin: cap?.isPluginAvailable?.("NativePurchases"),
      appPlugin: cap?.isPluginAvailable?.("App"),
      nativeAppClass: document.documentElement.classList.contains("native-app"),
      width: innerWidth,
      height: innerHeight,
      orientation: screen.orientation?.type,
      safe: ["top", "right", "bottom", "left"].map((side) =>
        style.getPropertyValue(`--safe-${side}`).trim(),
      ),
      bodyText: document.body.innerText.slice(0, 300),
      serverAnswer,
    };
  };
  const facts = await within(
    60_000,
    "what the game sees",
    page.evaluate(readFacts, server),
  );
  writeFileSync(`${out}/facts.json`, JSON.stringify(facts, null, 2));
  console.log("What the game sees:", facts);
  // Also on the run's checks page (annotations), where it can be read
  // without downloading the artifact.
  const { bodyText, ...shown } = facts;
  console.log(
    `::notice title=What the game sees on the emulator::${JSON.stringify({ ...shown, words: bodyText.replace(/\s+/g, " ").slice(0, 120) })}`,
  );
  await page.screenshot({ path: `${out}/page.png` }).catch(() => {});
  screenshot("launch");

  if (facts.platform !== "android" || !facts.native)
    fail(`the page runs as "${facts.platform}", not the Android app`);
  if (!facts.href.startsWith("https://localhost/"))
    fail(`the page is ${facts.href}, not the app's https://localhost`);
  if (facts.storePlugin) fail("the store plugin is in the Android app");
  if (!facts.appPlugin) fail("the App plugin (Back, resume) is missing");
  if (!facts.nativeAppClass) fail("the app shell never set up (native-app)");
  if (!(facts.width > facts.height))
    fail(`the page is ${facts.width} x ${facts.height}, not landscape`);
  if (!facts.bodyText.trim()) fail("the page shows no words");

  await checkCameraStrip(page);

  // The match's low-latency Wi-Fi lock (MatchNetworkPlugin): Android lists
  // it while held, and not after release.
  const wifiLocks = () => adb("shell", "dumpsys", "wifi");
  const lockCall = (method) =>
    within(
      15_000,
      `the Wi-Fi lock's ${method}`,
      page.evaluate(
        (m) => window.Capacitor.nativePromise("MatchNetwork", m, {}),
        method,
      ),
    );
  await lockCall("hold");
  await sleep(500);
  const held = wifiLocks().includes("arena-match");
  await lockCall("release");
  await sleep(500);
  const released = !wifiLocks().includes("arena-match");
  console.log(
    `::notice title=Wi-Fi lock on the emulator::held=${held} released=${released}`,
  );
  if (!held) fail("the match's Wi-Fi lock wasn't listed while held");
  if (!released) fail("the match's Wi-Fi lock stayed after release");

  // Back twice: the game's Escape, never leaving the app.
  for (let i = 0; i < 2; i++) {
    adb("shell", "input", "keyevent", "KEYCODE_BACK");
    await sleep(1500);
  }
  screenshot("after-back");
  if (pidOf() !== pid) fail("Back closed the app");
  else if (!foreground()) fail("Back left the app");
}

/** The phone's log, and on a failure what was on its screen. */
function saveEvidence() {
  const log = adb("logcat", "-d");
  writeFileSync(`${out}/logcat.txt`, log);
  if (/FATAL EXCEPTION/.test(log)) fail("the app crashed (logcat.txt)");
  if (!process.exitCode) return;
  console.error(
    `::error::Android smoke test: the window in front: ${windowInFront()}`,
  );
  screenshot("failed");
}

const reason = (error) =>
  error instanceof Error ? (error.stack ?? error.message) : String(error);
await main().catch((error) => fail(reason(error)));
try {
  saveEvidence();
} catch (error) {
  fail(`the evidence couldn't be saved: ${reason(error)}`);
}
// The connection to the web view would keep Node alive after a call that
// never answers.
process.exit();
