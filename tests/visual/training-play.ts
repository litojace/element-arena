/** Playing the training match in the page, as a new player would. */
import { expect, type Page } from "@playwright/test";
import {
  TRAINING_STEPS,
  trainingAction,
  wayMove,
  type WayOut,
} from "../../packages/shared/src/training";
import { openGame, openHub, skipTour } from "./helpers";
import { levelOne } from "./new-guest";

/** A new account whose first battle is the training, at the step `from`. It
 *  is opened under the loading curtain; without a room for it (`hosted`) the
 *  Lobby comes instead. */
export async function newAccount(
  page: Page,
  { tour = false, from = 0, hosted = true } = {},
) {
  if (!tour) await skipTour(page);
  if (hosted)
    await page.addInitScript((step) => {
      const at = "/training-room.ts";
      // (Nothing to host on the empty page before the game's.)
      import(/* @vite-ignore */ at).then(
        (room) => room.hostTraining(step),
        () => {},
      );
    }, from);
  await levelOne(page);
  await page.addInitScript(() => {
    const w = window as any;
    w.__accountPatch = { title: null, titleColor: null, ...w.__accountPatch };
    w.__training ??= { result: null, due: true };
  });
}
type How = Parameters<typeof newAccount>[1];
/** The same, in the training from the game's first loading. */
export async function newPlayer(page: Page, how: How = {}) {
  await newAccount(page, how);
  return openGame(page, async () => !!(await lesson(page)));
}
/** One who is shown the Lobby: nothing hosts their training, or it isn't due. */
export async function newOnLobby(page: Page, how: How = {}) {
  await newAccount(page, { hosted: false, ...how });
  return openHub(page);
}
export const hostTraining = (page: Page, from = 0) =>
  page.evaluate(async (step) => {
    // (A name the page serves, not this file's: kept from the bundler.)
    const at = "/training-room.ts";
    (await import(/* @vite-ignore */ at)).hostTraining(step);
  }, from);

/**
 * What a new player must be able to read or reach, and can't: the line over
 * a fighter's name, health or the light to walk to, a button's words behind
 * the line's, the light under a control, the paw on the button's own picture
 * or word. Needs `exposeBattleGame(page, GAME)` first.
 */
