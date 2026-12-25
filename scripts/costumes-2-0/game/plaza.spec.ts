/** The costumes on the Plaza, side by side: standing, walking each way, and in
 * the middle of every emote, close enough to see each paw. */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { PLAZA, PLAZA_EMOTES } from "../../../packages/shared/src/plaza";
import { openPlaza } from "../../../tests/visual/helpers";
import { TRIAL } from "../looks";
import { ask, VERSIONS } from "./versions";

const OUT = resolve(process.env.OUT ?? "costumes-2-0");
mkdirSync(OUT, { recursive: true });
/** An open stretch of the square, and how far apart they stand on it. You
 * stand right of them, out of the picture (world px). */
const AT = { x: 1340, y: 1330 };
const APART = 85;
const YOU = { x: AT.x + 2 * APART, y: AT.y - 25 };
/** Each walk's step every 40 ms (world px), and the view it is seen from (side
 * on, `face` says which way: 1 right, -1 left). */
const WALKS = {
  right: { step: [6, 0], view: "left", face: 1 },
  left: { step: [-6, 0], view: "left", face: -1 },
  back: { step: [0, -6], view: "up", face: 0 },
} as const;
/** How far they walk before they start again from where they stood. */
const FAR = 150;

for (const version of VERSIONS)
  test(`plaza ${version}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
    await ask(page, version);
    await openPlaza(page);
    await join3(page);
    const shot = (name: string) =>
      page.screenshot({
        path: join(OUT, `plaza-${version}-${name}.png`),
        clip: { x: 10, y: 90, width: 380, height: 210 },
      });
    await shot("standing");
    for (const [way, { step, view, face }] of Object.entries(WALKS)) {
      await walk(page, step);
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

/** The three join, and you stand beside them. */
async function join3(page: Page) {
  await page.evaluate(
    ([trial, at, apart, you]) => {
      const w = window as any;
      w.__plaza.setZoom(1.8);
      w.__plazaPosition(you.x, you.y);
      trial.forEach((id, i) => {
        w.__plazaWorld.join(`trial-${id}`, `acct-trial-${id}`, {
          name: id,
          level: 7,
          character: id,
          skin: { skin: `${id}-hon-viet`, stage: 3 },
        });
        Object.assign(w.__plazaWorld.bodyOf(`trial-${id}`), {
          x: at.x + (i - 1) * apart,
          y: at.y,
        });
      });
    },
    [[...TRIAL], AT, APART, YOU] as const,
  );
  // Standing, each is one picture; its limbs are made the first time it moves.
  await all(page, "sprite");
  await emoteAt(page, PLAZA_EMOTES[0], PLAZA.emoteSeconds);
  await all(page, "rig");
  await page.waitForTimeout(PLAZA.emoteSeconds * 1000 + 500);
}

/** Waits until each of the three has its picture, or its limbs, painted. */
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
          [[...TRIAL] as string[], painted] as const,
        ),
      { timeout: 60_000 },
    )
    .toBe(TRIAL.length);
}

/** They all walk one way, over and over; or stand where they stood. */
async function walk(page: Page, step: readonly [number, number] | null) {
  await page.evaluate(
    ([trial, at, apart, far, step]) => {
      const w = window as any;
      clearInterval(w.__trialWalk);
      const bodies = trial.map((id) => w.__plazaWorld.bodyOf(`trial-${id}`));
      let gone = 0;
      const stand = () =>
        bodies.forEach((b, i) =>
          Object.assign(b, {
            x: at.x + (i - 1) * apart + Math.sign(step?.[0] ?? 0) * gone,
            y: at.y + Math.sign(step?.[1] ?? 0) * gone,
          }),
        );
      stand();
      if (step?.[0]) for (const b of bodies) b.face = Math.sign(step[0]);
      if (step)
        w.__trialWalk = setInterval(() => {
          gone = (gone + Math.hypot(...step)) % far;
          stand();
        }, 40);
    },
    [[...TRIAL], AT, APART, FAR, step] as const,
  );
  if (!step) await page.waitForTimeout(1500);
}

/** Waits until all three are drawn from that side. */
const seenFrom = (page: Page, view: string, face: number) =>
  expect
    .poll(
      () =>
        page.evaluate(
          ([trial, view, face]) =>
            [...(window as any).__plaza.others.values()].filter(
              (o: any) =>
                trial.includes(o.name) &&
                o.view === view &&
                (!face || Math.sign(o.face) === face) &&
                o.img?.views?.get(view)?.sprite,
            ).length,
          [[...TRIAL] as string[], view, face] as const,
        ),
      { timeout: 60_000, intervals: [100] },
    )
    .toBe(TRIAL.length);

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
    [[...TRIAL] as string[], emote, left] as const,
  );
}
