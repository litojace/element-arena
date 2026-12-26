/** The costumes on the Plaza, side by side: standing, walking each way, and in
 * the middle of every emote, close enough to see each paw. */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { PLAZA, PLAZA_EMOTES } from "../../../packages/shared/src/plaza";
import { openPlaza } from "../../../tests/visual/helpers";
import { STAGE, WORN } from "../champions";
import { championOf } from "../groups";
import { ask, cropsOf, VERSIONS } from "./versions";

const OUT = resolve(process.env.OUT ?? "costumes-2-0");
mkdirSync(OUT, { recursive: true });
/** An open lawn, and how far apart they stand on it. You stand above them, out
 * of the picture (world px). */
const AT = { x: 1590, y: 1600 };
const APART = 75;
/** Who stands there: each has its place, left to right. */
const CAST = WORN.skins.map((skin, i) => ({
  id: championOf(skin),
  skin,
  x: AT.x + (i - (WORN.skins.length - 1) / 2) * APART,
}));
const IDS: string[] = CAST.map(({ id }) => id);
/** The picture round them (CSS px): the lawn's middle, 130 px for each. */
const CLIP = { middle: 420, y: 325, each: 130, height: 225 };
const YOU = { x: AT.x, y: AT.y - 100 };
/** Each walk's step every 40 ms (world px), the view it is seen from, and the
 * way they last turned (1 right, -1 left), which the Plaza mirrors a view by. */
const WALKS = {
  right: { step: [6, 0], view: "left", face: 1 },
  left: { step: [-6, 0], view: "left", face: -1 },
  "front-right": { step: [0, 3], view: "down", face: 1 },
  "front-left": { step: [0, 3], view: "down", face: -1 },
  "back-right": { step: [0, -3], view: "up", face: 1 },
  "back-left": { step: [0, -3], view: "up", face: -1 },
} as const;
/** How far they walk before they start again from where they stood. */
const FAR = 60;

for (const version of VERSIONS)
  test(`plaza ${version}`, async ({ browser }) => {
    const context = await browser.newContext({
      // Taller than a phone: room for them below you.
      viewport: { width: 844, height: 620 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
    await ask(page, version, await cropsOf(browser, version));
    await openPlaza(page);
    await joinAll(page);
    const shot = (name: string) =>
      page.screenshot({
        path: join(OUT, `plaza-${version}-${name}.png`),
        clip: {
          x: CLIP.middle - (CLIP.each * CAST.length) / 2,
          y: CLIP.y,
          width: CLIP.each * CAST.length,
          height: CLIP.height,
        },
      });
    await shot("standing");
    for (const [way, { step, view, face }] of Object.entries(WALKS)) {
      await walk(page, step, face);
      await seenFrom(page, view, face);
      await shot(way);
    }
    await walk(page, null);
    for (const [i, emote] of PLAZA_EMOTES.entries())
      for (const age of [0.5, 0.9]) {
        await emoteAt(page, emote, PLAZA.emoteSeconds - age);
        await shot(`emote-${i}-${age * 10}`);
      }
    await context.close();
  });

/** They join, and you stand beside them. */
async function joinAll(page: Page) {
  await page.evaluate(
    ([cast, stage, y, you]) => {
      const w = window as any;
      w.__plaza.setZoom(1.8);
      w.__plazaPosition(you.x, you.y);
      cast.forEach(({ id, skin, x }) => {
        w.__plazaWorld.join(`trial-${id}`, `acct-trial-${id}`, {
          name: id,
          level: 7,
          character: id,
          skin: { skin, stage },
        });
        Object.assign(w.__plazaWorld.bodyOf(`trial-${id}`), { x, y });
      });
    },
    [CAST, STAGE, AT.y, YOU] as const,
  );
  // Standing, each is one picture; its limbs are made the first time it moves.
  await all(page, "sprite");
  await emoteAt(page, PLAZA_EMOTES[0], PLAZA.emoteSeconds);
  await all(page, "rig");
  await page.waitForTimeout(PLAZA.emoteSeconds * 1000 + 500);
}

/** Waits until each of them has its picture, or its limbs, painted. */
async function all(page: Page, painted: "sprite" | "rig") {
  await expect
    .poll(
      () =>
        page.evaluate(
          ([trial, painted]) => {
            const p = (window as any).__plaza;
            return [...p.others.values()].filter(
              (o: any) =>
                trial.includes(o.name) &&
                (painted === "rig" ? p.rigReady(o) : !!o.img?.sprite),
            ).length;
          },
          [IDS, painted] as const,
        ),
      { timeout: 60_000 },
    )
    .toBe(CAST.length);
}

/** They all walk one way, over and over; or stand where they stood. */
async function walk(
  page: Page,
  step: readonly [number, number] | null,
  face = 1,
) {
  await page.evaluate(
    ([cast, y, far, step, face]) => {
      const w = window as any;
      clearInterval(w.__trialWalk);
      const bodies = cast.map(({ id }) => w.__plazaWorld.bodyOf(`trial-${id}`));
      let gone = 0;
      const stand = () =>
        bodies.forEach((b, i) =>
          Object.assign(b, {
            x: cast[i].x + Math.sign(step?.[0] ?? 0) * gone,
            y: y + Math.sign(step?.[1] ?? 0) * gone,
          }),
        );
      stand();
      for (const b of bodies) b.face = face;
      if (step)
        w.__trialWalk = setInterval(() => {
          gone = (gone + Math.hypot(...step)) % far;
          stand();
        }, 40);
    },
    [CAST, AT.y, FAR, step, face] as const,
  );
  if (!step) await page.waitForTimeout(1500);
}

/** Waits until all of them are drawn from that side. */
const seenFrom = (page: Page, view: string, face: number) =>
  expect
    .poll(
      () =>
        page.evaluate(
          ([trial, view, face]) =>
            [...(window as any).__plaza.others.values()].filter(
              (o: any) =>
                trial.includes(o.name) &&
                o.shown === view &&
                Math.sign(o.face) === face,
            ).length,
          [IDS, view, face] as const,
        ),
      { timeout: 60_000, intervals: [100] },
    )
    .toBe(CAST.length);

/** Every one of them `left` seconds before the end of an emote. */
async function emoteAt(page: Page, emote: string, left: number) {
  await page.evaluate(
    async ([trial, emote, left]) => {
      const p = (window as any).__plaza;
      for (const o of p.others.values())
        if (trial.includes(o.name)) {
          p.showEmote(o, emote);
          o.emoteT = left;
        }
      await new Promise((r) => requestAnimationFrame(() => r(0)));
    },
    [IDS, emote, left] as const,
  );
}
