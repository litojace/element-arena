/** Opens the game's Plaza for a film: its people in, its clock stopped. */
import { expect, type Browser, type Page } from "@playwright/test";
import { ORB_SHOWER } from "../../../packages/shared/src/plaza";
import { openPlaza } from "../../../tests/visual/helpers";
import { steerCamera } from "../../app-store/preview/battles";
import { freezeClock } from "../../app-store/preview/film";
import { layLargeGround, serveLarge } from "./large/serve";
import { FILMED, GAME_SIZE } from "./patches";
import type { Actor, Scene } from "./scene";
import { PAGE } from "./view";

/** Chance, from a seed (mulberry32), before the page's own scripts run. */
const seeded = (page: Page, seed: number) =>
  page.addInitScript((seed) => {
    let a = seed;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
    };
  }, seed);

/** AS_PLAYED=1 keeps the game's own picture sizes: stills to hold the film's
 * larger paintings against. */
const AS_PLAYED = Boolean(process.env.AS_PLAYED);

/** Five minutes past a quarter: clear of any Orb Shower. */
const START =
  Math.floor(Date.UTC(2027, 0, 5, 18) / ORB_SHOWER.everyMs) *
    ORB_SHOWER.everyMs +
  300_000;

/** Only the Plaza's picture, the photo's flash and its print: no HUD, no
 * buttons. (`SHOWN` outweighs the rule that hides the rest.) */
const SHOWN = "html:not(#a#b#c)";
const ONLY_THE_PICTURE = `
  body *:not(:has(#pz-cv)):not(#pz-cv) { visibility: hidden !important; }
  ${["#pz-cv", ".flash", "#pz-photo:not([hidden])", "#pz-photo .polaroid", "#pz-photo .polaroid *"].map((s) => `${SHOWN} ${s}`).join(", ")} { visibility: visible !important; }
  #pz-photo .acts { display: none !important; }
  /* A little air on both sides of the print, turned as it is. */
  ${SHOWN} #pz-photo .polaroid { --pw: 462px; }
`;

export async function openScene(browser: Browser, scene: Scene) {
  const context = await browser.newContext({
    viewport: { width: PAGE.width, height: PAGE.height },
    deviceScaleFactor: PAGE.scale,
  });
  const page = await context.newPage();
  // A client that broke would only be waited for: the film stops at once.
  page.on("pageerror", (e) => {
    console.log(`[page error] ${e.message}`);
    void context.close();
  });
  const began = Date.now();
  const said = (what: string) =>
    console.log(`${what} (${((Date.now() - began) / 1000).toFixed(0)} s)`);
  await seeded(page, scene.seed);
  await page.addInitScript(({ name, character }) => {
    const w = window as any;
    w.__accountPatch = { displayName: name };
    w.__savedFighter = character;
  }, scene.me);
  if (!AS_PLAYED) await serveLarge(page);
  await steerCamera(page, AS_PLAYED ? GAME_SIZE : FILMED);
  await page.clock.install({ time: START - 120_000 });
  await openPlaza(page);
  said("the Plaza is open");
  if (!AS_PLAYED) await layLargeGround(page);
  await page.addStyleTag({ content: ONLY_THE_PICTURE });
  await gather(page, scene);
  await everybodyPainted(page, scene);
  said("everybody is painted");
  // Only now: the night's light is slow here, and would starve the painting.
  await page.evaluate((tod) => (window as any).__plaza.setTod(tod), scene.tod);
  // freezeClock stops it a second on from now.
  await page.clock.pauseAt(START - 1000);
  await freezeClock(page);
  said("the clock is stopped");
  return { page, context };
}

/** The scene's people where they start, and nobody else. */
const gather = (page: Page, { me, others }: Scene) =>
  page.evaluate(
    ({ me, others }) => {
      const w = window as any,
        world = w.__plazaWorld,
        [x, y] = me.from;
      w.__plazaPosition(x, y);
      w.__plaza.place({ x, y, vx: 0, vy: 0 });
      for (const { name, character, from } of others as Actor[]) {
        const profile = {
          name,
          title: null,
          titleColor: null,
          level: 12,
          character,
          skin: null,
        };
        world.join(name, `acct-${name}`, profile);
        Object.assign(world.bodyOf(name), { x: from[0], y: from[1] });
      }
      // The Plaza would send its townsfolk in, and its bots to the pitch.
      world.syncFolk = () => {};
      for (const copy of world.copies.values()) {
        copy.folk = [];
        (copy.pitch?.match ?? copy).bots = [];
      }
    },
    { me, others },
  );

/** Everybody's legs, painted from every side (asking has them painted): so
 * nobody turns into a picture without legs mid-film. */
const everybodyPainted = (page: Page, { me, others }: Scene) =>
  expect
    .poll(
      () =>
        page.evaluate(
          (who) => {
            const { gaitStrip } = (window as any).__plaza;
            return who.filter((c) =>
              ["down", "left", "up"].some((view) => !gaitStrip(c, view, [0])),
            );
          },
          [me, ...others].map((a) => a.character),
        ),
      // (Twice what it takes with another film beside it.)
      { timeout: 300_000 },
    )
    .toEqual([]);
