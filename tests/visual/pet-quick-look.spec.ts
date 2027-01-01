import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";

// The Shop keeps the fine pictures of the last few pets only (pets/pet-paint.ts,
// pet-fine-kept.spec.ts). So a player who runs through eight pets and goes
// back to the first has it painted again: until then its still drawing
// stands there, and no frame is without a pet. The Lobby's own pet, under the
// Shop all the while, keeps its picture too.

const PET = { species: "quillpup", skin: "pet-quillpup-classic" };
const PICKS = 8;

/** What one frame showed on the Shop's stage. */
interface Seen {
  pet: string;
  /** Its parts move; else the still drawing stands there. */
  moves: boolean;
  /** Something of it is drawn. */
  there: boolean;
}

test("running through the Shop's pets and back never leaves the stage empty", async ({
  browser,
}) => {
  test.setTimeout(300_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await shopServer(page, {
      balance: 5000,
      pets: {
        pets: {
          [PET.species]: { adopted: true, trialUsed: true, powerUntil: null },
        },
        skins: [],
        active: PET.species,
        wearing: {},
      },
    } as never);
    const errors = await openLobby(page);
    const lobbyPet = page.locator("#lobby-fighter > .lobby-pet");
    await expect(lobbyPet).toHaveClass(/is-rigged/);
    /** How much of the Lobby pet's canvas is drawn on (0 to 1). */
    const lobbyInk = () =>
      lobbyPet.evaluate((canvas) => {
        const small = document.createElement("canvas");
        small.width = small.height = 32;
        const g = small.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(canvas as HTMLCanvasElement, 0, 0, 32, 32);
        const { data } = g.getImageData(0, 0, 32, 32);
        return data.filter((v, i) => i % 4 === 3 && v > 40).length / 1024;
      });
    const before = await lobbyInk();
    expect(before).toBeGreaterThan(0.05);

    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await page.click('[data-ui-section="pets"]');
    await page.click(`[data-pet-species="${PET.species}"]`);
    const stage = ".pet-stage-show .pet-art";
    await expect(page.locator(`${stage}.is-rigged`)).toHaveCount(1);

    // Each frame as it is about to be shown: a size observer is told after
    // every animation callback of the frame, just before it is painted.
    await page.evaluate((stage) => {
      const seen: Seen[] = ((window as any).__stageSeen = []);
      const small = document.createElement("canvas");
      small.width = small.height = 24;
      const g = small.getContext("2d", { willReadFrequently: true })!;
      const beat = document.createElement("i");
      beat.style.cssText = "position:fixed;left:-99px;height:1px;width:1px";
      document.body.append(beat);
      let wide = false;
      const step = () => {
        beat.style.width = (wide = !wide) ? "2px" : "1px";
        requestAnimationFrame(step);
      };
      new ResizeObserver(() => {
        const art = document.querySelector(stage);
        if (!art) {
          seen.push({ pet: "", moves: false, there: false });
          return;
        }
        const pet = art.getAttribute("data-pet-skin") ?? "";
        const moves = art.classList.contains("is-rigged");
        if (moves) {
          const canvas = art.parentElement!.querySelector("canvas");
          g.clearRect(0, 0, 24, 24);
          if (canvas) g.drawImage(canvas, 0, 0, 24, 24);
          const { data } = g.getImageData(0, 0, 24, 24);
          const ink = data.filter((v, i) => i % 4 === 3 && v > 40).length;
          seen.push({ pet, moves, there: ink > 10 });
          return;
        }
        const figure = art.querySelector(".pet-figure")!;
        const { visibility } = getComputedStyle(figure);
        const { width } = figure.getBoundingClientRect();
        seen.push({ pet, moves, there: visibility !== "hidden" && width > 10 });
      }).observe(beat);
      requestAnimationFrame(step);
    }, stage);

    // A slow phone, a quick thumb.
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    const ids = await page
      .locator(".pet-grid button[data-pet-skin]")
      .evaluateAll((tiles) =>
        tiles.map((tile) => (tile as HTMLElement).dataset.petSkin!),
      );
    const picks = ids.slice(0, PICKS);
    const pick = (id: string) =>
      page
        .locator(`.pet-grid button[data-pet-skin="${id}"]`)
        .evaluate((tile) => (tile as HTMLElement).click());
    const moving = (id: string) =>
      expect(
        page.locator(`${stage}.is-rigged[data-pet-skin="${id}"]`),
      ).toHaveCount(1, { timeout: 60_000 });
    // The first one painted whole, then the others as fast as they come,
    // once without waiting and once waiting for each.
    await pick(picks[0]!);
    await moving(picks[0]!);
    for (const id of picks.slice(1)) {
      await pick(id);
      await page.waitForTimeout(120);
    }
    for (const id of picks.slice(1)) {
      await pick(id);
      await moving(id);
    }
    const back = await page.evaluate(
      () => (window as any).__stageSeen.length as number,
    );
    await pick(picks[0]!);
    await moving(picks[0]!);
    await page.waitForTimeout(500);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });

    const seen = (await page.evaluate(
      () => (window as any).__stageSeen,
    )) as Seen[];
    const empty = seen.flatMap((frame, i) =>
      frame.there ? [] : [{ i, of: seen.length, ...frame }],
    );
    expect(empty).toEqual([]);
    // Back on the first pet: its still drawing at once, then it moves, and
    // it never falls back.
    const again = seen.slice(back).filter((f) => f.pet === picks[0]);
    expect(again[0]).toMatchObject({ moves: false, there: true });
    const takes = again.findIndex((f) => f.moves);
    expect(takes).toBeGreaterThan(0);
    expect(again.slice(takes).every((f) => f.moves)).toBe(true);
    console.log(
      `back on the first pet: ${takes} still frames, then ${again.length - takes} moving; ${seen.length} frames in all`,
    );

    // The Lobby's pet is as it was, though eight others were painted since.
    await page.locator(".fit-room .ui-close").click();
    await expect(page.locator(".fit-room")).toBeHidden();
    await expect(lobbyPet).toHaveClass(/is-rigged/);
    expect(await lobbyInk()).toBeGreaterThan(before * 0.7);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
