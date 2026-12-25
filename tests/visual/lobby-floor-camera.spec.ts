import { expect, test, type Page } from "@playwright/test";
import { askReducedMotion, openLobby, settle, skipTour, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

// The den's camera (lobby-dens/camera.ts, docs/lobby-dens.md "The camera"):
// when friends join, the fighters shrink to share the stage and the camera
// dollies back, so the room shrinks with them and more of it shows. Every
// party stands on the floor, in front of the wall and of what stands at it,
// and no fighter stands on a prop (owner, 6 Dec: Pal stood on the beanbag,
// Bo's feet on the wainscot).
const SIZES = [
  { width: 667, height: 375, island: false },
  { width: 844, height: 390, island: false },
  { width: 852, height: 393, island: true },
  { width: 1440, height: 900, island: false },
];
const DENS = [
  "club",
  "locker",
  "tree",
  "dojo",
  "beach",
  "cabin",
  "roof",
  "space",
];
const ME = "11111111-1111-4111-8111-111111111111";
const LEAD = "44444444-4444-4444-8444-444444444444";
const MEMBERS = [
  { id: LEAD, name: "Leader", character: "tidefin" },
  { id: ME, name: "tester", character: "voltkit" },
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Pal",
    character: "pyranda",
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    name: "Bo",
    character: "lumoth",
  },
];

async function open(
  browser: import("@playwright/test").Browser,
  size: (typeof SIZES)[number],
  den: string,
) {
  const phone = size.width < 1000;
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: phone,
    hasTouch: phone,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript((den) => {
    (window as any).__dens = { den, owned: ["cabin", "roof", "space"] };
  }, den);
  const errors = await openLobby(page);
  if (size.island) await setInsets(page, ISLAND);
  await expect
    .poll(() =>
      page.evaluate(
        () => document.querySelector<HTMLElement>("#lobby-den")?.dataset.den,
      ),
    )
    .toBe(den);
  return { context, page, errors };
}

/** A party of `count` in the leader's den (alone: nobody else). */
async function party(page: Page, count: number, den = "club") {
  if (count < 2) {
    await page.evaluate(() => (window as any).__sock.fire("party", null));
    return;
  }
  await page.evaluate(
    ([members, leader]) =>
      (window as any).__sock.fire("party", {
        code: "PARTY9",
        leader,
        members,
      }),
    [
      MEMBERS.slice(0, count).map((m) => (m.id === LEAD ? { ...m, den } : m)),
      LEAD,
    ] as const,
  );
  await expect(page.locator("#lobby-party-bar")).toContainText(`${count}/4`);
}

/** The camera and the glide at rest (the den's endless loops aside). */
async function still(page: Page) {
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => {
      const target = (a.effect as KeyframeEffect | null)?.target;
      return (
        a.playState !== "running" ||
        a.effect?.getTiming().iterations === Infinity ||
        !target?.closest(".lobby-party, #lobby-den")
      );
    }),
  );
  await settle(page);
}

type Rect = { l: number; t: number; r: number; b: number };
/** Every fighter's feet in the den's drawing, and what they overlap. */
const measure = (page: Page) =>
  page.evaluate(() => {
    const box = document.getElementById("lobby-den")!;
    const svg = box.querySelector(":scope > svg") as SVGSVGElement;
    const toDrawing = svg.getScreenCTM()!.inverse();
    const at = (x: number, y: number) =>
      new DOMPoint(x, y).matrixTransform(toDrawing);
    const members = [
      ...document.querySelectorAll<HTMLElement>(
        ".lobby-party > :is(.lobby-fighter, [id^='lobby-slot-']):not([hidden])",
      ),
    ].filter((el) => el.querySelector(".lobby-floor, .lobby-podium"));
    const fighters = members.map((el) => {
      const frame = el.getBoundingClientRect();
      const shadow = el
        .querySelector(".lobby-floor, .lobby-podium")!
        .getBoundingClientRect();
      const feet = shadow.top + shadow.height / 2;
      const body: Rect = {
        l: frame.left + frame.width * 0.12,
        r: frame.right - frame.width * 0.12,
        t: frame.top,
        b: feet,
      };
      const foot = at(shadow.left + shadow.width / 2, feet);
      // On the den's rug (owner, 6 Dec: the lineup stands on the rug).
      const onRug = [
        // The whole den: still shapes in front of a moving piece are drawn
        // in its plane (docs/lobby-dens.md, "Moving pieces, composited").
        ...box.querySelectorAll<SVGGeometryElement>(".den-rug"),
      ].some((rug) => {
        const local = new DOMPoint(
          shadow.left + shadow.width / 2,
          feet,
        ).matrixTransform(rug.getScreenCTM()!.inverse());
        return rug.isPointInFill(new DOMPoint(local.x, local.y));
      });
      return { id: el.id, feet: foot.y, onRug, body };
    });
    const props = [...box.querySelectorAll(".den-prop")].map((p) => {
      const r = p.getBoundingClientRect();
      return { l: r.left, t: r.top, r: r.right, b: r.bottom };
    });
    const transform = getComputedStyle(svg).transform;
    return { fighters, props, transform };
  });
