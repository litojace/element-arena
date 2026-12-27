/**
 * Films the Lobby's dens for "flat hunting" (den-scene.ts): the game's own
 * stage, without its buttons, seen from further back than on a phone, on
 * the poster that den-scene.ts colours after each den.
 *
 *   npx playwright test --config scripts/instagram/reels-2-0/playwright.config.ts \
 *     den.spec.ts --trace off      (STILLS=1.2,14.8 for pictures only)
 */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { openLobby, skipTour } from "../../../tests/visual/helpers";
import { steerCamera } from "../../app-store/preview/battles";
import { Clip, freezeClock, step } from "../../app-store/preview/film";
import {
  CLUB,
  DEN_FILM,
  FRIENDS,
  ROOM,
  SCALE,
  SECONDS,
  STAGE,
  STAYS,
  VIEWS,
} from "./den-scene";
import { FPS, OUT, REEL } from "./plan";
import { FADE_FRAMES } from "./timing";
import { posterPage } from "./words";

const ME = "11111111-1111-4111-8111-111111111111";
const GUESTS = [
  "33333333-3333-4333-8333-333333333333",
  "66666666-6666-4666-8666-666666666666",
  "44444444-4444-4444-8444-444444444444",
];
/** How far the poster's rays turn, in degrees a second (draw.ts TURN). */
const TURN = 2.5;
const HOME = STAYS[STAYS.length - 1].den;

const stageCss = () => {
  const { width: w, height: h, feet } = STAGE;
  const own = Math.max(w / 1600, h / 720);
  const party = ':root[data-ui="poster"] .lobby-layer .lobby-party';
  /** The den as that view sees it, the floor under everybody's feet. */
  const seen = ({
    scale,
    floor,
    middle = 800,
  }: typeof CLUB | (typeof VIEWS)[number]) =>
    `transform: translate(${(800 - middle) * scale}px, ${feet - h - (floor - 720) * scale}px) scale(${scale / own}) !important;`;
  return `
body > *:not(.lobby-layer) { visibility: hidden !important; }
.lobby-layer::before, .lobby-layer::after, .lobby-backdrop::before, .lobby-backdrop::after, .lobby-stage::before, .lobby-stage::after,
.lobby-layer > *:not(.lobby-backdrop):not(.lobby-stage), .lobby-stage > *:not(.lobby-party),
#lobby-invite, .lobby-party figcaption, .lobby-party output, .lobby-party button { display: none !important; }
.lobby-stage { position: static !important; transform: none !important; }
#lobby-den { position: fixed !important; inset: 0 !important; }
${VIEWS.map((view, i) => {
  const on = i
    ? `[data-count="${i + 1}"]`
    : ":not([data-count='2'], [data-count='3'], [data-count='4'])";
  const size = view.frame * view.scale;
  return `
.lobby-layer:has(.lobby-party${on}) #lobby-den > :is(svg, .den-plane) { ${seen(view)} }
${party}${on} { position: fixed !important; inset: 0 0 ${h - feet - size * 0.0693}px 0 !important; width: auto !important; height: auto !important; margin: 0 !important; padding: 0 !important; --tag-room: 0px !important; }
${party}${on} > * { --member: ${size}px !important; --fighter-size: ${size}px !important; }`;
}).join("")}
.lobby-layer #lobby-den#lobby-den#lobby-den[data-den="club"] > :is(svg, .den-plane) { ${seen(CLUB)} }`;
};

