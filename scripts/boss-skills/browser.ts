import { chromium } from "playwright";

/** The container's own Chromium, drawing WebGL on the processor. */
export const launchBrowser = () =>
  chromium.launch({
    executablePath:
      process.env.PW_CHROMIUM ||
      "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  });
