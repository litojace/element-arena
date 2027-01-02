import { expect, test, type Page } from "@playwright/test";
import { EFFECT_BOXES } from "../../apps/client/src/skins/effect-boxes";
import { ownScene } from "../../apps/client/src/skins/own-scene";
import { SIGNATURE_VICTORIES } from "../../apps/client/src/skins/signature/index";
import { CHARACTERS } from "../../packages/shared/src/index";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { wornEffects } from "../../scripts/effect-spread/measure";
import { openLobby, settle } from "./helpers";
import { shopServer } from "./shop-server";
import {
  cutEdges,
  drawEveryMoment,
  readInk,
  watchInk,
  type StageInk,
} from "./stage-ink";
import { setInsets } from "./ui-measure";

// Owner, 1 Jan 2027: an entrance or a victory in the Shop's preview stood on
// the panel's bottom edge with half the panel empty over it, its feet and its
// floor under a band of color. Each one is shown whole, in the middle of the
// room its stage has free (shop-stage/camera.ts).

/** How far the middle of what shows, moments aside, may be from the free room's (a share of
 *  it): what a scene throws loose isn't framed. */
const OFF_CENTER = 0.08;
/** What comes this near the edge can't go nearer (a share of the room). */
const AT_EDGE = 0.05;
/** Ink on an edge in one piece longer than this share of it is a thing cut,
 *  not a loose spark. */
const LOOSE = 0.05;
/** The least size of the fighter in the largest scene, of its size at rest:
 *  on a phone, which gives a scene the whole panel, and in a desktop's own
 *  stage. */
const LEAST_FIGHTER = { phone: 0.65, desktop: 0.45 };

const SIZES = [
  { width: 667, height: 375, all: true },
  { width: 844, height: 390 },
  { width: 852, height: 393, island: true },
  { width: 1440, height: 900 },
  // Low's and Reduce motion's one still moment.
  { width: 844, height: 390, level: "low" },
  { width: 844, height: 390, level: "calm" },
] as const;
type Slot = "entrance" | "victory";

/** The effects that ask most of a stage: the farthest one each way, and the
 *  smallest. SWEEP_ALL=1 plays every one at every size (about 25 minutes). */
function extremes(ids: readonly string[]) {
  const most = (by: (b: (typeof EFFECT_BOXES)[string]) => number) =>
    ids.reduce((a, b) => (by(EFFECT_BOXES[b]) > by(EFFECT_BOXES[a]) ? b : a));
  return new Set([
    most((b) => b.left + b.right),
    most((b) => b.up),
    most((b) => b.down),
    most((b) => b.left - b.right),
    most((b) => b.right - b.left),
    most((b) => -b.left - b.right - b.up),
  ]);
}

function problems(
  id: string,
  rest: number,
  seen: StageInk,
  touch: boolean,
  still: boolean,
) {
  const { ink, held, free, unit, frames } = seen,
    cut = cutEdges(seen, LOOSE),
    least = LEAST_FIGHTER[touch ? "phone" : "desktop"],
    wrong: string[] = [];
  if (frames < (still ? 1 : 10)) return [`${id}: only ${frames} frames seen`];
  const wide = free.right - free.left,
    tall = free.bottom - free.top,
    dx = (held.left + held.right - free.left - free.right) / 2,
    dy = (held.top + held.bottom - free.top - free.bottom) / 2,
    // A moment that reaches the edge keeps what lasts from the middle.
    off = (by: number, room: number, air: number) =>
      Math.abs(by) > room * OFF_CENTER && air > room * AT_EDGE;
  if (cut.length) wrong.push(`ink on the ${cut} edge`);
  if (ink.left < free.left || ink.right > free.right)
    wrong.push(
      `${Math.round(free.left - ink.left)} px past the left, ${Math.round(ink.right - free.right)} past the right`,
    );
  if (ink.bottom > free.bottom)
    wrong.push(`${Math.round(ink.bottom - free.bottom)} px under the foot`);
  if (ink.top < free.top)
    wrong.push(`${Math.round(free.top - ink.top)} px over the top`);
  // (One moment of a scene isn't all of it: its middle is elsewhere.)
  if (
    !still &&
    (off(dx, wide, dx < 0 ? free.right - ink.right : ink.left - free.left) ||
      off(dy, tall, dy < 0 ? free.bottom - ink.bottom : ink.top - free.top))
  )
    wrong.push(`${Math.round(dx)}, ${Math.round(dy)} px off the middle`);
  if (unit[1] - unit[0] > 0.005 * unit[0])
    wrong.push(`the camera moved: ${unit}`);
  if (unit[0] < rest * least)
    wrong.push(`the fighter at ${(unit[0] / rest).toFixed(2)} of its size`);
  if (process.env.SWEEP_LOG)
    console.log(
      [
        id,
        touch ? (seen.wide ? "wide" : "own") : "",
        `dx ${Math.round(dx)} dy ${Math.round(dy)}`,
        `size ${(unit[0] / rest).toFixed(2)}`,
        wrong.join("; "),
      ].join(" | "),
    );
  return wrong.map((w) => `${id}: ${w}`);
}

const unitNow = (page: Page) =>
  page.evaluate(() => {
    const live = document.querySelector<HTMLElement>(".shop-live-stage")!,
      box = live.querySelector(".stage-light")!.getAttribute("viewBox")!;
    return live.offsetWidth / Number(box.split(" ")[2]);
  });

