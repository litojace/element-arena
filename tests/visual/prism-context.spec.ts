import { expect, test, type Page } from "@playwright/test";

import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { PRISM_NAMES, prismNameContrast, prismNameRoom } from "./prism-names";
import { uncountClicks } from "./uncounted-clicks";

/**
 * Prismatail's Turn mirror / Look away on phones (owner, 24 Nov and 22 Dec
 * 2026): two round buttons round Dash, as on a tablet or fold (side by side
 * left of the target button where the arc has no room), both always showing. Turn mirror dims with no mirror
 * in reach; Look away lights up while Glare winds up, with the wind-up as a
 * ring. Each drawn icon sits on its circle's centre.
 */
const SIZES = [
  { width: 852, height: 393 },
  { width: 844, height: 390 },
  { width: 667, height: 375 },
  { width: 568, height: 320 },
  // Squat: the boss bar is just above, so the pair stays in a row level with
  // the target button, left of the cluster.
  { width: 844, height: 280 },
];

async function setHero(page: Page, x: number, y: number) {
  await page.evaluate(
    ([x, y]) => {
      const w = window as any;
      const me = w.__snap.players.find((p: any) => p.id === "me");
      me.x = x;
      me.y = y;
      w.__snap.raid.warnings = w.__snap.raid.warnings.filter(
        (v: any) => v.kind === "glare",
      );
      w.__snap.time += 0.1;
      w.__push();
    },
    [x, y],
  );
}
/** The buttons that show, each with its box and its icon's centre offset. */
const shown = (page: Page) =>
  page.evaluate(() =>
    Array.from(
      document.querySelectorAll<HTMLElement>("#raid-prism-controls button"),
    )
      .filter((b) => b.offsetWidth > 0)
      .map((b) => {
        const r = b.getBoundingClientRect(),
          icon = b.querySelector("svg")!.getBoundingClientRect();
        return {
          kind: b.hasAttribute("data-prism-away") ? "away" : "turn",
          ready: b.hasAttribute("data-ready"),
          x: r.x,
          y: r.y,
          width: r.width,
          height: r.height,
          dx: icon.x + icon.width / 2 - (r.x + r.width / 2),
          dy: icon.y + icon.height / 2 - (r.y + r.height / 2),
          ring: getComputedStyle(b, "::before").backgroundImage,
        };
      }),
  );

/** Its pop-in over (a busy CI runner starts it late): measure after. */
const settled = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      Array.from(
        document.querySelectorAll<HTMLElement>("#raid-prism-controls button"),
      ).flatMap((b) => b.getAnimations().map((a) => a.finished)),
    ).then(() => undefined),
  );

/** How far the pair is off its slot's two ends (0 when in place): a row, or
 * Look away in the bottom-left corner and Turn mirror in the top-right one. */
const offSlot = (page: Page) =>
  page.evaluate(() => {
    const b = Array.from(
      document.querySelectorAll<HTMLElement>("#raid-prism-controls button"),
    ).filter((b) => b.offsetWidth > 0);
    if (b.length !== 2) return Infinity;
    const slot = document.querySelector(".touch-buttons .touch-context")!,
      s = slot.getBoundingClientRect(),
      [turn, away] = b.map((e) => e.getBoundingClientRect()),
      arc = slot.classList.contains("is-arc"),
      [l, r] = arc ? [away, turn] : [turn, away];
    return Math.round(
      Math.max(
        Math.abs(l.x - s.x),
        Math.abs(r.right - s.right),
        Math.abs(arc ? l.bottom - s.bottom : l.y - s.y),
        Math.abs(r.y - s.y),
      ),
    );
  });

/** Look away's color. */
const fill = (page: Page) =>
  page
    .locator("[data-prism-away]")
    .evaluate((e) => getComputedStyle(e).backgroundColor);