export const GAME = "__trainingGame";
export const coveredUp = (page: Page) =>
  page.evaluate((game) => {
    const w = window as any,
      scene = w[game].scene.getScene("arena"),
      view = scene.aimView,
      canvas = document.querySelector("#game")!.getBoundingClientRect(),
      room = w.__rooms.arena.snapshot();
    type Box = { left: number; top: number; right: number; bottom: number };
    const around = (x: number, y: number, [l, t, r, b]: number[]): Box => {
      const unit = view.zoomX * scene.scale.zoom,
        px =
          canvas.left +
          ((x - view.x) * view.zoomX + scene.scale.width / 2) *
            scene.scale.zoom,
        py =
          canvas.top +
          ((y - view.y) * view.zoomY + scene.scale.height / 2) *
            scene.scale.zoom;
      return {
        left: px - l * unit,
        top: py - t * unit,
        right: px + r * unit,
        bottom: py + b * unit,
      };
    };
    const meet = (a: Box, b: Box) =>
      a.left < b.right &&
      b.left < a.right &&
      a.top < b.bottom &&
      b.top < a.bottom;
    /** From (x, y) to the nearest of `el`: a round one is a circle. */
    const away = (x: number, y: number, el: Element) => {
      const b = box(el),
        r = (b.right - b.left) / 2;
      if (getComputedStyle(el).borderRadius.includes("%"))
        return Math.hypot(x - b.left - r, y - (b.top + b.bottom) / 2) - r;
      const dx = Math.max(b.left - x, 0, x - b.right),
        dy = Math.max(b.top - y, 0, y - b.bottom);
      return Math.hypot(dx, dy);
    };
    const box = (el: Element) => el.getBoundingClientRect() as Box;
    const shown = (el: Element) => box(el).right - box(el).left > 2;
    const words = box(document.querySelector(".tg-words")!),
      problems: string[] = [];
    for (const p of room.players)
      if (meet(words, around(p.x, p.y, [60, 95, 60, 25])))
        problems.push(`the line covers ${p.name}`);
    const spot = room.training.spot;
    if (spot) {
      // (Its marks reach past the ring; an orb's may be cut by the edge.)
      const reach = spot.orb ? 1 : 1.3,
        light = around(spot.x, spot.y, Array(4).fill(spot.r * reach));
      if (meet(words, light)) problems.push("the line covers the light");
      if (
        light.left < 0 ||
        light.top < 0 ||
        light.right > innerWidth ||
        light.bottom > innerHeight
      )
        problems.push("the light is off the screen");
      for (const el of document.querySelectorAll(
        ".touch-buttons > button, .joystick, .training-bar > :not(.is-faded)",
      ))
        if (
          shown(el) &&
          away(
            (light.left + light.right) / 2,
            (light.top + light.bottom) / 2,
            el,
          ) <
            (light.right - light.left) / 2
        )
          problems.push(`the light is under ${el.className || el.tagName}`);
    }
    // The match's own orbs: in sight, whatever the line says.
    const gone = document.querySelector(".tg-words.is-away");
    for (const orb of spot?.orb || gone ? [] : (room.orbs ?? []))
      if (meet(words, around(orb.x, orb.y, [20, 20, 20, 20])))
        problems.push("the line covers an orb");
    // The way out of the ice: it, the ice and both controls stay in sight.
    const way = room.training.way;
    if (way) {
      const ice = around(way.ice.x, way.ice.y, Array(4).fill(way.ice.r)),
        mark = document.querySelector(".tg-way canvas")!;
      if (meet(words, ice)) problems.push("the line covers the ice");
      if (meet(words, box(mark))) problems.push("the line covers the landing");
      if (box(mark).right > innerWidth || box(mark).bottom > innerHeight)
        problems.push("the landing is off the screen");
      for (const el of document.querySelectorAll(
        ".joystick, .touch-buttons > .is-taught, #abilities .is-taught",
      )) {
        if (!shown(el)) continue;
        if (meet(words, box(el)))
          problems.push(`the line covers ${el.className}`);
        if (meet(box(mark), box(el)))
          problems.push(`the landing is under ${el.className}`);
      }
    }
    for (const el of document.querySelectorAll(".touch-buttons > button"))
      if (
        shown(el) &&
        meet(words, box(el)) &&
        getComputedStyle(el).opacity !== "0"
      )
        problems.push(`${el.textContent} shows behind the line`);
    const paw = document.querySelector<HTMLElement>(".tg-paw")!,
      slides = paw.dataset.move === "slide",
      // (On the joystick it has a stick to push, no picture to leave clear.)
      lit = slides ? null : document.querySelector(".touch-buttons .is-taught");
    if (paw.dataset.move) {
      // The hand itself, without its arm: round, this far into the picture.
      const at = paw.style.transform.match(/-?[\d.]+/g)!.map(Number),
        size = paw.offsetWidth,
        across = paw.classList.contains("is-left") ? 0.7 : 0.3,
        // The joystick's, at the end of its slide.
        far = (name: string) =>
          slides
            ? parseFloat(getComputedStyle(paw).getPropertyValue(name)) || 0
            : 0,
        hand = {
          x: at[0] + size * across + far("--slide"),
          y: at[1] + size * 0.3 + far("--slide-y"),
        },
        r = size * 0.22;
      if (
        hand.x - r < 0 ||
        hand.x + r > innerWidth ||
        hand.y + r > innerHeight + 2
      )
        problems.push("the paw's hand leaves the screen");
      for (const label of lit?.querySelectorAll("span, b, small") ?? [])
        if (
          shown(label) &&
          label.textContent!.trim() &&
          away(hand.x, hand.y, label) < r
        )
          problems.push(`the paw covers ${label.textContent}`);
      if (
        lit &&
        away(hand.x, hand.y, lit) < r - (box(lit).right - box(lit).left) * 0.1
      )
        problems.push("the paw covers the picture");
    }
    return problems.join("; ");
  }, GAME);

