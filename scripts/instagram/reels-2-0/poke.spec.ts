/**
 * Stills for "don't poke the sloth" (README.md here): 589's own phone
 * Lobby, 844 x 390, its middle filmed upright, without its buttons.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openLobby, skipTour } from "../../../tests/visual/helpers";
import { steerCamera } from "../../app-store/preview/battles";
import { freezeClock, step } from "../../app-store/preview/film";
import { OUT } from "./plan";

const PHONE = { width: 844, height: 390 };
const SCALE = 1920 / PHONE.height;
const WIDE = 1080 / SCALE;
/** What it says, by its key, the move with it, and the frame that shows it. */
const LINES = [
  ["quips.mossloth.poke", "hurt", 12],
  ["quips.poked.nap", "hurt", 10],
  ["quips.poked.tenth", "hurt", 10],
  ["quips.poked.notButton", "victory", 40],
] as const;

for (const den of (process.env.DENS ?? "locker").split(","))
  test(`poke-${den}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: PHONE,
      deviceScaleFactor: SCALE,
    });
    const page = await context.newPage();
    await page.clock.install();
    await steerCamera(page, {
      "lobby-screen.ts": [
        [
          "const quip = pickQuip(champion, lastQuip, taps.length >= 4);",
          "const quip = window.__quip ?? pickQuip(champion, lastQuip, false);",
          "the line a tap gives",
        ],
      ],
    });
    let i18n = "";
    page.on("request", (r) => {
      if (/\/src\/i18n\/index\.ts/.test(r.url())) i18n ||= r.url();
    });
    await skipTour(page);
    await page.addInitScript((den) => {
      (window as any).__dens = { den, owned: [] };
      localStorage.setItem("arena-featured-fighter", "mossloth");
    }, den);
    await openLobby(page);
    await page.addStyleTag({
      content: `body > *:not(.lobby-layer) { visibility: hidden !important; }
.lobby-layer::before, .lobby-layer::after, .lobby-backdrop::before, .lobby-backdrop::after { display: none !important; }
.lobby-layer > *:not(.lobby-backdrop):not(.lobby-stage), .lobby-nameplate, #lobby-invite, .lobby-fighter-tag { visibility: hidden !important; }
/* The picture is narrower than the phone: the bubble keeps inside it. */
.lobby-emote-bubble.is-line { max-width: 200px !important; }
/* Whose finger it is: our mark, not the game's. */
#tap { position: fixed; z-index: 99; width: 34px; height: 34px; margin: -17px; border-radius: 50%; border: 4px solid #f4ead2; outline: 2px solid #0b0b0d; box-shadow: inset 0 0 0 2px #0b0b0d; background: #f4ead255; }`,
    });
    await page.clock.runFor(3000);
    await page.waitForTimeout(800);
    await freezeClock(page);
    const box = (await page.locator("#lobby-fighter").boundingBox())!;
    const clip = {
      x: box.x + box.width / 2 - WIDE / 2,
      y: 0,
      width: WIDE,
      height: PHONE.height,
    };
    mkdirSync(`${OUT}/stills/poke`, { recursive: true });
    for (const [i, [key, move, frames]] of LINES.entries()) {
      await page.evaluate(
        async ({ key, move, at }) => {
          const { t } = await import(/* @vite-ignore */ at);
          (window as any).__quip = { key, move, text: t(key) };
          document.getElementById("lobby-fighter-tap")!.click();
        },
        { key, move, at: i18n },
      );
      for (let f = 0; f < frames; f++) await step(page);
      await page.evaluate(
        ([x, y]) => {
          document.getElementById("tap")?.remove();
          const mark = document.createElement("i");
          mark.id = "tap";
          mark.style.left = `${x}px`;
          mark.style.top = `${y}px`;
          document.body.append(mark);
          mark.style.setProperty("visibility", "visible", "important");
        },
        [box.x + box.width * 0.72, box.y + box.height * 0.62] as const,
      );
      await page.screenshot({
        path: `${OUT}/stills/poke/${den}-${i + 1}.png`,
        clip,
        animations: "allow",
      });
      for (let f = 0; f < 150; f++) await step(page);
    }
  });
