// On the results' stage every champion has ONE ground point: its feet, its
// shadow and its aura share a center, on the podium's steps and on the floor
// (owner, 25 Dec 2026: the shadows on the podium were off). RESULTS_GROUND
// =<folder> also saves each podium, with a line through the soles.
import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { bodyOnly } from "./body-only";
import { feetOffset } from "./feet-line";
import { openHub, skipTour } from "./helpers";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const SHOTS = process.env.RESULTS_GROUND;
const AURA = process.env.RESULTS_AURA;
/** How far (art units) the soles may end from the line: an idle's wiggle. */
const SLACK = 3;
const SIZES = [
  { width: 667, height: 375 },
  { width: 852, height: 393 },
  { width: 1440, height: 900 },
];
/** Fours that put every champion on every step and on the floor. */
const PODIUMS = FIGHTER_IDS.map((_, i) =>
  [0, 1, 2, 3].map((n) => FIGHTER_IDS[(i + n) % FIGHTER_IDS.length]),
);

/** A free-for-all's end with these four, first to fourth, on a stage. */
async function podium(page: Page, champions: readonly string[], aura = AURA) {
  await page.evaluate(
    async ({ root, champions, aura }) => {
      const w = window as any;
      w.__stage?.dispose();
      w.__room("pvp", { mode: "ffa", phase: "playing" });
      const runtime = await import(
        `/@fs${root}/apps/client/src/phaser-runtime.ts`
      );
      await runtime.loadPhaser();
      const stage = new runtime.kit.ResultsStage(),
        look = aura ? { aura } : {},
        actors = champions.map((champion) => ({
          id: champion,
          name: champion,
          champion,
          skin: null,
          look,
        }));
      w.__stage = stage;
      stage.prepare(
        { kind: "podium", actors, together: 4, ground: "court" },
        w.__snap,
      );
      const until = performance.now() + 30_000;
      while (!stage.ready() && performance.now() < until)
        await new Promise((r) => setTimeout(r, 50));
      const moods = ["win", "fine", "fine", "loss"];
      document.getElementById("ground-test")?.remove();
      const into = document.createElement("div");
      into.id = "ground-test";
      into.style.cssText = "position:fixed;inset:0;z-index:99999";
      document.body.append(into);
      stage.show(
        {
          kind: "podium",
          places: actors.map(({ id, name, champion }, i) => ({
            id,
            name,
            champion,
            you: false,
            mood: moods[i],
          })),
        },
        into,
      );
    },
    { root: ROOT, champions, aura },
  );
  await expect(
    page.locator("#ground-test :is(.is-ready, .rx-actor.is-still)"),
  ).toHaveCount(4);
  // The winner's move is over and back on the ground (rig.ts TOUCHDOWN).
  await page.waitForTimeout(2800);
}

/** Where each figure's shadow lies, and the top it has to lie on. */
const grounds = (page: Page) =>
  page.locator("#ground-test .rx-actor").evaluateAll((all) =>
    all.map((el) => {
      const box = el.getBoundingClientRect(),
        shade = getComputedStyle(el, "::before"),
        size = (el as HTMLElement).offsetWidth,
        fit = box.width / size,
        place = Number((el as HTMLElement).dataset.place),
        step = document.querySelector(`#ground-test .rx-step.is-${place}`);
      // The top it stands on is drawn above the step's front.
      const front = step?.getBoundingClientRect().top;
      return {
        champion: el.querySelector<HTMLElement>("[data-preview-champion]")!
          .dataset.previewChampion!,
        place,
        x: box.x,
        w: box.width,
        line: box.y + parseFloat(shade.top) * fit,
        deep: parseFloat(shade.height) * fit,
        // The Lobby's art box is 200 by 202 art units.
        unit: box.width / 202,
        face:
          front === undefined
            ? undefined
            : {
                top:
                  front -
                  parseFloat(getComputedStyle(step!, "::before").height),
                bottom: front,
              },
      };
    }),
  );

