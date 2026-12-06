import { expect, test, type Page } from "@playwright/test";
import { openLobby, snap } from "./helpers";

// A friend who joins your party arrives on your Lobby stage with their
// entrance (owner, 5 Dec: "mỗi lần ai vào party nếu có hiệu ứng xuất hiện
// thì cũng phải hiện lên"): their rig plays the greeting, which bursts the
// equipped entrance, once, not on every Lobby update. Reduce motion keeps
// the stage still. ENTRANCE_CLIP=<folder> records the join as a video.
const ME = "11111111-1111-4111-8111-111111111111";
const PAL = "33333333-3333-4333-8333-333333333333";
const BO = "66666666-6666-4666-8666-666666666666";
const pal = {
  id: PAL,
  name: "Pal",
  character: "tidefin",
  look: { entrance: "borealis-entrance" },
};
const bo = { id: BO, name: "Bo", character: "lumoth" };

const fireParty = (page: Page, members: unknown[]) =>
  page.evaluate(
    ([me, members]) =>
      (window as any).__sock.fire("party", {
        code: "PARTYE",
        leader: me,
        members: [
          { id: me, name: "tester", character: "voltkit" },
          ...(members as unknown[]),
        ],
      }),
    [ME, members] as const,
  );
const seatState = (page: Page, seat: number) =>
  page
    .locator(`#lobby-slot-${seat} .lobby-member-art`)
    .getAttribute("data-rig-state");
/** Every rig state a seat shows over `ms`, sampled each 100 ms. */
async function statesOver(page: Page, seat: number, ms: number) {
  const seen = new Set<string>();
  for (let t = 0; t < ms; t += 100) {
    seen.add((await seatState(page, seat)) ?? "none");
    await page.waitForTimeout(100);
  }
  return seen;
}

test("a friend who joins arrives with their entrance, once", async ({
  browser,
}, info) => {
  const clip = process.env.ENTRANCE_CLIP;
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
    ...(clip
      ? { recordVideo: { dir: clip, size: { width: 844, height: 390 } } }
      : {}),
  });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
      timeout: 30_000,
    });
    if (clip) await page.waitForTimeout(800);
    await fireParty(page, [pal]);
    // Pal's rig loads, then greets: the entrance bursts.
    await expect
      .poll(() => seatState(page, 0), { timeout: 15_000, intervals: [50] })
      .toBe("wave");
    if (clip) await page.waitForTimeout(400);
    await snap(page, info, "lobby-party-entrance-844x390");
    await expect
      .poll(() => seatState(page, 0), { timeout: 10_000 })
      .toBe("idle");
    // Bo joins (no entrance, no skin): Pal does not greet again, and Bo
    // just stands there.
    await fireParty(page, [pal, bo]);
    await expect(page.locator("#lobby-slot-1 .lobby-member")).toContainText(
      "Bo",
    );
    await expect(page.locator("#lobby-slot-1 .lobby-member-art")).toHaveClass(
      /is-ready/,
      { timeout: 15_000 },
    );
    const [palSeen, boSeen] = await Promise.all([
      statesOver(page, 0, 2500),
      statesOver(page, 1, 2500),
    ]);
    expect([...palSeen]).not.toContain("wave");
    expect([...boSeen]).not.toContain("wave");
    // Pal leaves and joins again: greeted again.
    await fireParty(page, [bo]);
    await expect(page.locator("#lobby-slot-0 .lobby-member")).toContainText(
      "Bo",
    );
    await fireParty(page, [bo, pal]);
    await expect
      .poll(() => seatState(page, 1), { timeout: 15_000, intervals: [50] })
      .toBe("wave");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("with Reduce motion a friend who joins just stands there", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = await openLobby(page);
    await fireParty(page, [pal]);
    await expect(page.locator("#lobby-slot-0 .lobby-member")).toContainText(
      "Pal",
    );
    await page.waitForTimeout(500);
    expect([...(await statesOver(page, 0, 3000))]).not.toContain("wave");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
