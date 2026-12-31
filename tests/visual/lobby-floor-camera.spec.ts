import { expect, test, type Page } from "@playwright/test";
import { DEN_IDS, type DenId } from "../../packages/shared/src/lobby-dens";
import { DEN_BOUNDS } from "../../apps/client/src/lobby-dens/camera";
import {
  DEN_SCREENS,
  openLobbyAt,
  partyOf,
  screenName,
  showDenNow,
  stageNow,
  standsStill,
  type Rect,
} from "./den-stage";
import { askReducedMotion, snap } from "./helpers";

// The den's camera (lobby-dens/camera.ts, docs/lobby-dens.md "The camera"):
// the middle of the den's rug lies under the middle of the party's feet, one
// fighter to four, on every screen (owner, 26 Dec: "tướng luôn được canh
// đứng giữa tấm thảm giữa nhà"), and glides there as friends come and go. No
// fighter stands on a prop (owner, 6 Dec: Pal stood on the beanbag, Bo's
// feet on the wainscot), and no screen sees past the drawing.

/** How far off the rug's middle the feet may stand, in drawing units. */
const TOLERANCE = 3;
/** The feet stand this far in front of every prop's foot. */
const IN_FRONT = 60;
/**
 * The widest phones spread four fighters so far that an arm covers part of
 * a prop well behind it (the Locker Room's cone). Everywhere else every
 * body is clear of the props.
 */
const SPREADS_WIDE = [844, 915, 932, 960];
/** How much of its width `a` shares with `b`. */
const shared = (a: Rect, b: Rect) => Math.min(a.r, b.r) - Math.max(a.l, b.l);

/** The party stands on the middle of the rug, in a room drawn to its edges. */
async function standsOnTheRug(page: Page, count: number, where: string) {
  const wide = SPREADS_WIDE.includes(page.viewportSize()!.width);
  const m = await stageNow(page);
  expect(m.fighters.length, `${where}: fighters on the stage`).toBe(count);
  expect(m.rug, `${where}: no .den-rug drawn`).not.toBeNull();
  const rug = m.rug!,
    scale = (m.seen.r - m.seen.l) / (m.stage.r - m.stage.l);
  const xs = m.fighters.map((f) => f.x),
    ys = m.fighters.map((f) => f.y);
  const off = {
    x: ((Math.min(...xs) + Math.max(...xs)) / 2 - (rug.l + rug.r) / 2) * scale,
    y: ((Math.min(...ys) + Math.max(...ys)) / 2 - (rug.t + rug.b) / 2) * scale,
  };
  expect(Math.abs(off.x), `${where}: ${off.x} across`).toBeLessThan(TOLERANCE);
  expect(Math.abs(off.y), `${where}: ${off.y} in depth`).toBeLessThan(
    TOLERANCE,
  );
  // No band of empty field at an edge.
  expect(m.seen.l, `${where}: left edge`).toBeGreaterThan(DEN_BOUNDS.x0 - 1);
  expect(m.seen.r, `${where}: right edge`).toBeLessThan(DEN_BOUNDS.x1 + 1);
  expect(m.seen.t, `${where}: top edge`).toBeGreaterThan(DEN_BOUNDS.y0 - 1);
  expect(m.seen.b, `${where}: bottom edge`).toBeLessThan(DEN_BOUNDS.y1 + 1);
  expect(m.props.length, `${where}: no props drawn`).toBeGreaterThan(0);
  for (const f of m.fighters) {
    expect(f.onRug, `${where}: ${f.id} off the rug`).toBe(true);
    for (const p of m.props) {
      expect(
        (f.body.b - p.b) * scale,
        `${where}: ${f.id} on a prop`,
      ).toBeGreaterThan(IN_FRONT);
      if (!wide)
        expect(
          shared(f.body, p),
          `${where}: ${f.id} hides a prop`,
        ).toBeLessThan(1);
    }
  }
}

