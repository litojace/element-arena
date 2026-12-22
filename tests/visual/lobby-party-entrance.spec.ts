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

// The greeting lasts its 3.5 s on a slow phone too. A stage's frame once
// counted 50 ms at most, so under 20 frames a second everything it plays
// ran slowed: 70 frames for a greeting, however long each was. On CI's
// renderer that was 7 to 10 s and then over the 10 s the test above waits
// (main red, 10 Dec). Here each frame spins 120 ms from the moment it
// starts, so none starts sooner than 120 ms after the one before, whatever
// the machine, and the greeting's length is counted from the frames' own
// timestamps: each up to the 250 ms a frame may cover (frame-time.ts), so a
// machine slower still is not judged for it.
//
// The spin is timed from when the frame's callback runs, not from its
// timestamp: a frame's timestamp snaps to the display's refresh and can
// fall a refresh before the frame starts, so frames spun from it came
// 116.7 ms apart now and then, and the test's own premise (frames at least
// 120 ms apart) failed with the greeting right (#1403's CI, 17 Dec: 117.8
// ms on average; locally 5 of 10 runs on main under load).
const SLOW_FRAME_MS = 120;
const GREET_MS = 3500;
const FRAME_MS_MAX = 250;

test("at eight frames a second the greeting still lasts its 3.5 s", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
      timeout: 30_000,
    });
    // Each frame's time and what seat 0's rig plays in it.
    await page.evaluate((ms) => {
      const frames: { at: number; ran: number; state: string }[] = [];
      (window as any).__greetFrames = frames;
      const tick = (at: number) => {
        const ran = performance.now();
        frames.push({
          at,
          ran,
          state:
            document.querySelector<HTMLElement>(
              "#lobby-slot-0 .lobby-member-art",
            )?.dataset.rigState ?? "none",
        });
        while (performance.now() - ran < ms);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, SLOW_FRAME_MS);
    await fireParty(page, [pal]);
    const greeting = () =>
      page.evaluate(() => {
        const frames: { at: number; ran: number; state: string }[] = (
          window as any
        ).__greetFrames;
        const from = frames.findIndex((f) => f.state === "wave");
        const to =
          from < 0
            ? -1
            : frames.findIndex((f, i) => i > from && f.state !== "wave");
        return { from, to, frames: to < 0 ? [] : frames.slice(from, to + 1) };
      });
    await expect
      .poll(async () => (await greeting()).to, {
        timeout: 60_000,
        intervals: [250],
      })
      .toBeGreaterThan(0);
    const { frames } = await greeting();
    expect(frames.at(-1)!.state).toBe("idle");
    const gaps = frames.slice(1).map((f, i) => f.at - frames[i].at);
    const real = frames.at(-1)!.at - frames[0].at;
    // How far apart the frames really started (their callbacks' own time).
    const ranGaps = frames.slice(1).map((f, i) => f.ran - frames[i].ran);
    // What those frames may count: each whole, up to FRAME_MS_MAX.
    const counted = gaps.reduce((sum, g) => sum + Math.min(g, FRAME_MS_MAX), 0);
    const all = JSON.stringify({
      frames: gaps.length,
      real: Math.round(real),
      counted: Math.round(counted),
      slowest: Math.round(Math.max(...gaps)),
      quickestRun: Math.round(Math.min(...ranGaps)),
    });
    console.log("GREETING_FRAMES", all);
    // The premise: slow frames, each starting at least 120 ms after the one
    // before (far over the old 50 ms).
    expect(Math.min(...ranGaps), all).toBeGreaterThanOrEqual(SLOW_FRAME_MS);
    // The greeting took its 3.5 s of them, a frame or two either way (at
    // 50 ms a frame it took 70 frames: 8.4 s at this pace).
    expect(counted, all).toBeGreaterThan(GREET_MS - 2 * FRAME_MS_MAX);
    expect(counted, all).toBeLessThan(GREET_MS + 2 * FRAME_MS_MAX);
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
