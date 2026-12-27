import { expect, type Browser, type Page } from "@playwright/test";
import type { DenId } from "../../packages/shared/src/lobby-dens";
import { openLobby, settle, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/**
 * The Lobby's den and who stands on it, for the specs of its camera
 * (lobby-floor-camera.spec.ts) and the pictures of it (scripts/den-views).
 */
export type DenScreen = {
  width: number;
  height: number;
  island?: boolean;
  /** A tablet or a folded-out phone is touched too. */
  touch: boolean;
};
export const DEN_SCREENS: DenScreen[] = [
  { width: 667, height: 375, touch: true },
  { width: 844, height: 390, touch: true },
  { width: 852, height: 393, touch: true, island: true },
  { width: 915, height: 412, touch: true },
  { width: 932, height: 430, touch: true, island: true },
  // A fold, open and closed.
  { width: 1104, height: 884, touch: true },
  { width: 960, height: 412, touch: true },
  { width: 1024, height: 768, touch: true },
  { width: 1180, height: 820, touch: true },
  { width: 1366, height: 1024, touch: true },
  { width: 1280, height: 720, touch: false },
  { width: 1440, height: 900, touch: false },
  { width: 1920, height: 1080, touch: false },
  { width: 2560, height: 1080, touch: false },
];
export const screenName = (s: DenScreen) =>
  `${s.width}x${s.height}${s.island ? " island" : ""}`;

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

/** The den the Lobby's stage shows. */
export const denShown = (page: Page) =>
  page.evaluate(
    () => document.querySelector<HTMLElement>("#lobby-den")?.dataset.den,
  );

/** The Lobby open on a screen, in a den of yours; `before` it loads. */
export async function openLobbyAt(
  browser: Browser,
  size: DenScreen,
  den: DenId = "club",
  { before }: { before?: (page: Page) => Promise<void> } = {},
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.touch,
    hasTouch: size.touch,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript((den) => {
    (window as any).__dens = { den, owned: ["cabin", "roof", "space"] };
  }, den);
  await before?.(page);
  const errors = await openLobby(page);
  if (size.island) {
    await setInsets(page, ISLAND);
    // The insets came without a resize, which is what aims the camera.
    await page.evaluate(() => dispatchEvent(new Event("resize")));
  }
  await expect.poll(() => denShown(page)).toBe(den);
  return { context, page, errors };
}

/** A party of `count` in the leader's den (alone: nobody else). */
export async function partyOf(page: Page, count: number, den: DenId = "club") {
  if (count < 2) {
    await page.evaluate(() => (window as any).__sock.fire("party", null));
    await expect(page.locator(".lobby-party")).toHaveAttribute(
      "data-count",
      "1",
    );
    return;
  }
  await page.evaluate(
    ([members, leader]) =>
      (window as any).__sock.fire("party", { code: "PARTY9", leader, members }),
    [
      MEMBERS.slice(0, count).map((m) => (m.id === LEAD ? { ...m, den } : m)),
      LEAD,
    ] as const,
  );
  await expect(page.locator("#lobby-party-bar")).toContainText(`${count}/4`);
}

/**
 * Another den on the stage at once, through the Lobby's own showDen: a
 * sweep over all eight on one page, without a choice sent to the server.
 */
export async function showDenNow(page: Page, den: DenId) {
  await page.evaluate(async (den) => {
    // The copy the game runs, by the address the page loaded it from: Vite
    // stamps a changed module (?t=…), and the plain path would load a second
    // copy, whose camera knows nothing of the party.
    const module = performance
      .getEntriesByType("resource")
      .map((e) => e.name)
      .find((name) => name.includes("/src/lobby-dens/index.ts"));
    if (!module) throw new Error("The page never loaded lobby-dens/index.ts");
    const dens = (await import(
      /* @vite-ignore */ module
    )) as typeof import("../../apps/client/src/lobby-dens");
    await dens.denArt(den);
    await dens.showDen(document.getElementById("lobby-den")!, den);
  }, den);
  await expect.poll(() => denShown(page)).toBe(den);
}

/** The camera and the glide at rest (the den's endless loops aside). */
export async function standsStill(page: Page) {
  // The frame that aims the camera, then its move to its end.
  await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done(0))),
      ),
  );
  await settle(page);
}

export type Rect = { l: number; t: number; r: number; b: number };
/** Every fighter's feet, on the screen and in the den's drawing. */
export const stageNow = (page: Page) =>
  page.evaluate(() => {
    const box = document.getElementById("lobby-den")!;
    const svg = box.querySelector(":scope > svg") as SVGSVGElement;
    const toDrawing = svg.getScreenCTM()!.inverse();
    const at = (x: number, y: number) =>
      new DOMPoint(x, y).matrixTransform(toDrawing);
    // The whole den: still shapes in front of a moving piece are drawn in
    // its plane (docs/lobby-dens.md, "Moving pieces, composited").
    const rugs = [...box.querySelectorAll<SVGGeometryElement>(".den-rug")];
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
      const x = shadow.left + shadow.width / 2,
        y = shadow.top + shadow.height / 2;
      const foot = at(x, y);
      return {
        id: el.id,
        x,
        y,
        foot: { x: foot.x, y: foot.y },
        onRug: rugs.some((rug) => {
          const local = new DOMPoint(x, y).matrixTransform(
            rug.getScreenCTM()!.inverse(),
          );
          return rug.isPointInFill(new DOMPoint(local.x, local.y));
        }),
        body: {
          l: frame.left + frame.width * 0.12,
          r: frame.right - frame.width * 0.12,
          t: frame.top,
          b: y,
        },
      };
    });
    const px = (r: DOMRect) => ({
      l: r.left,
      t: r.top,
      r: r.right,
      b: r.bottom,
    });
    const stage = box.getBoundingClientRect();
    const from = at(stage.left, stage.top),
      to = at(stage.right, stage.bottom);
    return {
      fighters,
      props: [...box.querySelectorAll(".den-prop")].map((p) =>
        px(p.getBoundingClientRect()),
      ),
      rug: rugs[0] ? px(rugs[0].getBoundingClientRect()) : null,
      stage: px(stage),
      /** The part of the drawing on the screen. */
      seen: { l: from.x, t: from.y, r: to.x, b: to.y },
      transform: getComputedStyle(svg).transform,
    };
  });
