/**
 * App Store screenshots: real screens of the game (scenes.ts), captured at
 * the iPhone and iPad sizes App Store Connect asks for, then laid out as a
 * marketing set (docs/app-store-screenshots.md): a big headline, a
 * background in the shot's own colour with rays, the game screen tilted in
 * an ink frame, and a champion breaking out of it.
 *
 *   npx playwright test --config scripts/app-store/playwright.config.ts
 *
 * Raw captures go to app-store-screenshots/raw/<device>/, and the designed
 * ones to app-store-screenshots/<device>/: those are the files to upload.
 * FRAME_ONLY=1 lays the raw captures out again without playing the game
 * (to iterate on the design).
 */
import { test } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { CharacterId } from "../../packages/shared/src/index";
import { creatureSvg } from "../../apps/client/src/creature-design";
import {
  DEVICES,
  INSET,
  IPAD_AGENT,
  SCENES,
  middayZone,
  pets,
  player,
  shop,
  spire,
  type Device,
  type Scene,
} from "./scenes";

export const OUT = "app-store-screenshots";

/**
 * How each upload looks: its headline (2 to 5 words, in the game's English
 * voice: docs/localization.md, "English (en)"), the small line over it, the
 * colour token its background takes (the mode's or the champion's element,
 * the same colour the game gives it), and the champion that breaks out of
 * the frame. Listed in upload order: the first is the hook, the one people
 * see in search results. Every number is checked against the code
 * (packages/shared): 18 FIGHTER_IDS, 9 elements, SPIRE_FLOORS 1 to 70, 7
 * raid bosses (raid-roster.ts), best of five (RULES.roundsToWin 3).
 */
type Look = {
  headline: string;
  kicker: string;
  color: string;
  champion: CharacterId;
  /** Which way the champion looks: toward the screen. */
  facing: "down" | "left";
  /** The champion's side of the screen. */
  side: "left" | "right";
};
const STORE: [Scene, Look][] = [
  [
    scene("raid"),
    {
      headline: "Squad up. Boss down.",
      kicker: "Co-op raids · 1–4 players · 7 giant bosses",
      color: "mode-raids",
      champion: "pyranda",
      facing: "down",
      side: "left",
    },
  ],
  [
    scene("duel"),
    {
      headline: "1v1 me, bestie",
      kicker: "Real-time duels · best of five",
      color: "mode-duel",
      champion: "glacelle",
      facing: "down",
      side: "right",
    },
  ],
  [
    scene("roster"),
    {
      headline: "18 fighters. 9 elements.",
      kicker: "Find your main",
      color: "el-psychic",
      champion: "voltkit",
      facing: "down",
      side: "left",
    },
  ],
  [
    scene("teams"),
    {
      headline: "Bring your duo",
      kicker: "2v2 team battles",
      color: "mode-teams",
      champion: "pangrove",
      facing: "down",
      side: "right",
    },
  ],
  [
    scene("ffa"),
    {
      headline: "Everyone vs. everyone",
      kicker: "Free-for-all · last one standing",
      color: "mode-ffa",
      champion: "shadopus",
      facing: "down",
      side: "left",
    },
  ],
  [
    spire,
    {
      headline: "Climb 70 floors",
      kicker: "The Spire · up to 4 players",
      color: "mode-spire",
      champion: "astrabun",
      facing: "down",
      side: "right",
    },
  ],
  [
    scene("plaza"),
    {
      headline: "The Plaza is the vibe",
      kicker: "Hang out, play games, make friends",
      color: "el-nature",
      champion: "sunbara",
      facing: "down",
      side: "left",
    },
  ],
  [
    shop,
    {
      headline: "Fits for days",
      kicker: "Hundreds of skins · try any on free",
      color: "el-fire",
      champion: "halcyra",
      facing: "down",
      side: "right",
    },
  ],
  [
    pets,
    {
      headline: "Pets that tag along",
      kicker: "Sproutling · Quillpup · Shellkin",
      color: "el-aura",
      champion: "mossloth",
      facing: "down",
      side: "left",
    },
  ],
];
function scene(name: string) {
  const found = SCENES.find((s) => s.name === name);
  if (!found) throw new Error(`no scene ${name}`);
  return found;
}

