import { test, expect, type Browser, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  openHub,
  openPlaza,
  openPlayPanel,
  createRoom,
  startPractice,
  pushUntilBattle,
} from "../../tests/visual/helpers";

/**
 * DEMO (not for merge): the backgrounds' ink pen at 1.0 / 0.8 / 0.6
 * (apps/client/src/bg-ink.ts, ?bgline=). One sheet per scene: the three at
 * 667×375 with fighters on them, and under each a crop at the phone's own
 * pixels (DPR 3). Run:
 *
 *   PW_CHROMIUM=… npx playwright test --config scripts/bgline-demo/playwright.config.ts
 *
 * Sheets go to pr-shots/ (BGLINE_OUT to change).
 */
const OUT = process.env.BGLINE_OUT ?? "pr-shots";
const SCALES = [1, 0.8, 0.6] as const;
const VIEW = { width: 667, height: 375 };

interface Scene {
  name: string;
  title: string;
  /** The crop, in CSS px of the 667×375 view. */
  crop: { x: number; y: number; w: number; h: number };
  open(page: Page): Promise<void>;
}

const court = (arena: string, pos: [number, number, number, number]) =>
  async function (page: Page) {
    await openHub(page);
    await page.evaluate(
      ({ arena, pos }) =>
        (window as any).__room("practice", { arena, pos, character: "voltkit" }),
      { arena, pos },
    );
    await openPlayPanel(page);
    await startPractice(page);
    await pushUntilBattle(page);
    await page.waitForTimeout(1500);
  };
const raid = (boss: string) =>
  async function (page: Page) {
    await openHub(page);
    await page.evaluate(
      (boss) => (window as any).__room("raid", { boss }),
      boss,
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.waitForTimeout(2500);
  };

const CROP = { x: 200, y: 110, w: 222, h: 125 };
const SCENES: Scene[] = [
  {
    name: "court-bamboo-dojo",
    title: "PvP court: Bamboo Dojo",
    crop: CROP,
    open: court("classic", [420, 330, 1180, 560]),
  },
  {
    name: "court-neon-rooftop",
    title: "PvP court: Neon Rooftop",
    crop: CROP,
    open: court("neon-rooftop", [420, 330, 1180, 560]),
  },
  {
    name: "court-sandstorm-canyon",
    title: "PvP court: Sandstorm Canyon",
    crop: CROP,
    open: court("sandstorm-canyon", [420, 330, 1180, 560]),
  },
  {
    name: "raid-cragmuff-coliseum",
    title: "Raid: Cragmuff's coliseum",
    crop: CROP,
    open: raid("grumblecrag"),
  },
  {
    name: "raid-inkpurr-lantern-yard",
    title: "Raid: Inkpurr's Lantern Yard",
    crop: CROP,
    open: raid("gloomshade"),
  },
  {
    name: "plaza",
    title: "The Plaza",
    crop: CROP,
    async open(page) {
      await openPlaza(page);
      await page.waitForTimeout(2500);
    },
  },
  {
    name: "spire-floor-3",
    title: "The Spire: floor 3",
    crop: CROP,
    async open(page) {
      await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("spire", { stage: "playing", floor: 3, seats: 2 }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      await page.evaluate(() => (window as any).__spireStep?.(4));
      await page.waitForTimeout(2500);
    },
  },
];

async function shoot(browser: Browser, scene: Scene, k: number) {
  const context = await browser.newContext({
    viewport: VIEW,
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    if (k !== 1)
      await page.addInitScript((k) => {
        const u = new URL(location.href);
        if (u.protocol.startsWith("http") && !u.searchParams.has("bgline")) {
          u.searchParams.set("bgline", String(k));
          history.replaceState(null, "", u);
        }
      }, k);
    await scene.open(page);
    if (k !== 1)
      expect(
        await page.evaluate(() => typeof (window as any).__bgInk),
        "the switch is on",
      ).toBe("function");
    const stats =
      k === 1
        ? null
        : await page.evaluate(() => (window as any).__bgInk());
    return { png: await page.screenshot(), stats };
  } finally {
    await context.close();
  }
}

async function sheet(browser: Browser, scene: Scene, shots: Buffer[]) {
  const page = await browser.newPage({
    viewport: { width: 3 * 667 + 4 * 16, height: 900 },
    deviceScaleFactor: 1,
  });
  const { x, y, w, h } = scene.crop;
  const cols = shots
    .map((png, i) => {
      const src = `data:image/png;base64,${png.toString("base64")}`;
      return `<figure>
        <figcaption>${SCALES[i] === 1 ? "1.0 (today)" : SCALES[i]}</figcaption>
        <div class="full"><img src="${src}"><i style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></i></div>
        <div class="crop" style="background-image:url(${src});background-position:-${x * 3}px -${y * 3}px"></div>
      </figure>`;
    })
    .join("");
  await page.setContent(`<!doctype html><style>
    body{margin:0;padding:16px;background:#f4ead5;font:700 22px system-ui;color:#0d0d0f}
    h1{margin:0 0 12px;font-size:26px}
    .row{display:flex;gap:16px}
    figure{margin:0;width:667px}
    figcaption{margin:0 0 6px}
    .full{position:relative;width:667px;height:375px;outline:3px solid #0d0d0f}
    .full img{width:667px;height:375px;display:block}
    .full i{position:absolute;outline:2px dashed #e0143a}
    .crop{margin-top:12px;width:666px;height:375px;background-repeat:no-repeat;outline:3px solid #0d0d0f}
    p{margin:10px 0 0;font-weight:500;font-size:16px}
  </style><h1>${scene.title}: background ink lines</h1>
  <div class="row">${cols}</div>
  <p>Top: 667×375 as a phone shows it. Bottom: the dashed box at the phone's own pixels (DPR 3). Fighters keep their own 1.0 line in every column.</p>`);
  await page.waitForLoadState("load");
  const png = await page.screenshot({ fullPage: true });
  await page.close();
  return png;
}

for (const scene of SCENES)
  test(scene.name, async ({ browser }) => {
    test.setTimeout(400_000);
    const shots: Buffer[] = [];
    const notes: Record<string, unknown> = {};
    for (const k of SCALES) {
      const { png, stats } = await shoot(browser, scene, k);
      shots.push(png);
      if (stats) notes[k] = stats;
    }
    mkdirSync(OUT, { recursive: true });
    writeFileSync(`${OUT}/bgline-${scene.name}.png`, await sheet(browser, scene, shots));
    mkdirSync("test-results/bgline", { recursive: true });
    writeFileSync(
      `test-results/bgline/${scene.name}-strokes.json`,
      JSON.stringify(notes[0.8] ?? notes, null, 1),
    );
  });
