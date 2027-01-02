// Throwaway: the strip beside the camera on a real screen, before and after
// the change: in light and dark mode, with the camera on either side, and
// what each start shows from the splash to the page.
//   node scripts/android/strip-probe.mjs <before.apk> <after.apk>
import { execFileSync, spawn } from "node:child_process";
import { openSync, readFileSync } from "node:fs";
import { _android } from "@playwright/test";
import { cameraStripFault, readScreen } from "./camera-strip.mjs";
import { phonePicture } from "./phone-picture.mjs";

const [before, after] = process.argv.slice(2);
const APP = "com.litojace.elementarena";
const LOG = "/tmp/strip-emulator.log";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now();
/** How many screens were read: none means the phone never showed the app. */
let looked = 0;
const say = (...a) =>
  console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}]`, ...a);
const adb = (...args) =>
  execFileSync("adb", args, {
    encoding: "utf8",
    timeout: 400_000,
    maxBuffer: 64 << 20,
  });
const tryAdb = (...args) => {
  try {
    return adb(...args).trim();
  } catch (error) {
    return `failed: ${String(error.message).split("\n")[0]}`;
  }
};
const within = (ms, call) =>
  Promise.race([
    call,
    sleep(ms).then(() => {
      throw new Error(`no answer in ${ms} ms`);
    }),
  ]);
const capture = () =>
  readScreen(
    execFileSync("adb", ["exec-out", "screencap"], {
      maxBuffer: 64 << 20,
      timeout: 30_000,
    }),
  );
const picture = (name) => {
  try {
    for (const line of phonePicture()) say(`PICTURE ${name} ${line}`);
  } catch (error) {
    say(`PICTURE ${name}: none (${String(error.message).split("\n")[0]})`);
  }
};

async function startEmulator() {
  const log = openSync(LOG, "w");
  spawn(
    `${process.env.ANDROID_HOME}/emulator/emulator`,
    "-port 5554 -avd test -no-window -gpu swangle -no-snapshot -noaudio -no-boot-anim".split(
      " ",
    ),
    { detached: true, stdio: ["ignore", log, log] },
  ).unref();
  for (let i = 0; i < 120; i++) {
    await sleep(5000);
    // (Said before every service is there on a slow start.)
    if (
      tryAdb("shell", "getprop", "sys.boot_completed") === "1" &&
      /^\d+$/.test(
        tryAdb("shell", "settings", "get", "global", "device_provisioned"),
      )
    )
      return;
  }
  say(readFileSync(LOG, "utf8").split("\n").slice(-20).join("\n"));
  throw new Error("no boot in 10 minutes");
}

/** The app's start, screen after screen, until `ms` are over. */
async function watchStart(name, ms) {
  tryAdb("shell", "am", "force-stop", APP);
  await sleep(1500);
  spawn("adb", ["shell", "am", "start", "-n", `${APP}/.MainActivity`], {
    stdio: "ignore",
  });
  const from = Date.now();
  let last = "";
  while (Date.now() - from < ms) {
    const at = Date.now() - from;
    const s = capture();
    const y = Math.floor(s.height * 0.5);
    const colors = [30, Math.floor(s.width / 4), s.width - 31]
      .map((x) => s.at(x, y).join(","))
      .join(" | ");
    const now = `${s.width}x${s.height} left ${colors} right`;
    if (now !== last) say(`START ${name} ${at} ms: ${now}`);
    last = now;
  }
}

async function look(name, page) {
  const shown = await within(
    15_000,
    page.evaluate(() => ({
      width: innerWidth * devicePixelRatio,
      cameraOnLeft: screen.orientation.type === "landscape-primary",
      orientation: screen.orientation.type,
      safe: ["left", "right"].map((side) =>
        getComputedStyle(document.documentElement)
          .getPropertyValue(`--safe-${side}`)
          .trim(),
      ),
      chrome: /Chrome\/(\d+)/.exec(navigator.userAgent)?.[1],
    })),
  );
  const s = capture();
  const y = Math.floor(s.height / 2);
  say(
    `LOOK ${name}: ${JSON.stringify(shown)} screen ${s.width}x${s.height}, left ${s.at(30, y)}, right ${s.at(s.width - 31, y)}; fault: ${cameraStripFault(s, shown) || "none"}`,
  );
  picture(name);
  looked++;
}

/** Installs the app, one way after another: on Android 17 `adb install` can
 *  hang while the phone answers everything else. */
function install(apk) {
  const ways = [
    ["adb install", () => run(["install", "-r", "--no-streaming", apk])],
    [
      "pm install",
      () => {
        run(["push", apk, "/data/local/tmp/app.apk"]);
        run(["shell", "pm", "install", "-r", "/data/local/tmp/app.apk"]);
      },
    ],
  ];
  const run = (args) =>
    execFileSync("adb", args, { encoding: "utf8", timeout: 150_000 });
  for (const [name, way] of ways) {
    const from = Date.now();
    try {
      way();
      say(`INSTALL ${name}: done in ${Date.now() - from} ms`);
      return;
    } catch (error) {
      say(`INSTALL ${name}: ${String(error.message).split("\n")[0]}`);
      const log = tryAdb("logcat", "-d", "-v", "time")
        .split("\n")
        .filter((l) =>
          /PackageInstaller|PackageManager|Verif|installd|lowmemory/i.test(l),
        );
      for (const line of log.slice(-25)) say(`LOG ${line.slice(0, 260)}`);
    }
  }
  throw new Error("the app did not install");
}

async function tryApp(label, apk) {
  tryAdb("uninstall", APP);
  install(apk);
  for (const night of ["no", "yes"]) {
    adb("shell", "cmd", "uimode", "night", night);
    await sleep(3000);
    const name = `${label}-night-${night}`;
    await watchStart(name, 15_000);
    await sleep(8000);
    const [device] = await _android.devices({ omitDriverInstall: true });
    const view = await device.webView({ pkg: APP }, { timeout: 60_000 });
    const page = await within(30_000, view.page());
    for (const [side, g] of [
      ["one", "9.81:0:0"],
      ["other", "-9.81:0:0"],
    ]) {
      say(
        `TURN ${tryAdb("emu", "sensor", "set", "acceleration", g).replace(/\s+/g, " ")}`,
      );
      await sleep(5000);
      await look(`${name}-${side}`, page).catch((error) =>
        say(`LOOK ${name}-${side}: failed (${error.message.split("\n")[0]})`),
      );
    }
    await within(10_000, device.close()).catch(() => {});
  }
}

await startEmulator();
adb(
  "shell",
  "settings",
  "put",
  "secure",
  "immersive_mode_confirmations",
  "confirmed",
);
// (No check of an app's origin by the phone: nobody is there to answer it.)
tryAdb(
  "shell",
  "settings",
  "put",
  "global",
  "verifier_verify_adb_installs",
  "0",
);
tryAdb("shell", "settings", "put", "global", "package_verifier_enable", "0");
say(`PHONE Android ${tryAdb("shell", "getprop", "ro.build.version.release")}`);
say(
  `PHONE ${tryAdb("shell", "dumpsys", "webviewupdate")
    .split("\n")
    .filter((l) => /Current WebView package/.test(l))
    .join(" ")}`,
);
say(`PHONE ${tryAdb("shell", "df", "-h", "/data").split("\n").at(-1)}`);
// Android's first minutes of work over: three quick answers in a row from the
// service that installs apps.
for (let quick = 0, i = 0; quick < 3 && i < 60; i++) {
  const from = Date.now();
  const answer = tryAdb("shell", "pm", "path", "android");
  const ms = Date.now() - from;
  quick = answer.startsWith("package:") && ms < 2000 ? quick + 1 : 0;
  say(`READY? ${ms} ms, ${tryAdb("shell", "cat", "/proc/loadavg")}`);
  await sleep(15_000);
}
for (const [label, apk] of [
  ["before", before],
  ["after", after],
])
  await tryApp(label, apk).catch((error) =>
    say(`FAILED ${label}: ${error.stack ?? error}`),
  );
say("DONE");
process.exit(looked ? 0 : 3);
