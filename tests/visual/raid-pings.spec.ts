import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
  snap,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * A raider's signal (Stack, Revive, Bait) over their head is whole and
 * readable (battle/raid-ping-badges.ts): over every name plate and pillar,
 * above its raider's name (beside it under the raid's HUD), on nobody's
 * face, clear of the other raiders' names and signals. It was drawn in the
 * canvas, under the plates' HTML: on a phone the name and health bar hid it.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
type Spot = { x: number; y: number };
interface Scene {
  name: string;
  me: Spot;
  kai: Spot;
  rae: Spot;
  /** Raider id → their signal. */
  pings: Record<string, "stack" | "revive" | "bait">;
  downed?: string;
}
// Kai stands in front of a pillar: its top is behind his name.
const MID = {
  me: { x: 700, y: 560 },
  kai: { x: 830, y: 540 },
  rae: { x: 960, y: 560 },
};
const SCENES: Scene[] = [
  { name: "stack", ...MID, pings: { p2: "stack" } },
  { name: "revive", ...MID, pings: { p2: "revive" }, downed: "p2" },
  { name: "bait", ...MID, pings: { p2: "bait" } },
  {
    name: "side-by-side",
    ...MID,
    rae: { x: 915, y: 545 },
    pings: { p2: "stack", p3: "bait" },
  },
  {
    // Close together, all three signalling: beside a name is often a
    // teammate's face.
    name: "crowded",
    me: { x: 700, y: 200 },
    kai: { x: 830, y: 130 },
    rae: { x: 960, y: 150 },
    pings: { p2: "stack", p3: "bait", me: "stack" },
  },
  {
    // At the court's top edge, where above a name is under the HUD.
    name: "top",
    me: { x: 700, y: 330 },
    kai: { x: 830, y: 90 },
    rae: { x: 960, y: 110 },
    pings: { me: "stack", p2: "stack", p3: "bait" },
  },
];
/** Kai up at the court's top on Prismell: his name is behind the line. */
const BEHIND_LINE: Scene = {
  name: "behind-line",
  me: { x: 700, y: 560 },
  kai: { x: 800, y: 140 },
  rae: { x: 1000, y: 560 },
  pings: { p2: "stack" },
};

/** The fake raid's snapshot `n` more times, a beat apart. */
async function beats(page: Page, n: number) {
  for (let i = 0; i < n; i++) {
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.time += 0.2;
      w.__push();
    });
    await page.waitForTimeout(100);
  }
}

/** The raiders at their spots, with their signals up. */
const stage = (page: Page, scene: Scene) =>
  page.evaluate((scene) => {
    const w = window as any,
      s = w.__snap;
    s.phase = "playing";
    const find = (id: string) => s.players.find((p: any) => p.id === id);
    if (!find("p3"))
      s.players.push({
        ...structuredClone(find("p2")),
        id: "p3",
        name: "Rae",
        character: "tidefin",
      });
    s.raid.warnings = [];
    s.raid.downed = {};
    for (const [id, at] of [
      ["me", scene.me],
      ["p2", scene.kai],
      ["p3", scene.rae],
    ] as const)
      Object.assign(find(id), { vx: 0, vy: 0, hp: 100, ...at });
    if (scene.downed) {
      s.raid.downed[scene.downed] = { progress: 0.3 };
      find(scene.downed).hp = 0;
    }
    s.raid.pings = Object.entries(scene.pings).map(([playerId, kind], i) => ({
      id: 9000 + i,
      playerId,
      kind,
      until: s.time + 600,
    }));
    w.__push();
  }, scene);

