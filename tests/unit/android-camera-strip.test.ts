/**
 * Beside the camera an Android phone with an older web view doesn't draw the
 * page, so the app's window shows there: it must be the game's own dark, not
 * the system's white (light mode) or grey (dark mode).
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import config from "../../apps/client/capacitor.config";
import { TINT } from "../../apps/client/src/app/page-tint";
import {
  cameraStripFault,
  gameBackdrop,
  readScreen,
} from "../../scripts/android/camera-strip.mjs";

const values = "apps/client/android/app/src/main/res/values/";
const WIDTH = 240;
const HEIGHT = 108;
const STRIP = 13;
type Color = [number, number, number];
const DARK: Color = [11, 16, 32];
const PAGE: Color = [243, 212, 207];

/** A raw screencap: the page, and the strip on one side in `strip`'s color. */
function screencap(strip: Color, onLeft: boolean) {
  const header = Buffer.alloc(16);
  header.writeUInt32LE(WIDTH, 0);
  header.writeUInt32LE(HEIGHT, 4);
  const pixels = Buffer.alloc(WIDTH * HEIGHT * 4, 255);
  for (let i = 0; i < WIDTH * HEIGHT; i++) {
    const x = i % WIDTH;
    const inStrip = onLeft ? x < STRIP : x >= WIDTH - STRIP;
    pixels.set(inStrip ? strip : PAGE, i * 4);
  }
  return Buffer.concat([header, pixels]);
}
const fault = (strip: Color, onLeft: boolean) =>
  cameraStripFault(readScreen(screencap(strip, onLeft)), {
    width: WIDTH - STRIP,
    cameraOnLeft: onLeft,
  });

describe("beside the camera", () => {
  it("the app's window is the game's own dark, in light and dark mode", () => {
    const theme = readFileSync(`${values}styles.xml`, "utf8").match(
      /<style name="AppTheme\.NoActionBar" [\s\S]*?<\/style>/,
    )?.[0];
    expect(theme).toContain(
      '<item name="android:windowBackground">@color/game_backdrop</item>',
    );
    const hex = gameBackdrop().map((v) => v.toString(16).padStart(2, "0"));
    expect(`#${hex.join("")}`).toBe(TINT.game);
  });

  it("a current web view has the whole screen from the first frame", () => {
    expect(config.plugins?.SystemBars?.initialViewportFitValueHint).toBe(
      "cover",
    );
    expect(readFileSync("apps/client/index.html", "utf8")).toContain(
      "viewport-fit=cover",
    );
  });

  it.each([true, false])("the check reads the strip (left: %s)", (onLeft) => {
    expect(fault(DARK, onLeft)).toBe("");
    expect(fault([250, 250, 250], onLeft)).toContain("rgb(250, 250, 250)");
    expect(fault([18, 18, 18], onLeft)).toContain("rgb(18, 18, 18)");
  });

  it("the check passes a page as wide as the screen", () => {
    expect(
      cameraStripFault(readScreen(screencap(PAGE, true)), {
        width: WIDTH,
        cameraOnLeft: true,
      }),
    ).toBe("");
  });
});