/** Keep the height of every line in each frame from now on, by its place
 *  (beside a control, or under the bar). */
export const watchWraps = (page: Page) =>
  page.evaluate(() => {
    const seen: Record<string, number[]> = ((window as any).__wraps = {});
    const look = () => {
      const guide = document.querySelector(".training-guide"),
        line = guide?.querySelector<HTMLElement>(".tg-words p");
      if (line?.textContent) {
        const beside = guide!.classList.contains("has-target"),
          at = (seen[`${line.textContent} (${beside ? "beside" : "bar"})`] ??=
            []);
        if (!at.includes(line.offsetHeight)) at.push(line.offsetHeight);
      }
      requestAnimationFrame(look);
    };
    look();
  });
/** The lines that took another number of rows while they showed or faded. */
export const wrappedAnew = (page: Page) =>
  page.evaluate(() =>
    Object.entries((window as any).__wraps as Record<string, number[]>)
      .filter(([, heights]) => heights.length > 1)
      .map(([line, heights]) => `${line}: ${heights.join(", ")}`),
  );

/** What the room says of the lesson now. */
export const lesson = (page: Page) =>
  page.evaluate(() => {
    const room = (window as any).__rooms?.arena;
    return room
      ? {
          ...room.snapshot().training,
          phase: room.phase as string,
          stopped: room.stopped as boolean,
          time: room.time as number,
        }
      : undefined;
  });
/** The room's clock stopped for a look (a slow machine takes its time to
 *  check a line that is soon followed by another), and on again. */
export const pauseRoom = (page: Page, on: boolean) =>
  page.evaluate((on) => {
    const room = (window as any).__rooms.arena;
    if (on) room.tick = () => {};
    else delete room.tick;
  }, on);
/** Until step `index` waits for its press, with the picture still. */
export async function untilStop(page: Page, index: number) {
  await expect
    .poll(
      async () => {
        const now = await lesson(page);
        return now && !now.held && now.waiting ? now.step : -1;
      },
      { timeout: 40_000, intervals: [60] },
    )
    .toBe(index);
  await expect(page.locator(".training-guide.is-dim")).toBeVisible();
}
/** The centre of an element, for a finger. */
export async function middle(page: Page, selector: string) {
  const at = (await page.locator(selector).first().boundingBox())!;
  return { x: at.x + at.width / 2, y: at.y + at.height / 2 };
}

/** The loading gone, and the room's time running. */
export async function startTraining(page: Page) {
  await expect(page.locator(".training-bar")).toBeVisible({ timeout: 90_000 });
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 90_000,
  });
  await expect
    .poll(async () => (await lesson(page))?.held, { timeout: 90_000 })
    .toBe(false);
  await expect(page.locator(".training-guide.is-on")).toBeVisible();
}
/** The touch control a step waits for. */
export function controlOf(step: number): string {
  const action = trainingAction(step);
  if (orbStep(step)) return STICK;
  const which =
    action === "basic"
      ? 'data-action="attack"'
      : action === "dash"
        ? 'data-action="dash"'
        : `data-skill="${action?.slice("skill".length)}"`;
  return `#mobile-controls .touch-buttons button[${which}]`;
}
/** Fingers on the glass: the first, unless another is named. */
export async function fingers(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const on = new Map<number, Point>();
  const named = (id: number, at: Point) => ({ ...at, id });
  /** Every finger on the glass, `id` now at `at`. */
  const send = (type: "touchStart" | "touchMove", id: number, at: Point) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: [...on.set(id, at)].map(([id, at]) => named(id, at)),
    });
  return {
    down: (at: Point, id = 1) => send("touchStart", id, at),
    move: (at: Point, id = 1) => send("touchMove", id, at),
    /** This one alone is lifted. */
    up: (id = 1) => {
      const at = on.get(id)!;
      on.delete(id);
      return cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [named(id, at)],
      });
    },
  };
}
type Hand = Awaited<ReturnType<typeof fingers>>;

