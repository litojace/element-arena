// Throwaway: what the phone's screen shows, small enough for the log: this
// session can't download a run's artifacts. Only for the signed-out title on
// the test emulator, which holds nothing of anybody's.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const WIDTH = 640;
const LINE = 2000;

/** The screen as base64 WebP, cut into lines the log keeps whole. */
export function phonePicture() {
  const png = "/tmp/probe-screen.png";
  const webp = "/tmp/probe-screen.webp";
  writeFileSync(
    png,
    execFileSync("adb", ["exec-out", "screencap", "-p"], {
      maxBuffer: 64 << 20,
      timeout: 30_000,
    }),
  );
  execFileSync(
    "cwebp",
    ["-quiet", "-resize", String(WIDTH), "0", "-q", "60", png, "-o", webp],
    { timeout: 30_000 },
  );
  return readFileSync(webp)
    .toString("base64")
    .match(new RegExp(`.{1,${LINE}}`, "g"));
}
