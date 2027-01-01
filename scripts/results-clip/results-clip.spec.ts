/**
 * The results screen as a film, each end with each champion asked for
 * (README.md beside this file). The page's clock only moves by our steps, and
 * its chance is seeded, so two builds are filmed alike.
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { film } from "../facing-clip/film";
import { FPS, VIEW } from "../facing-clip/options";
import { ENDS, NO_INSET, playOut } from "../results-2-0/ends";
import { pauseClock } from "../../tests/visual/paused-clock";
import type { CharacterId } from "../../packages/shared/src/index";

const env = process.env,
  list = (value: string) => value.split(",").filter(Boolean),
  OUT = resolve(env.OUT ?? "results-clip"),
  /** Where in the ending the film starts (s): what comes before isn't shot. */
  START = Number(env.START ?? 0),
  SECONDS = Number(env.SECONDS ?? 12),
  SKIN = env.SKIN,
  STAGE = Number(env.STAGE ?? 1);

/** Not an end: the 4 s between two rounds, which you won. */
const BREAK = {
  ...ENDS.find((e) => e.name === "duel-win")!,
  name: "round-break",
  unsaved: true,
  end: `s.phase = "intermission"; s.roundWinner = "me"; s.roundWinnerTeam = 0; s.remaining = 4;`,
};

/** Seeded, so a blink or a spark falls on the same frame in every film. */
const seedChance = (page: Page) =>
  page.addInitScript(() => {
    let s = 0x5eed;
    Math.random = () =>
      (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  });

for (const name of list(env.ENDS ?? "duel-win,duel-loss"))
  for (const hero of list(env.HEROES ?? "voltkit") as CharacterId[])
    test(`${name} ${hero}`, async ({ browser }) => {
      const end = [...ENDS, BREAK].find((e) => e.name === name)!;
      const context = await browser.newContext({
        viewport: VIEW,
        deviceScaleFactor: Number(env.SCALE ?? 2),
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
      await seedChance(page);
      await page.clock.install();
      await playOut(
        page,
        {
          ...end,
          seats: `s.players.find((p) => p.id === "me").character = "${hero}"; ${end.seats ?? ""}`,
        },
        {
          inset: NO_INSET,
          lang: "vi",
          victory: env.VICTORY,
          skins: SKIN ? { [hero]: { skin: SKIN, stage: STAGE } } : undefined,
          beforeEnd: (page) => pauseClock(page),
        },
      );
      const frames = join(OUT, `${name}-${hero}-frames`);
      rmSync(frames, { recursive: true, force: true });
      mkdirSync(frames, { recursive: true });
      if (START) await page.clock.runFor(START * 1000);
      for (let f = 0; f < SECONDS * FPS; f++) {
        await page.clock.runFor(1000 / FPS);
        await page.screenshot({
          path: join(frames, `${String(f).padStart(4, "0")}.jpg`),
          animations: "allow",
          type: "jpeg",
          quality: 92,
        });
      }
      film(frames, join(OUT, `${name}-${hero}.mp4`));
      await context.close();
    });