for (const size of DEN_SCREENS)
  test(`the party stands on the middle of every den's rug (${screenName(size)})`, async ({
    browser,
  }, info) => {
    test.setTimeout(150_000);
    const { context, page, errors } = await openLobbyAt(browser, size);
    try {
      for (const count of [1, 2, 3, 4]) {
        await partyOf(page, count);
        for (const den of DEN_IDS) {
          await showDenNow(page, den);
          await standsStill(page);
          await standsOnTheRug(page, count, `${den}, ${count}`);
        }
        await showDenNow(page, "club");
        await snap(
          page,
          info,
          `floor-camera-p${count}-${screenName(size).replace(" ", "-")}`,
        );
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

/**
 * Hold the camera's next move at its start: the page pauses the drawing's
 * transform transition as soon as the camera is aimed. Asked for from the
 * test instead, the 620 ms move could be over before a slow machine answered.
 */
const holdMove = (page: Page) =>
  page.evaluate(() => {
    delete (window as any).__cameraMove;
    const den = document.querySelector("#lobby-den")!;
    const watch = new MutationObserver(() => {
      const move = den
        .querySelector(":scope > svg")
        ?.getAnimations()
        .find((a) => (a as CSSTransition).transitionProperty === "transform");
      if (!move) return;
      move.pause();
      (window as any).__cameraMove = move;
      watch.disconnect();
    });
    watch.observe(den, {
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class"],
    });
  });

type Camera = { z: number; dx: number; dy: number };
/** The camera on the screen now. */
const cameraNow = (page: Page): Promise<Camera> =>
  page.locator("#lobby-den > svg").evaluate((el) => {
    const m = new DOMMatrix(getComputedStyle(el).transform);
    return { z: m.a, dx: m.e, dy: m.f };
  });
/** The camera at the start, the middle and the end of the held move. */
async function stepMove(page: Page): Promise<Camera[]> {
  await expect
    .poll(() => page.evaluate(() => "__cameraMove" in window), {
      message: "no transition moves the room",
    })
    .toBe(true);
  return page.evaluate(() => {
    const move = (window as any).__cameraMove as CSSTransition;
    const svg = (move.effect as KeyframeEffect).target!;
    const length = Number(move.effect!.getComputedTiming().duration);
    const cameras = [0, length / 2, length - 1].map((at) => {
      move.currentTime = at;
      const m = new DOMMatrix(getComputedStyle(svg).transform);
      return { z: m.a, dx: m.e, dy: m.f };
    });
    move.finish();
    return cameras;
  });
}
const expectSame = (a: Camera, b: Camera, what: string) => {
  expect(Math.abs(a.z - b.z), `${what}: scale`).toBeLessThan(0.004);
  expect(Math.abs(a.dx - b.dx), `${what}: across`).toBeLessThan(1);
  expect(Math.abs(a.dy - b.dy), `${what}: depth`).toBeLessThan(1);
};
/** The drawing's transform transitions running now. */
const movesNow = (page: Page) =>
  page.locator("#lobby-den > svg").evaluate((el) => el.getAnimations().length);

test("the camera glides from where it stands as friends join and leave, and Reduce motion snaps", async ({
  browser,
}) => {
  const { context, page } = await openLobbyAt(browser, DEN_SCREENS[1]);
  try {
    await standsStill(page);
    const alone = await cameraNow(page);
    for (const count of [4, 1]) {
      const start = await cameraNow(page);
      await holdMove(page);
      await partyOf(page, count);
      const [from, between, to] = await stepMove(page);
      expectSame(from, start, `to ${count}, the first frame`);
      const [low, high] = [from.z, to.z].sort();
      expect(between.z).toBeGreaterThan(low);
      expect(between.z).toBeLessThan(high);
      await standsStill(page);
      expectSame(await cameraNow(page), to, `to ${count}, the end`);
    }
    // Alone again, the room is back where it was.
    expectSame(await cameraNow(page), alone, "alone again");
    // Reduce motion: no move, the room is where it goes at once.
    await askReducedMotion(page, true);
    await partyOf(page, 2);
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => done(0))),
    );
    expect(await movesNow(page)).toBe(0);
    await standsOnTheRug(page, 2, "Reduce motion, 2");
  } finally {
    await context.close();
  }
});

test("another den or a turned phone is aimed at once, with no move", async ({
  browser,
}) => {
  const { context, page } = await openLobbyAt(browser, DEN_SCREENS[2]);
  try {
    await partyOf(page, 3);
    await standsStill(page);
    for (const den of ["dojo", "club"] as DenId[]) {
      await showDenNow(page, den);
      expect(await movesNow(page), `${den}: a move runs`).toBe(0);
      await standsOnTheRug(page, 3, `${den}, just shown`);
    }
    await page.setViewportSize({ width: 932, height: 430 });
    // Laid out for the new size (the stage's own box), then measured.
    await page.waitForFunction(
      () => document.getElementById("lobby-den")!.offsetWidth === 932,
    );
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => done(0))),
    );
    expect(await movesNow(page), "turned: a move runs").toBe(0);
    await standsStill(page);
    await standsOnTheRug(page, 3, "turned");
  } finally {
    await context.close();
  }
});

test("the Lobby opens with the camera already in place", async ({
  browser,
}) => {
  const { context, page } = await openLobbyAt(browser, DEN_SCREENS[1], "club", {
    // Every camera painted while the Lobby shows, from its first frame.
    async before(page) {
      await page.addInitScript(() => {
        const painted: string[] = ((window as any).__painted = []);
        const { port1, port2 } = new MessageChannel();
        port1.onmessage = () => {
          const svg = document.querySelector("#lobby-den > svg");
          const party = document.querySelector<HTMLElement>(".lobby-party");
          if (svg && party?.offsetWidth) {
            const now = getComputedStyle(svg).transform;
            if (painted[painted.length - 1] !== now) painted.push(now);
          }
        };
        // A frame's message runs after that frame is laid out and painted.
        const each = () => {
          port2.postMessage(0);
          requestAnimationFrame(each);
        };
        requestAnimationFrame(each);
      });
    },
  });
  try {
    await standsStill(page);
    const painted = await page.evaluate(
      () => (window as any).__painted as string[],
    );
    expect(painted, "the room jumped as the Lobby opened").toHaveLength(1);
  } finally {
    await context.close();
  }
});
