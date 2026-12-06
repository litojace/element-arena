import { expect, test, type Page } from "@playwright/test";
import {
  box,
  inside,
  openHub as openHubOnly,
  openPlayPanel,
  snap,
  pickRoomMode,
  createRoom,
  skipTour,
} from "./helpers";
import {
  ISLAND,
  closeSpot,
  inkOffset,
  layoutProblems,
  setInsets,
} from "./ui-measure";

// UI remodel step 5 (docs/ui-remodel/PLAN.md): the raid room, as the owner
// approved (images/mockups/room-*.webp): the seats on the left, the roster
// as the picker on the right (Details, Lock in, Ready bottom right), no
// rail, no drawer on phones; the picker's corner leaves the room. The PvP
// rooms are the pick room since 5 Dec 2026 (screens/pick-room-view.ts):
// your side, the fighter on show with one Lock in over every fighter, the
// other side; its top bar's red button leaves. Measured at the review sizes
// with ui-measure.ts (pick-room.spec.ts measures the pick room closer).

/** The hub, past the Lobby tour (PLAY opens the mode screen). */
async function openHub(page: Page) {
  await skipTour(page);
  return openHubOnly(page);
}
const SIZES = [
  { name: "1720x1392", width: 1720, height: 1392, phone: false },
  { name: "1440x900", width: 1440, height: 900, phone: false },
  { name: "1280x720", width: 1280, height: 720, phone: false },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
];

/** Enter a prepared room: a raid (from its boss page) or a PvP mode. */
async function enterRoom(page: Page, kind: "raid" | "duel" | "teams" | "ffa") {
  await page.evaluate((kind) => {
    const w = window as any;
    w.__events = [];
    w.__emit = (ev: string, data: unknown) => w.__events.push([ev, data]);
    if (kind === "raid") {
      w.__room("raid", { boss: "grumblecrag" });
      w.__snap.phase = "lobby";
      w.__snap.players = w.__snap.players.filter((p: any) => !p.raidBoss);
    } else
      w.__room("pvp", {
        mode: kind,
        phase: "lobby",
        seats: kind === "ffa" ? 3 : undefined,
      });
  }, kind);
  if (kind === "raid") {
    await page.click('.lobby-rail [data-lobby-action="raids"]');
    await page.click('[data-raid-card="grumblecrag"]');
    await page.click('[data-ui-raid-play="party"]');
    await page.click('[data-raid-start="party"]');
  } else {
    // PLAY → Private room → the room type → Create.
    await openPlayPanel(page);
    await pickRoomMode(page, kind);
    await createRoom(page);
  }
  const shown =
    kind === "raid"
      ? ".room-screen .roster-room"
      : ".room-screen.is-pick > .pick-room";
  await expect
    .poll(async () => {
      await page.evaluate(() => (window as any).__push());
      return page.locator(shown).count();
    })
    .toBe(1);
}
/** Is a colour red by its hue (Poster's colours may come back as oklch()). */
const isRed = (page: Page, selector: string, what: "background" | "icon") =>
  page.locator(selector).evaluate((el, what) => {
    const cx = document.createElement("canvas").getContext("2d")!;
    cx.fillStyle =
      what === "background"
        ? getComputedStyle(el).backgroundColor
        : getComputedStyle(el.querySelector("svg")!).color;
    cx.fillRect(0, 0, 1, 1);
    const [r, g, b] = cx.getImageData(0, 0, 1, 1).data;
    return r >= 180 && r - g >= 80 && r - b >= 60;
  }, what);
const events = (page: Page, name: string) =>
  page.evaluate(
    (name) =>
      (window as any).__events
        .filter(([ev]: [string]) => ev === name)
        .map(([, data]: [string, unknown]) => data),
    name,
  );