const overlaps = (a: Rect, b: Rect) =>
  a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;

for (const size of SIZES)
  test(`every party stands on the den's floor, clear of its props (${size.width}x${size.height}${size.island ? " island" : ""})`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await open(browser, size, "club");
    try {
      for (const count of [1, 2, 3, 4]) {
        await party(page, count);
        await still(page);
        await snap(
          page,
          info,
          `floor-camera-p${count}-${size.width}x${size.height}${size.island ? "-island" : ""}`,
        );
        const m = await measure(page);
        // Alone the den stands as drawn; with friends the camera pulls back.
        if (count === 1) expect(m.transform).toBe("none");
        else expect(m.transform).toMatch(/^matrix\(0\.[89]/);
        for (const f of m.fighters)
          expect(f.onRug, `${f.id} off the rug at ${count}`).toBe(true);
        if (count < 2) continue;
        for (const f of m.fighters) {
          // On the floor: in front of the wall (460) and of every prop's
          // foot (500 at most), short of the floor's end.
          expect(f.feet, `${f.id} at ${count}`).toBeGreaterThan(560);
          expect(f.feet, `${f.id} at ${count}`).toBeLessThan(700);
          for (const p of m.props)
            expect(
              overlaps(f.body, p),
              `${f.id} stands on a prop at ${count}`,
            ).toBe(false);
        }
      }
      // Leaving the party brings the camera back to the drawing as it was.
      await party(page, 1);
      await still(page);
      expect((await measure(page)).transform).toBe("none");
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// One test per den: each opens the whole Lobby in its own context, and the
// eight together took 60 to 84 s of the suite's 90 s on CI, by the runner
// (main's full runs, 19 to 22 Dec), then ran out on a slower one (run
// 51033624957, 22 Dec).
for (const den of DENS)
  test(`in the ${den} den a party of four stands clear of the props`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await open(browser, SIZES[2], den);
    try {
      await party(page, 4, den);
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document.querySelector<HTMLElement>("#lobby-den")?.dataset.den,
          ),
        )
        .toBe(den);
      await still(page);
      await snap(page, info, `floor-camera-${den}-p4-852x393-island`);
      const m = await measure(page);
      expect(m.props.length, `${den}: no props drawn`).toBeGreaterThan(0);
      for (const f of m.fighters) {
        expect(f.feet, `${den}: ${f.id}`).toBeGreaterThan(560);
        expect(f.onRug, `${den}: ${f.id} off the rug`).toBe(true);
        for (const p of m.props)
          expect(overlaps(f.body, p), `${den}: ${f.id} on a prop`).toBe(false);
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
    const den = document.querySelector("#lobby-den")!;
    new MutationObserver(() => {
      const move = den
        .querySelector(":scope > svg")
        ?.getAnimations()
        .find((a) => (a as CSSTransition).transitionProperty === "transform");
      if (!move) return;
      move.pause();
      (window as any).__cameraMove = move;
    }).observe(den, {
      subtree: true,
      attributes: true,
      attributeFilter: ["style"],
    });
  });

/** The room's scale at the start, the middle and the end of the held move. */
const stepMove = (page: Page) =>
  page.evaluate(() => {
    const move = (window as any).__cameraMove as CSSTransition;
    const svg = (move.effect as KeyframeEffect).target!;
    const length = Number(move.effect!.getComputedTiming().duration);
    const scales = [0, length / 2, length - 1].map((at) => {
      move.currentTime = at;
      return new DOMMatrix(getComputedStyle(svg).transform).a;
    });
    move.finish();
    return scales;
  });

test("the camera dollies with the party, and Reduce motion snaps", async ({
  browser,
}) => {
  const { context, page } = await open(browser, SIZES[1], "club");
  try {
    const svg = page.locator("#lobby-den > svg");
    const duration = () =>
      svg.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    expect(await duration()).toBeGreaterThan(0.3);
    // The room moves there: from as drawn, through what lies between.
    await holdMove(page);
    await party(page, 4);
    await expect
      .poll(() => page.evaluate(() => "__cameraMove" in window), {
        message: "no transition moves the room",
      })
      .toBe(true);
    const [from, between, to] = await stepMove(page);
    expect(from).toBeCloseTo(1, 2);
    expect(between).toBeLessThan(from);
    expect(between).toBeGreaterThan(to);
    expect(to).toBeLessThanOrEqual(0.81);
    await still(page);
    const end = await svg.evaluate(
      (el) => new DOMMatrix(getComputedStyle(el).transform).a,
    );
    expect(end).toBeLessThanOrEqual(0.81);
    // Reduce motion: no move, the room is where it goes at once.
    await askReducedMotion(page, true);
    expect(await duration()).toBe(0);
    await party(page, 2);
    await page.waitForTimeout(50);
    expect(
      await svg.evaluate(
        (el) => new DOMMatrix(getComputedStyle(el).transform).a,
      ),
    ).toBeGreaterThan(0.9);
  } finally {
    await context.close();
  }
});