/** The joystick, slid until the spot is reached. */
export async function walkToTheSpot(page: Page, hand: Hand) {
  const stick = await middle(page, STICK);
  await hand.down(stick);
  // (The light is on the left: the skill buttons cover the court's right.)
  await hand.move({ x: stick.x - 45, y: stick.y });
  await expect
    .poll(async () => (await lesson(page))?.step, { intervals: [60] })
    .toBe(1);
  await hand.up();
}
/** How many of the rival's shots have died on the curtain so far. */
export const blocked = (page: Page) =>
  page.evaluate(
    () => (window as any).__rooms.arena.lesson.blockedShots as number,
  );

const STICK = "#mobile-controls .joystick";
/** The stick's finger beside the one that presses. */
const STICK_FINGER = 2;
/** The stick pushed a way of the lesson's and held there. */
export async function pushStick(page: Page, hand: Hand, way: number) {
  const { from, to } = pushAt(await middle(page, STICK), way);
  await hand.down(from, STICK_FINGER);
  await hand.move(to, STICK_FINGER);
}
const pushAt = (from: Point, way: number) => {
  const { dx, dy } = wayMove(way);
  return { from, to: { x: from.x + dx * 45, y: from.y + dy * 45 } };
};
export const letStickGo = (hand: Hand) => hand.up(STICK_FINGER);
/** The stick pushed and left at a thumb's own speed: nothing waits for the
 *  page between (a slow frame would tame the flick). */
export async function flickStick(page: Page, hand: Hand, way: number) {
  const pushed = pushAt(await middle(page, STICK), way);
  await Promise.all([
    hand.down(pushed.from, STICK_FINGER),
    hand.move(pushed.to, STICK_FINGER),
    letStickGo(hand),
  ]);
}
/** The way the lesson shows out of the ice. */
export const wayShown = async (page: Page): Promise<WayOut> =>
  (await lesson(page))!.way;

/** Is this step a walk to an orb? */
export const orbStep = (step: number) =>
  ["heal", "charge"].includes(TRAINING_STEPS[step]?.id);
/** The orb of a walk lies on the court (and time stands still for the
 *  first). */
export async function untilOrb(page: Page, step: number) {
  if (trainingAction(step)) await untilStop(page, step);
  await expect
    .poll(
      async () => {
        const now = await lesson(page);
        return now?.step === step && !!now.spot?.orb;
      },
      { timeout: 30_000, intervals: [60] },
    )
    .toBe(true);
}
/** The stick held towards the orb until it is taken. */
export async function walkToTheOrb(page: Page, hand: Hand) {
  const stick = await middle(page, STICK),
    wayThere = () =>
      page.evaluate(() => {
        const room = (window as any).__rooms.arena,
          spot = room.snapshot().training?.spot,
          [me] = room.players;
        const far = spot && Math.hypot(spot.x - me.x, spot.y - me.y);
        return spot && { dx: (spot.x - me.x) / far, dy: (spot.y - me.y) / far };
      });
  await hand.down(stick, STICK_FINGER);
  await expect
    .poll(
      async () => {
        const way = await wayThere();
        if (way)
          await hand.move(
            { x: stick.x + way.dx * 45, y: stick.y + way.dy * 45 },
            STICK_FINGER,
          );
        return !way;
      },
      { timeout: 30_000, intervals: [60] },
    )
    .toBe(true);
  await hand.up(STICK_FINGER);
}
/** What a step wants of the player, once it wants it. */
export async function playStep(page: Page, hand: Hand, step: number) {
  if (!orbStep(step)) {
    await untilStop(page, step);
    return pressStep(page, hand, step);
  }
  await untilOrb(page, step);
  await walkToTheOrb(page, hand);
  if (trainingAction(step)) await readFacts(page);
}