for (const size of SIZES)
  test(`Prismatail's Turn mirror and Look away show together, top right, centred, at ${size.width}x${size.height}`, async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: size,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("raid", { boss: "prismatail" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      await expect(page.locator("#raid-prism-controls")).toHaveClass(
        /is-context/,
      );
      // The cluster settles after the fight starts (slower on CI): measure
      // once two reads agree.
      const boxes = () =>
        page.evaluate(() => {
          const all = (selector: string) =>
            Array.from(document.querySelectorAll(selector)).map((e) => {
              const r = e.getBoundingClientRect();
              return { x: r.x, y: r.y, width: r.width, height: r.height };
            });
          const box = (selector: string) => all(selector)[0];
          return {
            hud: box(".raid-elapsed"),
            buttons: all(".touch-buttons > button"),
            pair: all("#raid-prism-controls button"),
          };
        });
      let last = "";
      await expect
        .poll(async () => {
          const now = JSON.stringify(await boxes());
          const same = now === last;
          last = now;
          return same;
        })
        .toBe(true);
      const { hud, buttons, pair } = JSON.parse(last) as Awaited<
        ReturnType<typeof boxes>
      >;
      const arc = size.width >= 640 && size.height >= 360;
      expect(
        await page
          .locator(".touch-context")
          .evaluate((e) => e.classList.contains("is-arc")),
      ).toBe(arc);
      // Clear of the clock, and a finger's slip clear of every other button.
      type Box = (typeof pair)[number];
      const gap = (a: Box, b: Box) =>
        Math.hypot(
          a.x + a.width / 2 - b.x - b.width / 2,
          a.y + a.height / 2 - b.y - b.height / 2,
        ) -
        (a.width + b.width) / 2;
      expect(pair).toHaveLength(2);
      for (const p of pair) {
        expect(
          p.x < hud.x + hud.width &&
            p.x + p.width > hud.x &&
            p.y < hud.y + hud.height &&
            p.y + p.height > hud.y,
          "over the clock",
        ).toBe(false);
        for (const b of buttons)
          expect(gap(p, b)).toBeGreaterThanOrEqual(arc ? 10 : 4);
      }

      // Far from every mirror, no Glare: both show, neither lit.
      await setHero(page, 300, 780);
      await expect
        .poll(async () =>
          (await shown(page)).map((b) => `${b.kind}:${b.ready}`),
        )
        .toEqual(["turn:false", "away:false"]);
      await expect.poll(() => offSlot(page)).toBeLessThanOrEqual(1);
      // Their names read in full there too: only the discs dim.
      for (const contrast of await prismNameContrast(page))
        expect(contrast).toBeGreaterThanOrEqual(4.5);
      // In every language they read as two names, not one line.
      if (size.width >= 667 && size.height >= 375)
        for (const { language, names } of PRISM_NAMES) {
          const room = await prismNameRoom(page, names);
          expect(room.names, `${language} names apart`).toBeGreaterThanOrEqual(
            8,
          );
          expect(
            room.buttons,
            `${language} name over a button`,
          ).toBeGreaterThanOrEqual(4);
        }

      // By a mirror: Turn mirror lights up; round, its icon centred.
      const mirror = await page.evaluate(
        () => (window as any).__snap.raid.mirrors[2],
      );
      await setHero(page, mirror.x + 70, mirror.y + 40);
      await expect
        .poll(async () =>
          (await shown(page)).map((b) => `${b.kind}:${b.ready}`),
        )
        .toEqual(["turn:true", "away:false"]);
      await settled(page);
      await snap(
        page,
        test.info(),
        `prism-pair-${size.width}x${size.height}-mirror`,
      );
      for (const b of await shown(page)) {
        expect(Math.abs(b.width - b.height)).toBeLessThanOrEqual(1);
        expect(Math.abs(b.dx)).toBeLessThanOrEqual(1);
        expect(Math.abs(b.dy)).toBeLessThanOrEqual(1);
      }

      // Glare winds up: Look away takes the slot, with its wind-up ring.
      await page.evaluate(() => {
        const w = window as any,
          s = w.__snap,
          boss = s.players.find((p: any) => p.raidBoss);
        s.raid.warnings = [
          {
            id: 901,
            kind: "glare",
            startedAt: s.time - 1,
            at: s.time + 1,
            x: boss.x,
            y: boss.y,
            tx: boss.x,
            ty: boss.y,
            radius: 900,
          },
        ];
        w.__push();
      });
      await expect
        .poll(async () =>
          (await shown(page)).map((b) => `${b.kind}:${b.ready}`),
        )
        .toEqual(["turn:true", "away:true"]);
      await expect.poll(() => offSlot(page)).toBeLessThanOrEqual(1);
      await snap(
        page,
        test.info(),
        `prism-pair-${size.width}x${size.height}-glare`,
      );
      const away = (await shown(page)).find((b) => b.kind === "away")!;
      expect(Math.abs(away.dx)).toBeLessThanOrEqual(1);
      expect(Math.abs(away.dy)).toBeLessThanOrEqual(1);
      expect(away.ring).toContain("conic-gradient");
      for (const contrast of await prismNameContrast(page))
        expect(contrast).toBeGreaterThanOrEqual(4.5);

      // Amber while there is time, then red with the boss's own eye.
      const late = () =>
        page
          .locator("[data-prism-away]")
          .evaluate((e) => e.hasAttribute("data-late"));
      expect(await late()).toBe(false);
      const amber = await fill(page);
      await page.evaluate(() => {
        const w = window as any,
          glare = w.__snap.raid.warnings[0];
        glare.startedAt = w.__snap.time - 1.6;
        glare.at = w.__snap.time + 0.4;
        w.__push();
      });
      await expect.poll(late).toBe(true);
      await expect.poll(() => fill(page)).not.toBe(amber);
      const red = await fill(page);

      // Held, it changes again: cream, as whatever is chosen.
      await page
        .locator("[data-prism-away]")
        .dispatchEvent("pointerdown", { pointerId: 7, pointerType: "touch" });
      await expect.poll(() => fill(page)).not.toBe(red);
      expect(await fill(page)).not.toBe(amber);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("a thumb that lands on Dash's edge still dashes, and just past it presses neither boss button", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("raid", { boss: "prismatail" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await expect(page.locator(".touch-context")).toHaveClass(/is-arc/);
    const mirror = await page.evaluate(
      () => (window as any).__snap.raid.mirrors[2],
    );
    // Turn mirror takes a press only by a mirror.
    await setHero(page, mirror.x + 70, mirror.y + 40);
    await expect(page.locator("[data-prism-turn]")).toBeEnabled();
    await settled(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__pressed = [];
      document.addEventListener(
        "pointerdown",
        (e) => {
          const b = (e.target as Element).closest<HTMLElement>("button");
          w.__pressed.push(
            b?.dataset.action ??
              (b?.hasAttribute("data-prism-turn")
                ? "turn"
                : b?.hasAttribute("data-prism-away")
                  ? "away"
                  : "none"),
          );
        },
        true,
      );
    });
    const center = async (selector: string) => {
      const b = (await page.locator(selector).boundingBox())!;
      return { x: b.x + b.width / 2, y: b.y + b.height / 2, r: b.width / 2 };
    };
    const dash = await center('.touch-buttons [data-action="dash"]');
    for (const neighbor of ["[data-prism-away]", "[data-prism-turn]"]) {
      const to = await center(neighbor),
        far = Math.hypot(to.x - dash.x, to.y - dash.y);
      const tapAt = async (fromCenter: number) => {
        await page.evaluate(() => ((window as any).__pressed.length = 0));
        await page.touchscreen.tap(
          dash.x + ((to.x - dash.x) * fromCenter) / far,
          dash.y + ((to.y - dash.y) * fromCenter) / far,
        );
        return page.evaluate(() => (window as any).__pressed as string[]);
      };
      expect(await tapAt(dash.r - 2), neighbor).toEqual(["dash"]);
      const past = await tapAt(dash.r + 6);
      expect(past, neighbor).toHaveLength(1);
      expect(["turn", "away"], neighbor).not.toContain(past[0]);
      expect(await tapAt(far), neighbor).toEqual([
        neighbor.includes("turn") ? "turn" : "away",
      ]);
    }
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("Turn mirror acts on the touch: one step at once, no attack, with the other thumb on the stick", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await exposeBattleGame(page, "__mirrorGame");
    const errors = await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("raid", { boss: "prismatail" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    const mirror = await page.evaluate(
      () => (window as any).__snap.raid.mirrors[2],
    );
    await setHero(page, mirror.x + 70, mirror.y + 40);
    const button = page.locator("[data-prism-turn]");
    await expect(button).toBeEnabled();
    await settled(page);
    await page.evaluate(() => {
      const w = window as any,
        before = w.__emit;
      w.__turns = [];
      w.__attacks = 0;
      w.__moves = 0;
      w.__emit = (event: string, data: any) => {
        if (event === "turn-mirror") w.__turns.push(data);
        if (event === "input" && data.basic) w.__attacks++;
        if (event === "input" && (data.dx || data.dy)) w.__moves++;
        before?.(event, data);
      };
    });
    /** What the app sent, and how many steps the arrow stands from its start. */
    const seen = () =>
      page.evaluate((start) => {
        const w = window as any,
          floor = w.__mirrorGame.scene
            .getScene("arena")
            .children.list.find((o: any) => o.name === "atrium-floor"),
          arrow = floor.list.filter(
            (o: any) => o.name === "atrium-arrow" && o.visible,
          )[2];
        return {
          turns: w.__turns.map((t: any) => [t.n, t.mirror]),
          attacks: w.__attacks,
          steps:
            (Math.round((arrow.rotation - start) / (Math.PI / 4)) + 16) % 8,
        };
      }, mirror.angle);
    const cdp = await context.newCDPSession(page);
    const touch = (
      type: "touchStart" | "touchEnd",
      touchPoints: { x: number; y: number; id: number }[],
    ) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    const b = (await button.boundingBox())!;
    const stick = { x: 130, y: 270, id: 1 },
      thumb = { x: b.x + b.width / 2, y: b.y + b.height / 2, id: 2 };
    await touch("touchStart", [stick]);
    await touch("touchStart", [stick, thumb]);
    // Still down, and the server hasn't answered: it has turned already.
    await expect.poll(seen).toEqual({ turns: [[1, 2]], attacks: 0, steps: 1 });
    // The release (and its click) is not a second tap.
    await touch("touchEnd", [stick]);
    await page.waitForTimeout(400);
    expect(await seen()).toEqual({ turns: [[1, 2]], attacks: 0, steps: 1 });
    await touch("touchEnd", []);
    // One thumb alone, whose tap ends in a click.
    await page.touchscreen.tap(thumb.x, thumb.y);
    await expect.poll(seen).toMatchObject({
      turns: [
        [1, 2],
        [2, 2],
      ],
      attacks: 0,
    });
    // The keyboard has only the click.
    await button.press("Enter");
    await expect.poll(seen).toMatchObject({
      turns: [
        [1, 2],
        [2, 2],
        [3, 2],
      ],
      attacks: 0,
    });
    // The server's answer changes nothing on the screen.
    const angle = mirror.angle + (Math.PI * 3) / 4;
    await page.evaluate((angle) => {
      const w = window as any;
      w.__snap.raid.mirrors[2].angle = angle;
      w.__snap.raid.mirrorTurns = { me: 3 };
      w.__snap.time += 0.1;
      w.__push();
    }, angle);
    await expect.poll(async () => (await seen()).steps).toBe(3);
    await snap(page, test.info(), "prism-turned");
    // A tap whose click the browser counts 0 is still one tap.
    await uncountClicks(page);
    await page.touchscreen.tap(thumb.x, thumb.y);
    await expect.poll(async () => (await seen()).turns.length).toBe(4);
    await page.waitForTimeout(400);
    expect((await seen()).turns).toHaveLength(4);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
