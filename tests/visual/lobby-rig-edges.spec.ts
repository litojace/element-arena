import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";

// A fighter on the Lobby's stage is never cut while it moves (owner, 5 Dec:
// "coi chừng tướng bị lẹm chi tiết khi chuyển động"). Each rig draws on its
// own canvas, so what a greeting or a move throws past the canvas's edge is
// sliced off; it makes room for the fighter's own moves (lobbyPad in
// shop-preview-layout.ts), and the entrance the fighter wears plays on a
// canvas of its own with the room it needs (scene-canvas.ts). Every
// entrance in the game, worn by friends who join, greets with no ink cut at
// an edge the screen shows, and so do your own fighter's moves.
const ENTRANCES = [
  // The Shop's collections.
  "candy-entrance",
  "galaxy-entrance",
  "retro-entrance",
  "festival-entrance",
  "garden-entrance",
  "winter-entrance",
  "seaside-entrance",
  "steamworks-entrance",
  "borealis-entrance",
  "bubble-entrance",
  "portal-entrance",
  "smoke-entrance",
  "rainbow-entrance",
  // Raid rewards and the Journey.
  "lightning-strike",
  "firefall",
  "sunburst",
  "mountainborn",
  "riptide",
  "shadowstep",
  "dreamdrift",
  "comet-arrival",
  "nova-entrance",
  // Story mode's (journey.ts, STORY_ITEMS).
  "trails-end-entrance",
  // The seasons'.
  "season-tide-entrance",
  "season-aurora-entrance",
  "season-astral-entrance",
  "season-ember-entrance",
];
// Three champions of different shapes: wide frills, wings, a tall crest.
const CHARACTERS = ["tidefin", "lumoth", "cindrake"];
/** The friend who wears it (a player's name is 20 letters at most). */
const wearerOf = (entrance: string) => entrance.replace(/-entrance$/, "");
const ME = "11111111-1111-4111-8111-111111111111";

for (let g = 0; g < ENTRANCES.length; g += 3) {
  const group = ENTRANCES.slice(g, g + 3),
    wearers = group.map(wearerOf);
  test(`no fighter is cut at its canvas's edge while greeting: ${group.join(", ")}`, async ({
    browser,
  }) => {
    test.setTimeout(120_000);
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
      // Every 60 ms in the page: the opaque pixels on each canvas's outer
      // 2 px ring, the most seen per fighter, and the rig states seen.
      await page.evaluate(() => {
        const w = window as any;
        w.__edges = {};
        w.__states = {};
        const look = () => {
          for (const art of document.querySelectorAll<HTMLElement>(
            ".lobby-party > :not([hidden]) :is(.lobby-member-art, .lobby-fighter-art)",
          )) {
            // The scene's own canvas while one plays: what leaves the
            // fighter's there goes on on it (scene-canvas.spec.ts).
            const c =
              art.querySelector<HTMLCanvasElement>(".stage-scene") ??
              art.querySelector("canvas");
            if (!c?.width || !art.classList.contains("is-ready")) continue;
            const { width: cw, height: ch } = c;
            const d = c.getContext("2d")!.getImageData(0, 0, cw, ch).data;
            const at = (x: number, y: number) => d[(y * cw + x) * 4 + 3] > 40;
            const box = c.getBoundingClientRect();
            const rows = [
              ...(box.top > 0 ? [0, 1] : []),
              ...(box.bottom < innerHeight ? [ch - 2, ch - 1] : []),
            ];
            const columns = [
              ...(box.left > 0 ? [0, 1] : []),
              ...(box.right < innerWidth ? [cw - 2, cw - 1] : []),
            ];
            let ink = 0;
            for (let x = 0; x < cw; x++)
              for (const y of rows) if (at(x, y)) ink++;
            for (let y = 2; y < ch - 2; y++)
              for (const x of columns) if (at(x, y)) ink++;
            const name =
              art.closest(".lobby-member")?.querySelector("figcaption")
                ?.textContent ?? "you";
            w.__edges[name] = Math.max(w.__edges[name] ?? 0, ink);
            (w.__states[name] ??= []).push(art.dataset.rigState);
          }
        };
        // Right after a frame is painted, so it is read as the player sees
        // it: a seat may have moved since, for a friend who just joined, with
        // its canvas following in the next frame.
        const painted = new MessageChannel();
        painted.port1.onmessage = () => {
          look();
          w.__edgeTimer = setTimeout(next, 60);
        };
        const next = () =>
          requestAnimationFrame(() => painted.port2.postMessage(0));
        next();
      });
      await page.evaluate(
        ([me, group, characters, wearers]) =>
          (window as any).__sock.fire("party", {
            code: "PARTYR",
            leader: me,
            members: [
              { id: me, name: "tester", character: "voltkit" },
              ...(group as string[]).map((entrance, i) => ({
                id: `4444444${i}-4444-4444-8444-444444444444`,
                name: wearers[i],
                character: (characters as string[])[i],
                look: { entrance },
              })),
            ],
          }),
        [ME, group, CHARACTERS, wearers] as const,
      );
      // Each friend's rig loads, greets (3.5 s) and settles.
      await expect
        .poll(
          () =>
            page.evaluate(
              (names) =>
                (names as string[]).every((n) =>
                  ((window as any).__states[n] ?? []).includes("wave"),
                ),
              wearers,
            ),
          { timeout: 40_000 },
        )
        .toBe(true);
      await page.waitForTimeout(4500);
      if (g === 0)
        // Your own fighter's moves (a tap plays a line and a move).
        for (let i = 0; i < 4; i++) {
          await page.locator("#lobby-fighter-tap").click({ force: true });
          await page.waitForTimeout(1600);
        }
      const edges = await page.evaluate(() => {
        const w = window as any;
        clearTimeout(w.__edgeTimer);
        return w.__edges as Record<string, number>;
      });
      expect(Object.keys(edges).sort()).toEqual([...wearers, "you"].sort());
      expect(edges, "opaque pixels on a canvas's edge").toEqual(
        Object.fromEntries(Object.keys(edges).map((k) => [k, 0])),
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}
