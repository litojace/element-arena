// The shadow under a fighter goes on under a tail that lies near the floor,
// in the Lobby and on the results' stage (art/stage-shade.ts, stage-shade.css).
import { expect, test, type Page } from "@playwright/test";
import { ENDS, PHONE, playOut } from "../../scripts/results-2-0/ends";
import { openLobby, settle, snap } from "./helpers";

const IDS = ["1", "3", "4", "6"].map(
  (d) =>
    `${d.repeat(8)}-${d.repeat(4)}-4${d.repeat(3)}-8${d.repeat(3)}-${d.repeat(12)}`,
);
/** `still`: on Low, where no rig comes. */
async function party(page: Page, cast: readonly string[], still = false) {
  await openLobby(page);
  await page.evaluate(
    ([ids, cast]) => {
      const w = window as any;
      w.__reply = () => ({ ok: true });
      w.__sock.fire("party", {
        code: "PARTY9",
        leader: ids[0],
        room: null,
        invites: [],
        members: cast.map((character, i) => ({
          id: ids[i],
          name: ["tester", "Pal", "Bo", "Mia"][i],
          character,
        })),
      });
    },
    [IDS, cast] as const,
  );
  const ready = still ? ":has(svg, img)" : ".is-ready";
  await expect(
    page.locator(`.lobby-party .fighter-rig-stage${ready}`),
  ).toHaveCount(cast.length, { timeout: 40_000 });
  await settle(page);
}
/** Each shadow as the page draws it, left to right: whose it is, its ends, and
 *  how far its round side is from its middle. */
const shades = (page: Page, of: string) =>
  page.evaluate((of) => {
    const all = Array.from(document.querySelectorAll<HTMLElement>(of)).filter(
      (el) => el.offsetWidth,
    );
    return all
      .map((el) => {
        const box = el.getBoundingClientRect(),
          s = getComputedStyle(el, "::before"),
          scale = box.width / el.offsetWidth,
          width = parseFloat(s.width) * scale,
          moved = s.transform === "none" ? 0 : new DOMMatrix(s.transform).e,
          left = box.x + (parseFloat(s.left) + moved) * scale,
          reach = Number(el.style.getPropertyValue("--tail-reach") || 0),
          rim = width / (2 + reach),
          art = (
            el.matches(".rx-actor") ? el : el.parentElement!
          ).querySelector<HTMLElement>(".fighter-rig-stage");
        return {
          who: art?.dataset.previewChampion ?? "",
          left,
          right: left + width,
          rim,
          reach,
        };
      })
      .sort((a, b) => a.left - b.left);
  }, of);
const FLOORS =
  ".lobby-party > :not(.lobby-invite) :is(.lobby-floor, .lobby-podium)";

/** None lies over its neighbor's: two would darken the floor twice. */
function expectApart(all: Awaited<ReturnType<typeof shades>>) {
  for (const [i, next] of all.slice(1).entries())
    expect(all[i]!.right, `${all[i]!.who} by ${next.who}`).toBeLessThanOrEqual(
      next.left,
    );
}

for (const size of [
  { width: 667, height: 375 },
  { width: 852, height: 393 },
  { width: 1440, height: 900 },
])
  test(`the Lobby's shadows reach under their tails, clear of each other (${size.width})`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    await party(page, ["cindrake", "voltkit", "pyranda", "lumoth"]);
    const all = await shades(page, FLOORS);
    expectApart(all);
    for (const { who, reach } of all)
      if (who === "lumoth") expect(reach).toBe(0);
      else expect(reach, who).toBeGreaterThan(0.5);
    await snap(page, info, `stage-shade-lobby-${size.width}`);
  });

for (const name of ["raid-four", "teams-win"])
  test(`the results' shadows reach under their tails, clear of each other (${name})`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 852, height: 393 });
    await playOut(
      page,
      ENDS.find((e) => e.name === name)!,
      PHONE,
    );
    await expect
      .poll(async () =>
        Math.min(...(await shades(page, ".rx-actor")).map((s) => s.reach)),
      )
      .toBeGreaterThan(0.3);
    expectApart(await shades(page, ".rx-actor"));
    await snap(page, info, `stage-shade-results-${name}`);
  });

test("it goes back in a hop and out again", async ({ page }) => {
  await page.setViewportSize({ width: 852, height: 393 });
  await party(page, ["voltkit"]);
  const floor = page.locator("#lobby-fighter > .lobby-floor"),
    reach = () =>
      floor.evaluate((el) =>
        Number(el.style.getPropertyValue("--tail-reach") || NaN),
      );
  const stood = await reach();
  expect(stood).toBeGreaterThan(0.5);
  const least = await page.evaluate(async () => {
    const el = document.querySelector<HTMLElement>(
      "#lobby-fighter > .lobby-floor",
    )!;
    let least = Infinity;
    (window as any).__lobbyPreview.play("victory", 1800);
    for (const end = performance.now() + 2500; performance.now() < end;) {
      await new Promise(requestAnimationFrame);
      least = Math.min(
        least,
        Number(el.style.getPropertyValue("--tail-reach")),
      );
    }
    return least;
  });
  expect(least).toBeLessThan(stood / 4);
  await expect.poll(reach).toBeGreaterThan(stood * 0.8);
});

test("the stills of Low have it too", async ({ page }) => {
  await page.setViewportSize({ width: 852, height: 393 });
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  await party(page, ["cindrake", "voltkit", "pyranda", "lumoth"], true);
  const all = await shades(page, FLOORS);
  expect(all).toHaveLength(4);
  for (const { who, reach } of all)
    if (who === "lumoth") expect(reach).toBe(0);
    else expect(reach, who).toBeGreaterThan(0.5);
});