for (const size of SIZES)
  for (const kind of ["raid", "teams"] as const)
    test(`the ${kind} room at ${size.name}`, async ({ browser }, info) => {
      test.setTimeout(150_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        const errors = await openHub(page);
        const inset = size.island ? ISLAND : undefined;
        if (inset) await setInsets(page, inset);
        await enterRoom(page, kind);
        const safe = {
          x: inset?.left ?? 0,
          y: 0,
          width: size.width - (inset?.left ?? 0) - (inset?.right ?? 0),
          height: size.height - (inset?.bottom ?? 0),
        };
        // No rail and no drawer in a room.
        await expect(page.locator(".lobby-rail")).toHaveCount(0);
        await expect(page.locator(".lobby-room-drawer")).toHaveCount(0);
        if (kind === "raid") {
          const seats = page.locator(".room-seats");
          const picker = page.locator(".room-screen .roster-room");
          // The seats and the picker side by side, both in sight, never
          // overlapping.
          await expect(seats).toBeVisible();
          const s = await box(page, ".room-seats");
          const p = await box(page, ".room-screen .roster-room");
          expect(s.x + s.width).toBeLessThanOrEqual(p.x);
          for (const b of [s, p]) expect(inside(b, safe)).toBe(true);
          await expect(seats.locator(".room-banner-name")).toHaveText(
            "Cragmuff",
          );
          await expect(seats.locator(".room-seat")).toHaveCount(4);
          await expect(seats.locator("[data-room-invite]")).toHaveCount(2);
          await expect(picker.locator(".ui-kicker")).toContainText(
            "Raid room · Cragmuff",
          );
          // Details · Lock in · Ready, bottom right; the corner leaves.
          const acts = picker.locator(".ui-panel-foot .ui-actions > .ui-btn");
          await expect(acts).toHaveCount(3);
          await expect(acts.last()).toHaveAttribute("id", "ready");
          await expect(picker.locator(".ui-close")).toHaveAttribute(
            "aria-label",
            "Leave the room",
          );
          // Leaving is red (owner, 6 Nov): the icon and its outline (a
          // border, or in Poster a ring drawn inside the masthead's ink
          // block). Red by its hue: the old look's pink and Poster's red
          // both are; white or the element colour are not.
          expect(
            await picker.locator("#leave").evaluate((el) => {
              const rgb = (c: string) => {
                const cx = document.createElement("canvas").getContext("2d")!;
                cx.fillStyle = c;
                cx.fillRect(0, 0, 1, 1);
                return [...cx.getImageData(0, 0, 1, 1).data.slice(0, 3)];
              };
              const red = (c: string) => {
                const [r, g, b] = rgb(c);
                return r >= 200 && r - g >= 80 && r - b >= 60;
              };
              const cs = getComputedStyle(el);
              const outline =
                parseFloat(cs.borderTopWidth) > 0
                  ? cs.borderTopColor
                  : (cs.boxShadow.match(/(rgba?|oklch|color)\([^)]*\)/)?.[0] ??
                    "transparent");
              return {
                icon: red(getComputedStyle(el.querySelector("svg")!).color),
                outline: red(outline),
              };
            }),
          ).toEqual({ icon: true, outline: true });
        } else {
          // The pick room: your side, the middle, their side, side by side
          // and in sight; the old seats column and roster are gone.
          await expect(page.locator(".room-seats")).toHaveCount(0);
          await expect(page.locator(".room-screen .roster-room")).toHaveCount(
            0,
          );
          const room = page.locator(".pick-room");
          const mine = await box(page, ".pr-side.is-mine");
          const mid = await box(page, ".pr-center");
          const theirs = await box(page, ".pr-side.is-theirs");
          expect(mine.x + mine.width).toBeLessThanOrEqual(mid.x + 0.5);
          expect(mid.x + mid.width).toBeLessThanOrEqual(theirs.x + 0.5);
          for (const b of [mine, mid, theirs, await box(page, ".pr-top")])
            expect(inside(b, safe)).toBe(true);
          // Two to a side, blue (yours) and red; the host shuffles.
          await expect(room.locator(".pr-side")).toHaveCount(2);
          await expect(room.locator(".pr-side.is-mine .pr-seat")).toHaveCount(
            2,
          );
          await expect(room.locator(".pr-side.is-theirs .pr-seat")).toHaveCount(
            2,
          );
          await expect(room.locator("#shuffle")).toBeVisible();
          await expect(room.locator(".pr-mode-name")).toHaveText("2v2 Teams");
          await expect(room.locator(".pr-side-title").first()).toHaveText(
            "Blue team",
            { ignoreCase: true },
          );
          // One Lock in, on the fighter on show; the top bar's red button
          // leaves the room.
          await expect(room.locator(".pr-cta")).toHaveCount(1);
          await expect(room.locator(".pr-cta")).toHaveAttribute(
            "data-pick-lock",
            "voltkit",
          );
          await expect(room.locator("#leave")).toHaveAttribute(
            "aria-label",
            "Leave the room",
          );
          // Leaving is red (owner, 5 Dec): a bare red icon, as the room's
          // other icons are bare (the Lobby's gear and chat).
          expect(await isRed(page, "#leave", "icon")).toBe(true);
        }
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(500);
        if (kind === "raid")
          expect(await closeSpot(page)).toEqual([
            size.phone
              ? { right: 7, top: 7, size: 32 }
              : { right: 11, top: 11, size: 44 },
          ]);
        expect(
          await layoutProblems(page, { inset, phone: size.phone }),
        ).toEqual([]);
        // Labels centred on their buttons (measured on the pixels).
        for (const sel of kind === "raid"
          ? ["#ready", "[data-roster-details]"]
          : [".pr-cta", "#leave"]) {
          const ink = await inkOffset(page, page.locator(sel).first());
          expect(
            Math.abs(ink.dx),
            `${sel} ${ink.dx},${ink.dy}`,
          ).toBeLessThanOrEqual(1);
        }
        await snap(page, info, `room-${kind}-${size.name}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

/** Your seat in the pick room, and its state. */
const mySeat = ".pick-room .pr-side.is-mine [data-me]";

test("Lock in, Ready and Leave go to the room's calls", async ({ page }) => {
  const errors = await openHub(page);
  await enterRoom(page, "duel");
  const room = page.locator(".pick-room");
  // Look at a fighter, lock it in: one press locks it and readies you; the
  // server is asked and the seat follows.
  await room.locator('[data-pick-focus="cindrake"]').click();
  await expect(room.locator(".pr-splash-name")).toHaveText("Cindrake");
  await room.locator('.pr-cta[data-pick-lock="cindrake"]').click();
  await expect(room.locator(".pr-cta.is-ready")).toBeVisible();
  expect(await events(page, "select")).toEqual(["cindrake"]);
  expect(await events(page, "ready")).toHaveLength(1);
  await expect(page.locator(`${mySeat} .pr-seat-fighter`)).toContainText(
    "Cindrake",
  );
  await expect(page.locator(`${mySeat} .pr-state.is-ready`)).toContainText(
    "Ready",
  );
  // While ready the fighters wait; Change cancels Ready (and the lock).
  await expect(room.locator('[data-pick-focus="tidefin"]')).toBeDisabled();
  await room.locator(".pr-change").click();
  expect(await events(page, "ready")).toHaveLength(2);
  await expect(page.locator(`${mySeat} .pr-state`)).toContainText("Choosing");
  await expect(room.locator(".pr-change")).toHaveCount(0);
  // Another fighter: locked in first, then ready.
  await room.locator('[data-pick-focus="tidefin"]').click();
  await room.locator('.pr-cta[data-pick-lock="tidefin"]').click();
  await expect(room.locator(".pr-cta.is-ready")).toBeVisible();
  expect((await events(page, "select")).at(-1)).toBe("tidefin");
  expect(await events(page, "ready")).toHaveLength(3);
  // Escape doesn't leave the room.
  await page.keyboard.press("Escape");
  await expect(page.locator(".pick-room")).toHaveCount(1);
  // No party rules in a private room any more; the red button leaves it.
  await expect(page.locator(".room-rules, [data-mutator]")).toHaveCount(0);
  await page.click("#leave");
  await expect(page.locator("#lobby-play")).toBeVisible();
  await expect(page.locator(".room-screen")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("Lock in works on the fighter you came with from the Lobby", async ({
  page,
}) => {
  const errors = await openHub(page);
  await enterRoom(page, "duel");
  const room = page.locator(".pick-room");
  // Voltkit came with you (the Lobby's fighter), not yet locked in.
  await expect(page.locator(`${mySeat} .pr-state`)).toContainText("Choosing");
  await expect(room.locator(".pr-splash-name")).toHaveText("Voltkit");
  const lock = room.locator('.pr-cta[data-pick-lock="voltkit"]');
  await expect(lock).toBeEnabled();
  await lock.click();
  await expect(page.locator(`${mySeat} .pr-state`)).toContainText("Ready");
  expect(await events(page, "select")).toEqual(["voltkit"]);
  expect(await events(page, "ready")).toHaveLength(1);
  // Change: unlocked again (Choosing), Lock in is back and works again.
  await room.locator(".pr-change").click();
  await expect(page.locator(`${mySeat} .pr-state`)).toContainText("Choosing");
  await expect(lock).toBeEnabled();
  await lock.click();
  await expect(page.locator(`${mySeat} .pr-state`)).toContainText("Ready");
  expect(await events(page, "select")).toEqual(["voltkit", "voltkit"]);
  expect(errors).toEqual([]);
});

// Owner, 1 Dec 2026: players picked a fighter on the Lobby, came into a
// room, pressed Ready at once and played Voltkit. The room keeps the Lobby's
// fighter in every mode: on the seat, on the picker, and for Ready (in the
// pick room, Lock in is Ready).
for (const kind of ["duel", "teams", "ffa", "raid"] as const)
  test(`the ${kind} room keeps the Lobby's fighter for Ready`, async ({
    page,
  }) => {
    await page.addInitScript(() =>
      localStorage.setItem("arena-featured-fighter", "pangrove"),
    );
    const errors = await openHub(page);
    await enterRoom(page, kind);
    // A few snapshots, as the server sends them while you settle in.
    for (let i = 0; i < 3; i++)
      await page.evaluate(() => (window as any).__push());
    if (kind === "raid") {
      const picker = page.locator(".room-screen .roster-room");
      await expect(
        picker.locator('[data-roster-card="pangrove"]'),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(
        page.locator(".room-seats [data-me] .room-seat-fighter"),
      ).toContainText("Pangrove");
      await page.click("#ready");
      await expect(page.locator("#ready")).toContainText("Cancel ready");
    } else {
      const room = page.locator(".pick-room");
      await expect(
        room.locator('.pr-tile[data-pick-focus="pangrove"]'),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(room.locator(".pr-splash-name")).toHaveText("Pangrove");
      await expect(page.locator(`${mySeat} .pr-seat-fighter`)).toContainText(
        "Pangrove",
      );
      await room.locator('.pr-cta[data-pick-lock="pangrove"]').click();
      await expect(page.locator(`${mySeat} .pr-state`)).toContainText("Ready");
    }
    const me = await page.evaluate(
      () =>
        (window as any).__snap.players.find((p: any) => p.id === "me")
          .character,
    );
    expect(me).toBe("pangrove");
    expect(await events(page, "browse")).not.toContain("voltkit");
    expect(await events(page, "select")).not.toContain("voltkit");
    expect(errors).toEqual([]);
  });

test("a free-for-all room's open seats invite friends", async ({ page }) => {
  const errors = await openHub(page);
  await enterRoom(page, "ffa");
  // You on your side; Kai, Rae and the open seat on theirs.
  await expect(
    page.locator(".pick-room .pr-seat, .pick-room .room-seat.is-open"),
  ).toHaveCount(4);
  await expect(page.locator(".pick-room [data-room-invite]")).toHaveCount(1);
  await page.click("#invite-friends");
  // Friends opens over the pick room; closing it leaves the room as it was.
  await expect(page.locator(".friends-sheet")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".friends-sheet")).toHaveCount(0);
  await expect(page.locator(".pick-room")).toBeVisible();
  await expect(page.locator(".pick-room .pr-cta")).toBeVisible();
  expect(errors).toEqual([]);
});

test("rooms with reduced motion and Low graphics", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
    const errors = await openHub(page);
    await enterRoom(page, "raid");
    await expect(page.locator(".room-screen")).toHaveAttribute(
      "data-graphics",
      "low",
    );
    await expect(page.locator(".room-screen .roster-room")).toHaveAttribute(
      "data-graphics",
      "low",
    );
    expect(
      await page
        .locator(".room-seats")
        .evaluate((el) => getComputedStyle(el).backdropFilter),
    ).toBe("none");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("the pick room with reduced motion and Low graphics", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
    const errors = await openHub(page);
    // A matchmade room near its end: the clock would tick.
    await page.evaluate(() => {
      const w = window as any;
      w.__room("pvp", { mode: "teams", phase: "lobby" });
      w.__snap.pickLeft = 4;
    });
    await openPlayPanel(page);
    await pickRoomMode(page, "teams");
    await createRoom(page);
    await expect
      .poll(async () => {
        await page.evaluate(() => (window as any).__push());
        return page.locator(".room-screen.is-pick > .pick-room").count();
      })
      .toBe(1);
    await expect(page.locator(".pr-clock")).toHaveClass(/is-low/);
    await expect(page.locator(".room-screen.is-pick")).toHaveAttribute(
      "data-graphics",
      "low",
    );
    // A new fighter on show: its picture would slide in.
    await page.click('.pr-tile[data-pick-focus="pangrove"]');
    await expect(page.locator(".pr-splash-name")).toHaveText("Pangrove");
    // Nothing moves: no tick, no slide, no blur behind anything.
    expect(
      await page.evaluate(() => ({
        running: document
          .getAnimations()
          .filter((a) => {
            const t = (a.effect as KeyframeEffect | null)?.target;
            return (
              t instanceof Element &&
              !!t.closest(".pick-room") &&
              a.playState === "running"
            );
          })
          .map((a) => (a as CSSAnimation).animationName),
        blurred: [
          ...document.querySelectorAll<HTMLElement>(".room-screen.is-pick *"),
        ]
          .filter((e) => {
            const f = getComputedStyle(e).backdropFilter;
            return f && f !== "none";
          })
          .map((e) => e.className),
      })),
    ).toEqual({ running: [], blurred: [] });
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