/** The orbs' facts are up, with time stopped for them. */
export async function untilFacts(page: Page) {
  await expect(page.locator(".training-facts.is-on")).toBeVisible();
  await expect.poll(async () => (await lesson(page))?.held).toBe(true);
}
const NEXT = "[data-facts-next]";
/** Each fact looked at, then Next pressed: by touch, unless told how. */
export async function readFacts(
  page: Page,
  look: (fact: number) => Promise<void> = async () => {},
  press: () => Promise<void> = () => page.locator(NEXT).tap(),
) {
  await untilFacts(page);
  const pages = page.locator(".tf-page"),
    count = await pages.count();
  for (let fact = 0; fact < count; fact++) {
    await expect(pages.nth(fact)).toHaveClass(/is-on/);
    await look(fact);
    // (A press too soon after the last is taken for a hammering thumb.)
    await page.waitForTimeout(750);
    await press();
  }
  await expect(page.locator(".training-facts")).toHaveCount(0);
  await expect.poll(async () => (await lesson(page))?.held).toBe(false);
}
/** What is wrong with the panel of facts: off the screen, over Skip, words
 *  cut or out of their page, a button too small for a thumb. */
export const factsProblems = (page: Page) =>
  page.evaluate(() => {
    const box = (s: string) =>
      document.querySelector(s)!.getBoundingClientRect();
    const panel = box(".tf-panel"),
      bar = box(".training-bar"),
      next = box("[data-facts-next]"),
      fact = document.querySelector(".tf-page.is-on")!,
      problems: string[] = [];
    if (panel.left < 8 || panel.right > innerWidth - 8)
      problems.push("the panel is too wide");
    if (panel.bottom > innerHeight - 4) problems.push("the panel is too tall");
    if (panel.top < bar.bottom) problems.push("the panel lies under Skip");
    if (next.height < 44) problems.push(`Next is ${next.height} px tall`);
    const words = fact.querySelector(".tf-words")!.getBoundingClientRect(),
      art = fact.querySelector(".tf-art")!.getBoundingClientRect();
    if (art.right > words.left) problems.push("the picture meets the words");
    for (const el of fact.querySelectorAll<HTMLElement>(".tf-words > *"))
      if (
        el.scrollWidth > el.clientWidth + 1 &&
        getComputedStyle(el).display !== "inline"
      )
        problems.push(`too wide: ${el.textContent}`);
    if (words.bottom > next.top) problems.push("the words meet Next");
    return problems.join("; ");
  });

/** The lit control of `step`, pressed until the next step comes: the basic
 *  attack is held, the rest are tapped. */
export async function pressStep(
  page: Page,
  hand: Hand,
  step: number,
  /** Looks at what the press did, before the next step. */
  then: () => Promise<void> = async () => {},
) {
  const dashes = trainingAction(step) === "dash";
  if (dashes) {
    await pushStick(page, hand, (await wayShown(page)).dir);
    await expect(page.locator('.tg-paw[data-move="tap"]')).toBeVisible();
  }
  await hand.down(await middle(page, controlOf(step)));
  if (step > 1) await hand.up();
  // (Both thumbs at once, as a hurried player lifts them.)
  if (dashes) await letStickGo(hand);
  await then();
  await expect
    .poll(async () => (await lesson(page))?.step, { timeout: 30_000 })
    .toBeGreaterThan(step);
  if (step === 1) await hand.up();
}
/** A thumb that goes on hammering as the results come up: four quick presses
 *  of `button` in the very frame it shows, however slow this machine is. */
export const hammerWhenItShows = (page: Page, button: string) =>
  page.evaluate((button) => {
    const w = window as any;
    w.__hammered = 0;
    const look = () => {
      const at = document.querySelector<HTMLElement>(button);
      if (!at) return void requestAnimationFrame(look);
      for (let tap = 0; tap < 4; tap++) {
        at.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
        at.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
        w.__hammered++;
      }
    };
    look();
  }, button);
/** The fight is over. */
export const finished = (page: Page) =>
  expect
    .poll(async () => (await lesson(page))?.phase, { timeout: 60_000 })
    .toBe("finished");

interface Point {
  x: number;
  y: number;
}