for (const viewport of SIZES)
  test(`feet, shadow and step share one point at ${viewport.width}x${viewport.height}`, async ({
    browser,
  }) => {
    test.setTimeout(600_000);
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: SHOTS ? 3 : 1,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await bodyOnly(page);
      await openHub(page);
      const problems: string[] = [];
      for (const four of PODIUMS) {
        await podium(page, four);
        const seen = await grounds(page);
        for (const g of seen) {
          const where = `${g.champion}, place ${g.place}`;
          if (g.face) {
            if (g.line - g.deep / 2 < g.face.top)
              problems.push(`${where}: shadow past the back of its step`);
            if (g.line + g.deep / 2 > g.face.bottom)
              problems.push(`${where}: shadow over the lip of its step`);
          }
          if (AURA) continue;
          const canvas = `#ground-test .rx-actor[data-place="${g.place}"] canvas`;
          const measure = () =>
            feetOffset(page, canvas, g.line, g.unit, g, where);
          // A pose (first celebrates, fourth is beaten) may set a foot
          // forward or let long claws hang, inside the shadow.
          const posed = g.place === 1 || g.place === 4,
            slack = posed ? g.deep / 2 / g.unit : SLACK;
          const most = Math.max(slack, 1.5 / g.unit);
          let off = await measure();
          // Auralynx's crystals circle it, and pass below its feet; and on a
          // slow machine a winner is still in the air (CI, 27 Dec 2026).
          for (let i = 0; i < 25 && Math.abs(off) > most; i++) {
            await page.waitForTimeout(400);
            off = await measure();
          }
          if (Math.abs(off) > most)
            problems.push(`${where}: soles ${off.toFixed(1)} units off`);
        }
        if (SHOTS) {
          await page.evaluate((lines) => {
            for (const { x, w, line } of lines) {
              const el = document.createElement("i");
              el.style.cssText = `position:absolute;z-index:9;left:${x}px;width:${w}px;top:${line}px;height:1px;background:#ff0040`;
              document.getElementById("ground-test")!.append(el);
            }
          }, seen);
          await page.screenshot({
            path: `${SHOTS}/${viewport.width}-${AURA ?? "bare"}-${four[0]}.png`,
          });
        }
      }
      expect(problems).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("every aura lies on its step, its shadow too", async ({ page }) => {
  test.setTimeout(900_000);
  await page.setViewportSize(SIZES[0]);
  await skipTour(page);
  await openHub(page);
  const auras = await page.evaluate(async (root) => {
    const { AURAS } = await import(
      `/@fs${root}/apps/client/src/skins/auras/index.ts`
    );
    return Object.keys(AURAS);
  }, ROOT);
  expect(auras.length).toBeGreaterThan(20);
  const problems: string[] = [];
  for (const aura of auras) {
    // The three widest bodies wear the largest auras (ground.ts WIDE).
    await podium(page, ["wombolder", "pangrove", "mossloth", "voltkit"], aura);
    for (const g of await grounds(page)) {
      if (!g.face) continue;
      const where = `${aura}, ${g.champion}, place ${g.place}`,
        canvas = `#ground-test .rx-actor[data-place="${g.place}"] canvas`,
        low = await feetOffset(page, canvas, g.line, g.unit, g, where, {
          below: 50,
          shadows: true,
        }),
        over = g.line + low * g.unit - g.face.bottom;
      if (over > 0.5)
        problems.push(`${where}: ${over.toFixed(1)} px over the lip`);
    }
  }
  expect(problems).toEqual([]);
});

test("on Low a still stands where its shadow lies, and sinks when beaten", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  await skipTour(page);
  await openHub(page);
  // As a match leaves the page: outside a battle Low stops the bob itself.
  await page.evaluate(() => document.body.classList.add("battle-active"));
  await podium(page, PODIUMS[0]);
  const stills = await page
    .locator("#ground-test .rx-actor.is-still > .lobby-fighter-art")
    .evaluateAll((all) =>
      all.map((el) => ({
        // The Lobby bobs its stills, which lifted these off the ground.
        moving: el.getAnimations().length,
        transform: getComputedStyle(el).transform,
      })),
    );
  expect(stills.map((s) => s.moving)).toEqual([0, 0, 0, 0]);
  expect(stills.map((s) => s.transform)).toEqual([
    "none",
    "none",
    "none",
    "matrix(1.04, 0, 0, 0.93, 0, 0)",
  ]);
});