/** The Lobby with nobody else in it yet, stopped on its first frame. */
async function openStage(page: Page) {
  // The very module the Lobby runs, by the address it is loaded from.
  let module = "";
  page.on("request", (r) => {
    if (r.url().includes("/lobby-dens/index.ts")) module ||= r.url();
  });
  await page.clock.install();
  await steerCamera(page, {
    "lobby-screen.ts": [
      [
        "const quip = pickQuip(champion, lastQuip, taps.length >= 4);",
        "const quip = { ...pickQuip(champion, lastQuip, false), move: window.__move };",
        "the move a tap gives",
      ],
    ],
  });
  await skipTour(page);
  await page.addInitScript((den) => {
    (window as any).__dens = { den, owned: ["cabin", "roof", "space"] };
    localStorage.setItem("arena-featured-fighter", "mossloth");
  }, HOME);
  await openLobby(page);
  await page.addStyleTag({ content: stageCss() });
  if (!module) throw new Error("the dens' module is not on the page");
  await page.evaluate(async (at) => {
    const dens = await import(/* @vite-ignore */ at);
    await dens.preloadDens();
    (window as any).__showDen = (id: string) =>
      dens.showDen(document.getElementById("lobby-den"), id);
  }, module);
}
const showDen = async (page: Page, den: string) => {
  await page.evaluate((den) => (window as any).__showDen(den), den);
  await expect(page.locator("#lobby-den")).toHaveAttribute("data-den", den);
};
const invite = (page: Page, count: number) =>
  page.evaluate(
    ([me, den, guests]) =>
      (window as any).__sock.fire("party", {
        code: "PARTY9",
        leader: me,
        members: [
          { id: me, name: "tester", character: "mossloth", den },
          ...guests,
        ],
      }),
    [
      ME,
      HOME,
      FRIENDS.slice(0, count).map((f, i) => ({
        id: GUESTS[i],
        name: `Pal ${i}`,
        character: f.champion,
      })),
    ] as const,
  );

test(DEN_FILM, async ({ browser }) => {
  test.setTimeout(1_500_000);
  const context = await browser.newContext({
    viewport: { width: STAGE.width, height: STAGE.height },
    deviceScaleFactor: SCALE,
  });
  const page = await context.newPage();
  await openStage(page);
  await showDen(page, STAYS[0].den);
  await page.clock.runFor(4000);
  await page.waitForTimeout(500);
  await freezeClock(page);
  await step(page);
  // A glide that begins between two frames runs on real time until the next
  // one stops it, and was half over in its first picture: from zero.
  await page.evaluate(() => {
    const w = window as any;
    const stepOn = w.__stepAnimations;
    w.__stepAnimations = (ms: number) => {
      for (const a of document.getAnimations())
        if (!w.__animStart.has(a)) a.currentTime = 0;
      stepOn(ms);
    };
  });
  const poster = await browser.newPage({ viewport: REEL });
  await poster.setContent(
    posterPage(
      ROOM,
      STAYS.map((s) => s.colour),
    ),
  );
  await poster.evaluate(() => document.fonts.ready);

  const stills = process.env.STILLS?.split(",").map((s) =>
    Math.round(Number(s) * FPS),
  );
  mkdirSync(`${OUT}/raw`, { recursive: true });
  const clip = stills ? null : new Clip(`${OUT}/raw/${DEN_FILM}.mp4`);
  const frames = Math.round(SECONDS * FPS);
  for (let f = 0; f < frames; f++) {
    const now = (s: number) => Math.round(s * FPS) === f;
    for (const stay of STAYS) {
      if (stay.at && now(stay.at)) await showDen(page, stay.den);
      if (stay.answers && now(stay.at + stay.answers[0]))
        await page.evaluate((move) => {
          (window as any).__move = move;
          document.getElementById("lobby-fighter-tap")!.click();
        }, stay.answers[1]);
    }
    for (const [i, friend] of FRIENDS.entries())
      if (now(friend.at)) await invite(page, i + 1);
    await step(page);
    if (stills && !stills.includes(f)) continue;
    const room = await page.screenshot({ animations: "allow" });
    const stay = STAYS.filter((s) => Math.round(s.at * FPS) <= f).pop()!;
    await poster.evaluate(
      async ([room, colour, turn]) => {
        const img = document.getElementById("room") as HTMLImageElement;
        img.src = `data:image/png;base64,${room}`;
        await img.decode();
        for (const el of document.querySelectorAll<HTMLElement>(
          "[data-colour]",
        ))
          el.hidden = el.dataset.colour !== colour;
        for (const el of document.querySelectorAll<HTMLElement>("#rays"))
          el.style.transform = `rotate(${turn}deg)`;
      },
      // They stand as the end card's as it comes in (its rays start at 0).
      [
        room.toString("base64"),
        stay.colour,
        ((f - frames + FADE_FRAMES) / FPS) * TURN,
      ] as const,
    );
    const png = await poster.screenshot();
    if (stills) writeFileSync(`${OUT}/raw/${DEN_FILM}-${f}.png`, png);
    else await clip!.add(png);
  }
  await clip?.close();
});
