/**
 * One of the Reel's shots open in the real client, on a stopped clock, up
 * to its first frame: shared by record.spec.ts (the films) and
 * poster.spec.ts (the cover's and the story's pictures).
 */
import type { Browser, Page } from "@playwright/test";
import { RULES } from "@arena/shared";
import { steerCamera } from "../../app-store/preview/battles";
import { freezeClock, step } from "../../app-store/preview/film";
import {
  castUltimate,
  onPage,
  openMatch,
  seat,
  startPhase,
} from "../../effect-sheets/stage";
import type { PAGE, Shot } from "./plan";

/** Frames run before the first filmed one, for the camera and poses to settle. */
const WARM = 20;
/** The effects alone: a name, a health bar or the arrow to a foe off screen would stand over some. */
const EFFECTS_ALONE = `.player-nameplate, .enemy-bearing { visibility: hidden !important; }`;

async function begin(page: Page, { start }: Shot) {
  if (start === "ultimate") await castUltimate(page);
  if (start === "entrance") await startPhase(page, "countdown");
  // The first fighter's side wins the round, as the server ends one, so the
  // game plays the win's own sound too.
  if (start === "victory")
    await page.evaluate(() => (window as any).__arena.endRound(0));
}

/** Puts the first fighter `from` left of where the shot has it stand. */
const stepBack = (page: Page, from: number) =>
  page.evaluate((from) => {
    (window as any).__arena.players[0].x -= from;
  }, from);

/** One tick's input for a walk in from the left: right until its glide to a
 *  stop ends at `x`, then still, turned to the camera. */
const walkTo = (page: Page, x: number, pace: number) =>
  page.evaluate(
    async ({ x, pace, brake }) => {
      const a = (window as any).__arena;
      const { blankInput } = await import("/rooms.ts" as string);
      const p = a.players[0];
      const there = p.x + p.vx / brake >= x;
      a.submit(p, {
        ...blankInput(),
        seq: p.ack + 1,
        dx: there ? 0 : pace,
        aimX: there ? p.x : p.x + 200,
        aimY: there ? p.y + 200 : p.y,
      });
    },
    { x, pace, brake: RULES.acceleration },
  );

/** `tick(page, f)` sets off the shot's effect on its own frame, then runs the arena's tick; `step` (film.ts) draws it. */
export async function openShot(
  browser: Browser,
  shot: Shot,
  view: typeof PAGE,
) {
  const page = await openMatch(browser, {
    view,
    prepare: (p) => steerCamera(p),
  });
  await page.addStyleTag({ content: EFFECTS_ALONE });
  await seat(page, shot.seats, { court: shot.court, at: shot.at });
  // The world height the game's own camera shows on this page.
  const own = view.height / (await onPage(page, "me")).unitY;
  await page.evaluate((cam) => void ((window as any).__previewCam = cam), {
    x: shot.at[0] + shot.shift.x,
    y: shot.at[1] + shot.shift.y,
    z: own / shot.height,
  });
  await freezeClock(page);
  const { walkIn } = shot;
  if (walkIn) await stepBack(page, walkIn.from);
  const tick = async (p: Page, f: number) => {
    if (walkIn && f >= 0) await walkTo(p, shot.at[0], walkIn.pace);
    if (f === shot.startAt) await begin(p, shot);
    await p.evaluate(() => (window as any).__tick());
  };
  for (let f = -WARM; f < 0; f++) {
    await tick(page, f);
    await step(page);
  }
  return { page, tick };
}
