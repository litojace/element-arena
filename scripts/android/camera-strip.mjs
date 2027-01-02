// The strip of the screen beside the camera, where the page isn't drawn when
// the phone's web view is older than 140: is it the game's own dark
// (@color/game_backdrop)? For smoke.mjs.
import { readFileSync } from "node:fs";

const COLORS = "apps/client/android/app/src/main/res/values/colors.xml";
/** The game's dark as the app names it: [red, green, blue]. */
export function gameBackdrop() {
  const hex = /name="game_backdrop">#([0-9a-f]{6})</i.exec(
    readFileSync(COLORS, "utf8"),
  )?.[1];
  if (!hex) throw new Error(`camera-strip: no game_backdrop in ${COLORS}`);
  return [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16));
}

/** `adb exec-out screencap` without -p: width and height (32-bit little
 *  endian), a few more such numbers, then every pixel as RGBA. */
export function readScreen(raw) {
  const width = raw.readUInt32LE(0);
  const height = raw.readUInt32LE(4);
  const start = raw.length - width * height * 4;
  if (start < 12 || start > 64)
    throw new Error(
      `camera-strip: ${raw.length} bytes is no ${width} x ${height} screen`,
    );
  const at = (x, y) => {
    const i = start + (y * width + x) * 4;
    return [...raw.subarray(i, i + 3)];
  };
  return { width, height, at };
}

/** How far a color may be off on each channel: none is dithered here. */
const NEAR = 3;

/** What is wrong with the strip, or "" when it is the game's dark or there is
 *  none. `page`: its width in the screen's own pixels, and the camera's side. */
export function cameraStripFault(screen, page) {
  const strip = Math.round(screen.width - page.width);
  // (A page's width is whole CSS pixels: a few of the screen's are lost.)
  if (strip <= 4) return "";
  const x = page.cameraOnLeft
    ? Math.floor(strip / 2)
    : screen.width - Math.ceil(strip / 2);
  const wanted = gameBackdrop();
  for (let tenth = 1; tenth < 10; tenth++) {
    const y = Math.floor((screen.height * tenth) / 10);
    const shown = screen.at(x, y);
    if (shown.some((value, i) => Math.abs(value - wanted[i]) > NEAR))
      return `the ${strip} px beside the camera are rgb(${shown.join(", ")}) at ${x}, ${y}, not the game's rgb(${wanted.join(", ")})`;
  }
  return "";
}