/** The game's own colours, read from its tokens, never retyped here. */
const TOKENS: Record<string, string> = {};
for (const file of [
  "apps/client/src/ui/tokens.css",
  "apps/client/src/themes/poster/tokens.css",
])
  for (const [, name, hex] of readFileSync(file, "utf8").matchAll(
    /--([\w-]+):\s*(#[0-9a-fA-F]{6})\b/g,
  ))
    TOKENS[name] = hex;
function token(name: string) {
  const hex = TOKENS[name];
  if (!hex) throw new Error(`no colour token --${name}`);
  return hex;
}

/** Poster's faces, inlined so the layout needs no server. */
const font = (file: string) =>
  readFileSync(`apps/client/public/assets/fonts/${file}`).toString("base64");
const ANTON = font("anton-latin-400-normal.woff2");
const BARLOW = font("barlow-condensed-latin-800-normal.woff2");

/**
 * The upload, at the capture's own pixel size. A phone is wide (about
 * 2.2:1): the headline across the top, the screen below it, the champion
 * on one side over the screen's edge. An iPad is nearly square (4:3): the
 * same, with a bigger headline and the screen a smaller share of the width.
 * Nothing important sits in the corners (App Store rounds them).
 */
function layout(capture: Buffer, look: Look, width: number, height: number) {
  const ipad = width / height < 1.6;
  const u = height / 100;
  const field = token(look.color);
  const ink = token("ink");
  const paper = token("paper");
  const gold = token("gold");
  // The screen's share of the canvas, and where it sits.
  const shotW = Math.round(width * (ipad ? 0.8 : 0.71));
  const shotH = Math.round((shotW * height) / width);
  const shotTop = Math.round(height * (ipad ? 0.29 : 0.26));
  const shift = ipad ? 0.035 : 0.075;
  const shotLeft = Math.round(
    (width - shotW) / 2 + width * (look.side === "left" ? shift : -shift),
  );
  const tilt = look.side === "left" ? -2 : 2;
  // The champion: tall, its feet below the canvas's edge, over the screen's edge.
  const champH = Math.round(height * (ipad ? 0.5 : 0.7));
  // On the right it stands further out: the game's skill buttons are there.
  const champX = Math.round(
    width * (ipad ? 0 : look.side === "right" ? -0.02 : 0.015),
  );
  // Happy: the champion cheers the player on (its plain face can look worried).
  const art = Buffer.from(
    creatureSvg(look.champion, look.facing, undefined, undefined, "happy"),
  ).toString(
    "base64",
  );
  const rayAt = look.side === "left" ? "22% 78%" : "78% 78%";
  return `<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: Anton; src: url(data:font/woff2;base64,${ANTON}) format("woff2"); }
    @font-face { font-family: Barlow; font-weight: 800; src: url(data:font/woff2;base64,${BARLOW}) format("woff2"); }
    html, body { margin: 0; width: ${width}px; height: ${height}px; overflow: hidden; }
    body {
      position: relative;
      background:
        radial-gradient(circle, ${ink}22 ${0.28 * u}px, transparent ${0.36 * u}px) 0 0 / ${1.4 * u}px ${1.4 * u}px,
        repeating-conic-gradient(from 4deg at ${rayAt}, #ffffff38 0deg 7deg, transparent 7deg 18deg),
        radial-gradient(120% 120% at ${rayAt}, #ffffff66, transparent 55%),
        radial-gradient(140% 100% at 50% 0%, ${field}, color-mix(in srgb, ${field} 62%, ${ink}) 100%);
    }
    .head {
      position: absolute; left: 6%; right: 6%; top: ${ipad ? 5.5 * u : 3 * u}px;
      display: flex; flex-direction: column; align-items: center; gap: ${0.9 * u}px;
      text-align: center;
    }
    .kicker {
      font: 800 ${(ipad ? 3.1 : 4.3) * u}px/1 Barlow, sans-serif;
      text-transform: uppercase; letter-spacing: 0.06em;
      color: ${ink}; background: ${gold};
      padding: ${0.7 * u}px ${1.6 * u}px ${0.55 * u}px;
      box-shadow: ${0.5 * u}px ${0.5 * u}px 0 ${ink};
      outline: ${0.3 * u}px solid ${ink};
    }
    h1 {
      margin: 0; white-space: nowrap;
      font: 400 ${(ipad ? 9.2 : 12.6) * u}px/1.08 Anton, Impact, sans-serif;
      text-transform: uppercase; letter-spacing: 0.01em;
      color: ${paper};
      -webkit-text-stroke: ${(ipad ? 0.75 : 1) * u}px ${ink};
      paint-order: stroke fill;
      text-shadow: ${0.7 * u}px ${0.8 * u}px 0 ${ink};
    }
    .shot {
      position: absolute; left: ${shotLeft}px; top: ${shotTop}px;
      width: ${shotW}px; height: ${shotH}px;
      transform: rotate(${tilt}deg);
      border: ${0.75 * u}px solid ${ink};
      border-radius: ${2.2 * u}px;
      box-shadow: ${1.4 * u}px ${1.6 * u}px 0 ${ink}cc;
      overflow: hidden; background: ${ink};
    }
    .shot img { display: block; width: 100%; height: 100%; }
    .champ {
      position: absolute; bottom: ${-0.05 * champH}px; height: ${champH}px;
      ${look.side}: ${champX}px;
      ${look.side === "right" ? "transform: scaleX(-1);" : ""}
      filter: drop-shadow(${0.45 * u}px 0 0 ${ink}) drop-shadow(${-0.45 * u}px 0 0 ${ink})
        drop-shadow(0 ${0.45 * u}px 0 ${ink}) drop-shadow(0 ${-0.45 * u}px 0 ${ink})
        drop-shadow(${1.2 * u}px ${1.2 * u}px 0 ${ink}99);
    }
  </style>
  <div class="head"><div class="kicker">${look.kicker}</div><h1>${look.headline}</h1></div>
  <div class="shot"><img src="data:image/png;base64,${capture.toString("base64")}"></div>
  <img class="champ" src="data:image/svg+xml;base64,${art}">`;
}

async function capture(browser: any, device: Device, scene: Scene) {
  Object.assign(INSET, device.inset);
  const context = await browser.newContext({
    viewport: device.viewport,
    deviceScaleFactor: device.scale,
    // An iPad's web view is a desktop browser with touch (ipad-app-screens.spec.ts).
    isMobile: !device.ipad,
    hasTouch: true,
    ...(device.ipad ? { userAgent: IPAD_AGENT } : {}),
    timezoneId: middayZone(),
  });
  try {
    const page = await context.newPage();
    if (device.ipad)
      await page.addInitScript(() =>
        Object.defineProperty(Navigator.prototype, "maxTouchPoints", {
          get: () => 5,
        }),
      );
    await player(page);
    await scene.capture(page);
    // The store build has no beta mark: neither may its screenshots.
    await page.addStyleTag({
      content: ".beta-tag { display: none !important; }",
    });
    return (await page.screenshot()) as Buffer;
  } finally {
    await context.close();
  }
}

const only = process.env.SCENES?.split(",");
const devices = process.env.DEVICES?.split(",");
for (const device of DEVICES.filter(
  (d) => !devices || devices.includes(d.name),
))
  for (const [i, [scene, look]] of STORE.entries()) {
    if (only && !only.includes(scene.name)) continue;
    test(`${device.name} ${scene.name}`, async ({ browser }) => {
      const file = `${i + 1}-${scene.name}.png`;
      const raw = `${OUT}/raw/${device.name}/${file}`;
      mkdirSync(`${OUT}/raw/${device.name}`, { recursive: true });
      let shot: Buffer;
      if (process.env.FRAME_ONLY && existsSync(raw)) shot = readFileSync(raw);
      else {
        shot = await capture(browser, device, scene);
        writeFileSync(raw, shot);
      }
      const [width, height] = [
        device.viewport.width * device.scale,
        device.viewport.height * device.scale,
      ];
      const framing = await browser.newContext({ viewport: { width, height } });
      try {
        const sheet = await framing.newPage();
        await sheet.setContent(layout(shot, look, width, height));
        await sheet.evaluate(() => document.fonts.ready);
        mkdirSync(`${OUT}/${device.name}`, { recursive: true });
        // JPEG: no alpha channel, as App Store Connect asks.
        await sheet.screenshot({
          path: `${OUT}/${device.name}/${file.replace(".png", ".jpg")}`,
          type: "jpeg",
          quality: 92,
        });
      } finally {
        await framing.close();
      }
    });
  }
