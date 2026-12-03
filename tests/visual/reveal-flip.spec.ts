import { expect, test } from "@playwright/test";
import { createRoom, openLobby, openPlayPanel, pickRoomMode } from "./helpers";

// The Reveal's cards turn over smoothly and whole (owner, 1 Dec 2026: "load
// every picture before flipping, so it flips smoothly and doesn't blink
// because a picture hadn't loaded"). Two causes, two checks:
// - each fighter is one picture, decoded before any card starts to turn
//   (the inline art, thousands of elements, was first painted at the very
//   moment its card turned over);
// - a card drawn again mid-flip (someone is ready, snapshots keep coming)
//   goes on from exactly where it was: the flips used to be redrawn five
//   times a second, each time set back by up to 200 ms, so a face half
//   turned vanished and came back.
for (const mode of ["duel", "ffa"] as const)
  test(`the Reveal's cards turn over without a blink (${mode})`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 844, height: 390 });
    const errors = await openLobby(page);
    await page.evaluate(
      (mode) =>
        (window as any).__room("pvp", { mode, phase: "lobby", seats: 4 }),
      mode,
    );
    await openPlayPanel(page);
    await pickRoomMode(page, mode);
    await createRoom(page);
    await expect
      .poll(async () => {
        await page.evaluate(() => (window as any).__push());
        return page.locator(".room-screen .roster-room").count();
      })
      .toBe(1);
    // Every frame: each turning card's flip clock; and, the moment the
    // first card starts to turn, whether every card's picture can paint at
    // once (decoded: a new image of it is complete on the spot).
    await page.evaluate(() => {
      const w = window as any;
      w.__flip = {
        rewinds: [] as string[],
        undecoded: null as null | string[],
        redrawn: 0,
        midRedraws: 0,
        renamed: false,
        turned: false,
      };
      const last = new Map<number, number>();
      let cards: Element[] = [];
      const tick = () => {
        const now = Array.from(
          document.querySelectorAll("#arena-overlay .rv-card"),
        );
        const turning = now.some((c) => c.matches(".vs-flip:not(.is-waiting)"));
        if (turning) w.__flip.turned = true;
        if (cards.length && now.length && now[0] !== cards[0]) {
          w.__flip.redrawn++;
          if (turning) w.__flip.midRedraws++;
        }
        cards = now;
        if (turning && !w.__flip.undecoded)
          w.__flip.undecoded = now.flatMap((card, i) => {
            const bg = getComputedStyle(
              card.querySelector(".rv-art svg")!,
            ).backgroundImage;
            const url = bg.match(/url\("?([^")]+)"?\)/)?.[1];
            const probe = new Image();
            if (url) probe.src = url;
            return url && probe.complete ? [] : [`card ${i}`];
          });
        now.forEach((card, i) => {
          const a = card
            .querySelector(".rv-face")
            ?.getAnimations()
            .find((x) => (x as CSSAnimation).animationName === "vs-front-in");
          if (
            !a ||
            a.currentTime === null ||
            card.classList.contains("is-waiting")
          )
            return;
          const t = Number(a.currentTime);
          const before = last.get(i);
          if (
            before !== undefined &&
            t < before - 1 &&
            w.__flip.rewinds.length < 6
          )
            w.__flip.rewinds.push(
              `card ${i}: ${before.toFixed(0)} → ${t.toFixed(0)} ms`,
            );
          last.set(i, t);
        });
        // Mid-flip (the first frame the cards are seen turning, judged here
        // on the page so a slow renderer can't miss it), something on the
        // cards changes, a name, so the Reveal is drawn again: the cards
        // must carry on from where they were.
        if (turning && !w.__flip.renamed) {
          w.__flip.renamed = true;
          w.__snap.players.find((p: any) => p.id === "p2").name =
            "Kai the Second";
          w.__push();
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      // Snapshots keep coming while the cards turn.
      w.__flipPush = setInterval(() => w.__push(), 1000 / 30);
    });
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.phase = "briefing";
      w.__push();
    });
    // A card starts to turn: seen on the page, frame by frame. The flips
    // last about 2.4 s for four cards and start as the arena finishes
    // loading, when the page is busiest: on a slow runner the test's own
    // polling of the page missed that whole window now and then, though
    // the cards did turn (main red, issue 835; reproduced 1 in 6 at a 6x
    // slower CPU, the page's frames having seen 3.3 s of turning).
    await expect
      .poll(() => page.evaluate(() => (window as any).__flip.turned), {
        timeout: 30_000,
      })
      .toBe(true);
    await expect(page.locator("#arena-overlay .vs-flip")).toHaveCount(0, {
      timeout: 15_000,
    });
    const flip = await page.evaluate(() => {
      const w = window as any;
      clearInterval(w.__flipPush);
      return w.__flip;
    });
    console.log("REVEAL_FLIP", mode, JSON.stringify(flip));
    await expect(page.locator("#arena-overlay .rv-card")).toHaveCount(
      mode === "duel" ? 2 : 4,
    );
    expect(flip.midRedraws, "drawn again mid-flip").toBeGreaterThanOrEqual(1);
    expect(flip.rewinds, "a flip went back").toEqual([]);
    expect(
      flip.undecoded,
      "a face showed before its picture was ready",
    ).toEqual([]);
    expect(errors).toEqual([]);
  });