/** Every signal on the page and what is wrong with it. */
const signals = (page: Page) =>
  page.evaluate(() => {
    type Box = { left: number; top: number; right: number; bottom: number };
    const boxOf = (e: Element): Box => {
      const r = e.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    };
    const meet = (a: Box, b: Box) =>
      a.left < b.right - 0.5 &&
      b.left < a.right - 0.5 &&
      a.top < b.bottom - 0.5 &&
      b.top < a.bottom - 0.5;
    const z = (e: Element) => Number(getComputedStyle(e).zIndex);
    const game = boxOf(document.getElementById("game")!),
      hud = boxOf(document.getElementById("raid-hud")!),
      pad = document.querySelector(".touch-pad");
    const plates = Array.from(
      document.querySelectorAll<HTMLElement>(".battle-nameplate"),
    ).filter((e) => !e.hidden && e.getBoundingClientRect().width > 0);
    const badges = Array.from(
      document.querySelectorAll<HTMLElement>(".raid-ping"),
    ).filter((e) => !e.hidden);
    const problems: string[] = [];
    const shown: Record<string, string> = {};
    for (const badge of badges) {
      const id = badge.dataset.raider!,
        box = boxOf(badge);
      shown[id] = badge.dataset.ping!;
      const bad = (what: string) => problems.push(`${id}: ${what}`);
      if (getComputedStyle(badge).opacity !== "1") bad("not at full strength");
      if (box.right - box.left < 27.5) bad("too small");
      if (box.top < hud.bottom) bad("under the raid's HUD");
      if (box.left < game.left || box.right > game.right)
        bad("off the screen's side");
      if (pad && z(badge) >= z(pad)) bad("over the touch controls");
      for (const plate of plates) {
        const at = boxOf(plate),
          whose = plate.dataset.fighter;
        const over =
          plate.parentElement === badge.parentElement &&
          z(badge) === z(plate) &&
          !!(
            plate.compareDocumentPosition(badge) &
            Node.DOCUMENT_POSITION_FOLLOWING
          );
        if (!over) bad(`under ${whose}'s plate`);
        if (meet(box, at)) bad(`on ${whose}'s plate`);
        // A face is under its plate, about a plate's height tall.
        const face = {
          left: (at.left + at.right) / 2 - 14,
          right: (at.left + at.right) / 2 + 14,
          top: at.bottom,
          bottom: at.bottom + 30,
        };
        if (meet(box, face)) bad(`on ${whose}'s face`);
      }
      for (const other of badges)
        if (other !== badge && meet(box, boxOf(other)))
          bad(`on ${other.dataset.raider}'s signal`);
    }
    const above = Object.fromEntries(
      badges.map((badge) => {
        const plate = plates.find(
          (p) => p.dataset.fighter === badge.dataset.raider,
        );
        return [
          badge.dataset.raider!,
          !!plate && boxOf(badge).bottom <= boxOf(plate).top,
        ];
      }),
    );
    return { shown, problems, above };
  });

for (const size of SIZES)
  test(`a raider's signal is whole over the names (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("raid", { boss: "grumblecrag" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      if (size.island) await setInsets(page, ISLAND);
      for (const scene of SCENES) {
        await stage(page, scene);
        await beats(page, 8);
        // Until the raiders and the camera have settled: both move on the
        // game's clock, slower on CI's renderer than the wall's.
        const seen = () => signals(page);
        try {
          await expect
            .poll(
              async () => {
                await beats(page, 1);
                const { shown, problems } = await seen();
                return { shown, problems };
              },
              { timeout: 20_000, message: `${scene.name}: signals and faults` },
            )
            .toEqual({ shown: scene.pings, problems: [] });
        } finally {
          await snap(page, info, `raid-ping-${size.name}-${scene.name}`);
        }
        if (scene.name !== "top" && scene.name !== "crowded")
          for (const [id, above] of Object.entries((await seen()).above))
            expect(above, `${scene.name}: ${id}'s is above the name`).toBe(
              true,
            );
      }

      // A chat bubble from the same raider sits clear of the signal.
      await stage(page, SCENES[0]);
      await beats(page, 8);
      await page.evaluate(() => {
        const plate = document.querySelector(
          '.battle-nameplate[data-fighter="p2"]',
        )!;
        const bubble = document.createElement("span");
        bubble.className = "chat-bubble";
        bubble.textContent = "Thanks!";
        bubble.style.opacity = "1";
        plate.append(bubble);
      });
      await expect
        .poll(() =>
          page.evaluate(() => {
            const at = (s: string) =>
              document.querySelector(s)!.getBoundingClientRect();
            return at(".raid-ping").top - at(".chat-bubble").bottom >= 0;
          }),
        )
        .toBe(true);
      await snap(page, info, `raid-ping-${size.name}-chat`);

      // Over, it fades and leaves nothing behind.
      await page.evaluate(() => {
        const w = window as any;
        w.__snap.raid.pings = [];
        w.__push();
      });
      await expect(page.locator(".raid-ping")).toHaveCount(0);
      await expect(page.locator(".battle-nameplate.has-ping")).toHaveCount(0);

      // A name behind the line under the boss bar fades (callout-cover.ts);
      // its raider's signal keeps its full strength, below the line.
      await page.evaluate(() => {
        document.querySelector(".chat-bubble")?.remove();
        const w = window as any;
        w.__room("raid", { boss: "prismatail" });
        w.__push();
      });
      await stage(page, {
        ...BEHIND_LINE,
        kai: { x: 800, y: size.phone ? 140 : 60 },
      });
      try {
        await expect
          .poll(
            async () => {
              await beats(page, 1);
              const faded = await page
                .locator('.battle-nameplate[data-fighter="p2"]')
                .evaluate((e) => Number(getComputedStyle(e).opacity) <= 0.3);
              const { shown, problems } = await signals(page);
              return { faded, shown, problems };
            },
            { timeout: 20_000, message: "behind the line: signal and faults" },
          )
          .toEqual({ faded: true, shown: BEHIND_LINE.pings, problems: [] });
      } finally {
        await snap(page, info, `raid-ping-${size.name}-behind-line`);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
