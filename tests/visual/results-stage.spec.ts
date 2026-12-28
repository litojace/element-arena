// In a group, the winner's victory scene plays first with nobody in its way;
// then the others come in (results/stage/stage.ts). A tap skips to that.
import { expect, test, type Page } from "@playwright/test";
import { ENDS, PHONE, SIZE, playOut } from "../../scripts/results-2-0/ends";

test.use({ viewport: SIZE, isMobile: true, hasTouch: true });

const OWNER = { ...PHONE, victory: "twin-spark" };
const end = (name: string) => ENDS.find((e) => e.name === name)!;
const scene = (page: Page) => page.locator(".rx-scene");
/** How much of each other fighter (and the podium) shows. */
const others = (page: Page) =>
  page
    .locator(".rx-scene > :is(.rx-actor:not(.is-you), .rx-podium)")
    .evaluateAll((all) =>
      all
        .filter((el) => (el as HTMLElement).offsetHeight)
        .map((el) => Number(getComputedStyle(el).opacity)),
    );

for (const name of ["raid-four", "teams-win"])
  test(`${name}: you celebrate alone, then your side comes in`, async ({
    page,
  }) => {
    await playOut(page, end(name), OWNER);
    await expect(scene(page)).toHaveClass(/is-solo/);
    expect(Math.max(...(await others(page)))).toBe(0);
    await expect(scene(page)).not.toHaveClass(/is-solo/, { timeout: 20_000 });
    await expect.poll(async () => Math.min(...(await others(page)))).toBe(1);
  });

test("a tap brings the others in at once", async ({ page }) => {
  await playOut(page, end("raid-four"), OWNER);
  await expect(scene(page)).toHaveClass(/is-solo/);
  // Timed in the page, from the touch itself: the tap waits for the boss to
  // have fallen, as the words do.
  const waited = page.evaluate(
    () =>
      new Promise<number>((done) => {
        const stage = document.querySelector(".rx-scene")!;
        addEventListener(
          "pointerdown",
          () => {
            const touched = performance.now();
            new MutationObserver((_, watch) => {
              if (stage.classList.contains("is-solo")) return;
              watch.disconnect();
              done(performance.now() - touched);
            }).observe(stage, { attributeFilter: ["class"] });
          },
          { capture: true, once: true },
        );
      }),
  );
  await page.locator(".rx-words").tap();
  // Half its fade of 500 ms; the scene itself lasts seconds more.
  expect(await waited).toBeLessThan(1500);
  await expect.poll(async () => Math.min(...(await others(page)))).toBe(1);
});

test("without a scene of your own, everyone is there from the start", async ({
  page,
}) => {
  await playOut(page, end("raid-four"), PHONE);
  await expect(scene(page)).not.toHaveClass(/is-solo/);
  expect(Math.min(...(await others(page)))).toBe(1);
});

// Its box had no size here (only the Lobby's fighters gave it one): every
// scene was a flat line at the top of its fighter, or not to be seen.
for (const name of ["duel-win", "raid-four"])
  test(`${name}: a live victory scene stands around its winner, behind it`, async ({
    page,
  }) => {
    // Measured in the page in every frame it shows: on a slow machine it is
    // over before the end has been played out (CI, 27 Dec 2026).
    await page.addInitScript(() => {
      const size = (e: Element) => {
        const { width, height } = e.getBoundingClientRect();
        return { width, height };
      };
      const z = (e: Element) => Number(getComputedStyle(e).zIndex);
      // What the stage and its winner did, each change with its time: why no
      // scene came.
      const story: string[] = ((window as any).__winnerStory = []);
      let last = "";
      const note = () => {
        const stage = document.querySelector(".rx-stage");
        const winner = stage?.querySelector(".rx-actor[data-mood='win']");
        const art = winner?.querySelector<HTMLElement>(".fighter-rig-stage");
        const place = winner?.querySelector(":scope > .stage-scene-place");
        const now = [
          stage?.className ?? "no stage",
          winner?.className ?? "no winner",
          `wears ${decodeURIComponent(art?.dataset.previewLook ?? "")}`,
          `rig ${art?.dataset.rigState} ${art?.className}`,
          `drawing ${art?.dataset.rendering}`,
          `scene ${place ? (place.checkVisibility() ? "shown" : "hidden") : "none"}`,
        ].join(" | ");
        if (now !== last)
          story.push(`${Math.round(performance.now())}: ${now}`);
        last = now;
      };
      const look = () => {
        requestAnimationFrame(look);
        note();
        const el = document.querySelector(".rx-actor > .stage-scene-place");
        if (!el?.checkVisibility()) return;
        const actor = el.parentElement!;
        (window as any).__winnerScene = {
          scene: size(el.querySelector("canvas")!),
          box: size(el),
          fighter: size(actor),
          over: z(actor.querySelector(".lobby-fighter-art")!) > z(el),
        };
      };
      requestAnimationFrame(look);
    });
    await playOut(page, end(name), { ...PHONE, victory: "meteor-finale" });
    await page
      .waitForFunction(() => (window as any).__winnerScene, null, {
        timeout: 20_000,
      })
      .catch(() => {});
    const { seen, story } = await page.evaluate(() => ({
      seen: (window as any).__winnerScene,
      story: [
        `graphics ${localStorage.getItem("ea-graphics")}, motion ${document.documentElement.dataset.motion ?? "full"}`,
        ...((window as any).__winnerStory as string[]),
      ],
    }));
    expect(seen, `no scene:\n${story.join("\n")}`).toBeTruthy();
    const { scene, box, fighter, over } = seen;
    expect(box).toEqual(fighter);
    expect(scene.height).toBeGreaterThan(fighter.height);
    expect(scene.width).toBeGreaterThan(fighter.width);
    expect(over).toBe(true);
  });

// What a player owns never disappears (CLAUDE.md, "Cosmetics show at every
// graphics level"): stills stand there on Low and with Reduce motion. Their
// scene was cut at the edges of its box, and the aura of a winner stepping
// back in line never came: it was painted only for a still on the page.
for (const level of ["low", "calm"] as const)
  test(`a still winner keeps its whole scene, then its aura (${level})`, async ({
    page,
  }) => {
    if (level === "calm") await page.emulateMedia({ reducedMotion: "reduce" });
    else
      await page.addInitScript(() =>
        localStorage.setItem("ea-graphics", "low"),
      );
    const you = page.locator(".rx-actor.is-you, .rx-actor.is-soloist"),
      cosmetics = () =>
        you
          .locator("image.still-fx")
          .evaluateAll((all) => all.map((el) => el.hasAttribute("href")));
    await playOut(page, end("raid-four"), OWNER);
    await expect(scene(page)).toHaveClass(/is-solo/);
    // The scene's pictures beside its aura's, once the boss has fallen.
    const AURA = 2;
    await expect
      .poll(async () => (await cosmetics()).length)
      .toBeGreaterThan(AURA);
    await expect(you.locator("svg")).toHaveCSS("overflow", "visible");
    expect(await cosmetics()).not.toContain(false);
    await expect(scene(page)).not.toHaveClass(/is-solo/, { timeout: 20_000 });
    expect(await cosmetics()).toEqual(Array(AURA).fill(true));
  });