type Size = (typeof SIZES)[number];
const touchOf = (size: Size) => size.height <= 500,
  levelOf = (size: Size) => ("level" in size ? size.level : undefined),
  tap = (page: Page, selector: string) =>
    page.locator(selector).first().click();

/** Opens the Wardrobe on `fighter` with `owned` in it, and watches its stage.
 *  Returns what plays next, judged: nothing wrong, an empty list. */
async function openStage(
  page: Page,
  size: Size,
  fighter: string,
  owned: string[],
) {
  const level = levelOf(size);
  await drawEveryMoment(page);
  await page.addInitScript(
    (fighter) => ((window as any).__savedFighter = fighter),
    fighter,
  );
  await shopServer(page, {
    owned,
    raids: { cosmetics: owned },
    loadout: {},
  } as never);
  if (level === "calm") await page.emulateMedia({ reducedMotion: "reduce" });
  if (level === "low")
    await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  await openLobby(page);
  if ("island" in size)
    await setInsets(page, { top: 0, right: 59, bottom: 21, left: 59 });
  await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
  const live = page.locator(".fit-stage .shop-live-stage");
  // (Low shows a still picture.)
  await expect(live).toHaveClass(/is-ready|is-still/, { timeout: 40_000 });
  await settle(page);
  const rest = await unitNow(page);
  await watchInk(page);
  /** Waits until the scene now on has played, and judges it. */
  const judge = async (id: string) => {
    await page.waitForFunction(() => {
      const live = document.querySelector<HTMLElement>(
        ".fit-room .shop-live-stage",
      )!;
      return (
        live.dataset.previewAction === "idle" ||
        Number(live.dataset.animationTime) > 3300
      );
    });
    const wrong = problems(
      id,
      rest,
      await readInk(page),
      touchOf(size),
      !!level,
    );
    await expect(page.locator(".fit-room")).not.toHaveAttribute(
      "data-wide-stage",
      /./,
    );
    return wrong;
  };
  return { live, judge };
}

for (const size of SIZES)
  for (const slot of ["entrance", "victory"] as Slot[]) {
    const touch = touchOf(size),
      level = levelOf(size),
      all = "all" in size || (!level && !!process.env.SWEEP_ALL);
    test.describe(`${size.width}×${size.height}${level ? ` ${level}` : ""}`, () => {
      test.use({
        viewport: { width: size.width, height: size.height },
        isMobile: touch,
        hasTouch: touch,
      });
      test.setTimeout(900_000);

      // One of Voltkit's skins for each scene a skin brings of its own.
      const skinOf = new Map(
          CHAMPION_SKINS.filter((s) => s.champion === "voltkit").flatMap(
            ({ id }) => {
              const own = ownScene(slot, id);
              return own ? [[own.id as string, id] as const] : [];
            },
          ),
        ),
        worn = wornEffects(slot),
        pick = (ids: string[]) =>
          all ? ids : ids.filter((id) => extremes(ids).has(id));

      test(`every ${slot} plays whole, in the middle of its stage`, async ({
        page,
      }) => {
        const skins = pick([...skinOf.keys()]).map((id) => skinOf.get(id)!),
          items = pick([...worn]);
        const { live, judge } = await openStage(page, size, "voltkit", [
            ...skins,
            ...items,
          ]),
          wrong: string[] = [];
        // (Its own skin last: its scene plays where none is worn.)
        await tap(page, `[data-fit-slot="${slot}"]`);
        for (const id of items) {
          await tap(page, `.fit-room [data-ui-item="${id}"]`);
          await readInk(page);
          wrong.push(...(await judge(id)));
        }
        if (skins.length) {
          await tap(page, '.fit-room [data-ui-item="none"]');
          for (const [id, skin] of skinOf) {
            if (!skins.includes(skin)) continue;
            await tap(page, '[data-fit-slot="champion"]');
            await tap(page, `.fit-room [data-ui-item="${skin}"]`);
            await expect(live).toHaveClass(/is-ready|is-still/);
            await expect(live).not.toHaveAttribute("aria-busy", "true");
            await readInk(page);
            await tap(page, `[data-fit-play="${slot}"]`);
            wrong.push(...(await judge(id)));
          }
        }
        expect(wrong).toEqual([]);
      });
    });
  }

// Every champion's own two moves, and the victory that lifts its winner in
// their place. Cindrake's flame was cut as it leapt (1 Jan 2027): only
// Voltkit's moves had been played.
const LIFTING = Object.keys(SIGNATURE_VICTORIES).filter(
  (id) => SIGNATURE_VICTORIES[id]!.lift,
);
for (const size of SIZES.filter(
  (size) => "island" in size || size.width === 1440,
))
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: touchOf(size),
      hasTouch: touchOf(size),
    });
    test.setTimeout(180_000);

    for (const champion of Object.keys(CHARACTERS))
      test(`${champion}'s own moves play whole`, async ({ page }) => {
        const { judge } = await openStage(page, size, champion, LIFTING),
          wrong: string[] = [];
        for (const slot of ["entrance", "victory"]) {
          await tap(page, `[data-fit-play="${slot}"]`);
          await page.waitForFunction(
            () =>
              document.querySelector<HTMLElement>(".fit-room .shop-live-stage")!
                .dataset.previewAction !== "idle",
          );
          await readInk(page);
          wrong.push(...(await judge(slot)));
        }
        await tap(page, '[data-fit-slot="victory"]');
        for (const id of LIFTING) {
          await tap(page, `.fit-room [data-ui-item="${id}"]`);
          await readInk(page);
          wrong.push(...(await judge(id)));
        }
        expect(wrong).toEqual([]);
      });
  });
