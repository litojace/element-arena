import { expect, test, type Page } from "@playwright/test";
import {
  openLobby,
  openPlayModes,
  openPlayPanel,
  settle,
  snap,
} from "./helpers";
import { shopServer } from "./shop-server";

// Hub redesign phase 2: the Lobby is the first screen after login. The UI
// rules from the handoff: HUD boxes keep a fixed size, text is centred in its
// box, buttons line up, all game text is English, and phone landscape down to
// 700 px wide has no overlaps.
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 844, height: 390 },
  { width: 700, height: 390 },
];
type Box = { name: string; x: number; y: number; w: number; h: number };

async function boxes(page: Page) {
  return page.evaluate(() => {
    const out: Box[] = [];
    const add = (name: string, el: Element | null) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (
        !r.width ||
        !r.height ||
        style.display === "none" ||
        style.visibility === "hidden"
      )
        return;
      out.push({ name, x: r.left, y: r.top, w: r.width, h: r.height });
    };
    add("profile", document.querySelector("#account-profile"));
    add("scenes", document.querySelector("#hub-scenes"));
    add("coins", document.querySelector("#account-coins > *"));
    add("menu", document.querySelector("#home-settings"));
    add("rail", document.querySelector(".lobby-rail"));
    add("party", document.querySelector(".lobby-party"));
    add("nameplate", document.querySelector(".lobby-nameplate"));
    document
      .querySelectorAll(".lobby-card")
      .forEach((c, i) => add(`card${i}`, c));
    add("play", document.querySelector(".lobby-play"));
    return out;
  });
}
const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.w - 1 &&
  b.x < a.x + a.w - 1 &&
  a.y < b.y + b.h - 1 &&
  b.y < a.y + a.h - 1;

async function hudSizes(page: Page) {
  return page.evaluate(() =>
    [
      "#account-profile",
      "#account-coins > *",
      "#account-profile .nav-level",
      "#hub-scenes",
    ].map((s) => {
      const r = document.querySelector(s)!.getBoundingClientRect();
      return [s, Math.round(r.width), Math.round(r.height)];
    }),
  );
}

/** A mode screen choice's state: open, or disabled with the reason it shows. */
async function choice(page: Page, id: string) {
  return page.locator(`.play-modes [data-play="${id}"]`).evaluate((el) => {
    const why =
      el.querySelector<HTMLElement>(".pm-line") ??
      el.querySelector<HTMLElement>(".pm-tile-text small") ??
      el
        .closest(".pm-bots")
        ?.querySelector<HTMLElement>(".pm-tile-text small") ??
      null;
    const off = el.getAttribute("aria-disabled") === "true";
    return off
      ? `off: ${why && why.getClientRects().length ? why.textContent : "(no reason shown)"}`
      : "open";
  });
}

for (const viewport of VIEWPORTS) {
  test(`the Lobby fits without overlaps and keeps its HUD fixed at ${viewport.width}x${viewport.height}`, async ({
    browser,
  }, info) => {
    const phone = viewport.width < 1000;
    const context = await browser.newContext({
      viewport,
      isMobile: phone,
      hasTouch: phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      await expect(page.locator("#lobby-fighter-name")).not.toBeEmpty();
      await expect(
        page.locator('#hub-scenes [data-hub-scene="lobby"]'),
      ).toHaveAttribute("aria-pressed", "true");
      // Lobby and Plaza only (the Farm and the Bistro are gone).
      await expect(page.locator("#hub-scenes [data-hub-scene]")).toHaveCount(2);
      await expect(
        page.locator('#hub-scenes [data-hub-scene="farm"]'),
      ).toHaveCount(0);
      await snap(page, info, `lobby-${viewport.width}x${viewport.height}`);

      // Nothing overlaps and everything stays on screen.
      const all = await boxes(page);
      for (const b of all) {
        expect(b.x, `${b.name} left edge`).toBeGreaterThanOrEqual(-1);
        expect(b.y, `${b.name} top edge`).toBeGreaterThanOrEqual(-1);
        expect(b.x + b.w, `${b.name} right edge`).toBeLessThanOrEqual(
          viewport.width + 1,
        );
        expect(b.y + b.h, `${b.name} bottom edge`).toBeLessThanOrEqual(
          viewport.height + 1,
        );
      }
      const clashes = all.flatMap((a, i) =>
        all
          .slice(i + 1)
          .filter((b) => overlap(a, b))
          .map((b) => `${a.name} × ${b.name}`),
      );
      expect(clashes).toEqual([]);

      // Buttons line up: the rail is one column, PLAY stands under the
      // cards in their column: the same middle (within 4 px: the cards are
      // tilted stickers, which widens the column's box), and its slanted corners
      // (Poster leans PLAY 10°, which widens its box by tan 10° of half its
      // height a side) no further out than the slant.
      const lines = await page.evaluate(() => {
        const rail = [...document.querySelectorAll(".lobby-rail button")].map(
          (b) => b.getBoundingClientRect(),
        );
        const mode = document
          .querySelector(".lobby-cards")!
          .getBoundingClientRect();
        const play = document
          .querySelector("#lobby-play")!
          .getBoundingClientRect();
        return {
          railLefts: new Set(rail.map((r) => Math.round(r.left))).size,
          railWidths: new Set(rail.map((r) => Math.round(r.width))).size,
          playMiddle: Math.abs(
            Math.round(
              (mode.left + mode.right) / 2 - (play.left + play.right) / 2,
            ),
          ),
          playPastSlant: Math.max(
            0,
            Math.round(
              Math.max(mode.left - play.left, play.right - mode.right) -
                Math.tan((10 * Math.PI) / 180) * (play.height / 2),
            ),
          ),
        };
      });
      expect(lines.playMiddle).toBeLessThanOrEqual(4);
      expect({ ...lines, playMiddle: 0 }).toEqual({
        railLefts: 1,
        railWidths: 1,
        playMiddle: 0,
        playPastSlant: 0,
      });

      // Text sits in the middle of its box.
      const offsets = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            "#hub-scenes button, #lobby-play, #account-profile .nav-level",
          ),
        ].map((el) => {
          const box = el.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(el);
          const text = range.getBoundingClientRect();
          return Math.abs(
            text.left + text.width / 2 - (box.left + box.width / 2),
          );
        }),
      );
      for (const o of offsets) expect(o).toBeLessThanOrEqual(2);

      // English only in the game UI.
      const text = await page.evaluate(
        () =>
          (document.querySelector(".lobby-layer") as HTMLElement).innerText +
          (document.querySelector(".topbar") as HTMLElement).innerText,
      );
      expect(text).not.toMatch(
        /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i,
      );

      // HUD boxes keep their size when the numbers grow.
      const before = await hudSizes(page);
      await page.evaluate(() => {
        const fetch = window.fetch.bind(window);
        window.fetch = async (input, init) => {
          const response = await fetch(input, init);
          if (!String(input).includes("/api/economy")) return response;
          const body = await response.json();
          return new Response(
            JSON.stringify({
              ...body,
              balance: 9999999,
              journey: { ...body.journey, xp: 431625 },
            }),
            { headers: { "Content-Type": "application/json" } },
          );
        };
      });
      await page.click('[data-lobby-action="missions"]');
      await expect(page.locator("#account-coins")).toContainText("10M");
      await expect(page.locator("#account-coins")).toHaveAttribute(
        "aria-label",
        /9,999,999/,
      );
      await expect(page.locator("#account-profile .nav-level")).toHaveText(
        "Lv 100",
      );
      await page.keyboard.press("Escape");
      expect(await hudSizes(page)).toEqual(before);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

// PLAY's mode screen covers the Lobby inside the safe area, its Close a
// finger wide, and every choice is reachable: the last one (Private room)
// opens the play drawer. 932x430 with a Dynamic Island is the phone the
// old mode menu's placement was reported on.
for (const view of [
  { width: 932, height: 430, inset: { left: 59, right: 59, bottom: 21 } },
  { width: 1280, height: 720, inset: null },
]) {
  test(`the mode screen stays inside the safe area and reaches its last choice at ${view.width}x${view.height}`, async ({
    browser,
  }) => {
    const phone = view.width < 1000;
    const context = await browser.newContext({
      viewport: { width: view.width, height: view.height },
      isMobile: phone,
      hasTouch: phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      if (view.inset)
        await page.evaluate((inset) => {
          for (const [key, value] of Object.entries(inset))
            document.documentElement.style.setProperty(
              `--safe-${key}`,
              `${value}px`,
            );
        }, view.inset);
      await openPlayModes(page);
      await settle(page);
      const m = await page.evaluate(() => {
        const r = (s: string) =>
          document.querySelector(s)!.getBoundingClientRect();
        const choices = [
          ...document.querySelectorAll(
            ".play-modes .pm-card, .play-modes .pm-tile",
          ),
        ].map((e) => e.getBoundingClientRect());
        return {
          left: Math.min(...choices.map((c) => c.left)),
          right: Math.max(...choices.map((c) => c.right)),
          close: r(".play-modes .pm-close"),
        };
      });
      const left = view.inset?.left ?? 0,
        right = view.width - (view.inset?.right ?? 0);
      expect(m.left, "choices clear of the left inset").toBeGreaterThanOrEqual(
        left,
      );
      expect(m.right, "choices clear of the right inset").toBeLessThanOrEqual(
        right,
      );
      expect(m.close.left).toBeGreaterThanOrEqual(left);
      expect(m.close.right).toBeLessThanOrEqual(right);
      expect(m.close.top).toBeGreaterThanOrEqual(0);
      expect(Math.min(m.close.width, m.close.height)).toBeGreaterThanOrEqual(
        44,
      );
      // The last choice is reachable (scrolled to, if the screen scrolls).
      const last = page.locator(".play-modes .pm-tile").last();
      await expect(last).toHaveAttribute("data-play", "room");
      await last.click();
      await expect(page.locator(".play-modes")).toHaveCount(0);
      // Rooms (rooms-browser.ts) opens.
      await expect(page.locator(".rooms-screen")).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

// The rail keeps 12px under the player card (its frame's star row hangs
// below the card) and runs down to PLAY's bottom line: six buttons, each a
// finger (44 pt) tall, on the shortest phone too.
for (const view of [
  { width: 932, height: 430, inset: { left: 59, right: 59, bottom: 21 } },
  { width: 852, height: 393, inset: { left: 59, right: 59, bottom: 21 } },
  { width: 667, height: 375, inset: null },
  { width: 1024, height: 768, inset: null },
]) {
  test(`the rail's six buttons are a finger tall at ${view.width}x${view.height}`, async ({
    browser,
  }) => {
    const touch = view.width < 1100;
    const context = await browser.newContext({
      viewport: { width: view.width, height: view.height },
      isMobile: touch,
      hasTouch: touch,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      if (view.inset)
        await page.evaluate((inset) => {
          for (const [key, value] of Object.entries(inset))
            document.documentElement.style.setProperty(
              `--safe-${key}`,
              `${value}px`,
            );
        }, view.inset);
      const rect = (s: string) =>
        page.evaluate((s) => {
          const r = document.querySelector(s)!.getBoundingClientRect();
          return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width };
        }, s);
      const card = await rect("#account-profile"),
        first = await rect(".lobby-rail button"),
        last = await rect(".lobby-rail button:last-child"),
        play = await rect("#lobby-play");
      expect(first.t - card.b, "rail under the card").toBeGreaterThanOrEqual(
        12,
      );
      expect(last.b - play.b, "rail down to PLAY's bottom line").toBeLessThan(
        1,
      );
      const heights = await page
        .locator(".lobby-rail button")
        .evaluateAll((bs) => bs.map((b) => b.getBoundingClientRect().height));
      expect(heights).toHaveLength(6);
      for (const h of heights)
        expect(h, "a rail button's height").toBeGreaterThanOrEqual(44);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test("the mode screen picks and remembers a mode, and the scene switch opens the Plaza", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    let errors = await openLobby(page);
    await openPlayModes(page);
    await settle(page);
    await snap(page, info, "lobby-play-modes-844x390");
    await expect(page.locator(".play-modes .pm-last")).toHaveCount(0);
    await page.click('.play-modes [data-play="bot-hard"]');
    await expect(page.locator(".play-modes")).toHaveCount(0);
    expect(
      await page.evaluate(() => localStorage.getItem("arena-lobby-mode")),
    ).toBe("bot-hard");
    // Back on the Lobby another time, the mode screen marks it.
    errors = errors.concat(await openLobby(page));
    await openPlayModes(page);
    await expect(
      page.locator('.play-modes [data-play="bot-hard"]'),
    ).toHaveAttribute("aria-current", "true");
    await expect(
      page.locator(".play-modes .pm-level[aria-current]"),
    ).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.locator(".play-modes")).toHaveCount(0);

    // The rail's Fighters opens the roster inside the Lobby (UI remodel
    // step 3).
    await page.click('[data-lobby-action="fighters"]');
    // (On screen: closed on its grid, it stays in the page, hidden, for
    // the next open: roster.ts.)
    const drawer = page.locator(
      ".ui-panel-host:not([data-ui-parked]) .roster-room",
    );
    await expect(drawer).toBeVisible();
    expect(
      await drawer.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return el.contains(
          document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2),
        );
      }),
    ).toBe(true);
    await page.locator(".roster-room .ui-close").click();
    await expect(drawer).toHaveCount(0);

    // The arrows change the fighter.
    const first = await page.locator("#lobby-fighter-name").textContent();
    await page.click('[data-lobby-step="1"]');
    await expect(page.locator("#lobby-fighter-name")).not.toHaveText(
      first ?? "",
    );

    // Plaza opens the walkable world; Lobby comes back.
    await page.click('#hub-scenes [data-hub-scene="plaza"]');
    await expect(page.locator(".plaza-layer #pz-cv")).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.locator(".lobby-layer")).toHaveCount(0);
    await page.click('#hub-scenes [data-hub-scene="lobby"]');
    await expect(page.locator("#lobby-play")).toBeVisible();
    // The Plaza waits behind the Lobby, hidden.
    await expect(page.locator(".plaza-layer")).toBeHidden();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("Private room creates a room in the chosen mode", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__room("pvp", { phase: "lobby" });
      w.__requests = [];
      const reply = w.__reply;
      w.__reply = (ev: string, data: unknown) => {
        w.__requests.push([ev, data]);
        return reply(ev, data);
      };
    });
    // On your own, 2v2 and Free-for-all are searches that bots fill
    // (tests/visual/fill-match.spec.ts); a 1v1 Duel is a private room, from
    // the mode screen's Private room tile: its drawer shows the room types
    // and Create.
    await openPlayModes(page);
    for (const id of ["teams", "ffa"])
      await expect(
        page.locator(`.play-modes .pm-card[data-play="${id}"]`),
      ).not.toHaveAttribute("aria-disabled", "true");
    await page.keyboard.press("Escape");
    await openPlayPanel(page);
    const duel = page.locator(
      '#home-play-panel .play-start [data-mode="duel"]',
    );
    await expect(duel).toBeVisible();
    await expect(page.locator("#play-create")).toBeVisible();
    await duel.click();
    await page.click("#play-create");
    await expect(page.locator(".lobby-layer")).toHaveCount(0);
    await expect(page.locator("body")).toHaveClass(/lobby-active/);
    const create = await page.evaluate(() =>
      (window as any).__requests.find(([ev]: [string]) => ev === "create"),
    );
    expect(create?.[1]).toMatchObject({ mode: "duel" });
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("a party shows friends beside you, and a party invitation joins it", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    const me = "11111111-1111-4111-8111-111111111111",
      pal = "33333333-3333-4333-8333-333333333333",
      lead = "44444444-4444-4444-8444-444444444444";
    await page.evaluate(() => {
      const w = window as any;
      w.__requests = [];
      w.__reply = (ev: string, data: unknown) => {
        w.__requests.push([ev, data]);
        return { ok: true };
      };
    });
    await page.evaluate(
      ([me, pal]) =>
        (window as any).__sock.fire("party", {
          code: "PARTY2",
          leader: me,
          members: [
            { id: me, name: "tester", character: "voltkit" },
            { id: pal, name: "Pal", character: "tidefin" },
          ],
        }),
      [me, pal],
    );
    await expect(page.locator("#lobby-party-bar")).toContainText("Party · 2/4");
    await expect(page.locator("#lobby-slot-0 .lobby-member")).toContainText(
      "Pal",
    );
    // One row (owner, 4 Dec, "kiểu 1"): the INVITE at the open end, you in
    // the middle with your crown under you, Pal on your right. The
    // nameplate folds away, and so do the rail's words and the cards.
    const order = () =>
      page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".lobby-party > *")]
          .filter((e) => !e.hidden && e.getBoundingClientRect().width > 0)
          .sort(
            (x, y) =>
              x.getBoundingClientRect().left - y.getBoundingClientRect().left,
          )
          .map((e) => e.id),
      );
    await expect
      .poll(order)
      .toEqual(["lobby-invite", "lobby-fighter", "lobby-slot-0"]);
    await expect(page.locator("#lobby-fighter-tag")).toHaveText("♛You");
    await expect(page.locator(".lobby-nameplate")).toBeHidden();
    await expect(page.locator(".lobby-layer")).toHaveClass(/is-folded/);
    await expect(page.locator(".lobby-cards")).toBeHidden();
    await expect(page.locator(".lobby-tabs")).toBeVisible();
    await expect(page.locator(".lobby-rail span").first()).toBeHidden();
    // Everyone the same size, nobody covering another.
    const row = () =>
      page.evaluate(() =>
        [
          "#lobby-fighter",
          ...[0, 1, 2].map((i) => `#lobby-slot-${i} .lobby-member-art`),
        ]
          .map((s) => document.querySelector(s))
          .filter((e) => e && e.getBoundingClientRect().width > 0)
          .map((e) => {
            const b = e!.getBoundingClientRect();
            return { l: b.left, r: b.right, w: b.width, b: b.bottom };
          })
          .sort((x, y) => x.l - y.l),
      );
    await settle(page);
    for (const m of await row()) {
      const first = (await row())[0];
      expect(Math.abs(m.w - first.w)).toBeLessThanOrEqual(1);
      expect(Math.abs(m.b - first.b)).toBeLessThanOrEqual(1);
    }
    await snap(page, info, "lobby-party-844x390");
    // PLAY stands alone under the stage: no mode button beside it.
    await expect(page.locator(".lobby-play button:visible")).toHaveCount(1);
    // PLAY's mode screen for a party of two: the Duel first, and what a
    // party of two can't play says why.
    await openPlayModes(page);
    await settle(page);
    await expect(page.locator(".play-modes .pm-card").first()).toHaveAttribute(
      "data-play",
      "duel",
    );
    await snap(page, info, "lobby-party-modes-844x390");
    const party2: Record<string, string> = {};
    for (const id of [
      "duel",
      "teams",
      "ffa",
      "roulette",
      "practice",
      "bot-easy",
      "room",
    ])
      party2[id] = await choice(page, id);
    expect(party2).toEqual({
      duel: "open",
      teams: "off: Needs a party of 4",
      ffa: "off: Needs a party of 3–4",
      roulette: "open",
      practice: "off: Solo only · not in a party",
      "bot-easy": "off: Solo only · not in a party",
      room: "open",
    });
    await expect(page.locator('.play-modes [data-play="quick"]')).toHaveCount(
      0,
    );
    await page.keyboard.press("Escape");
    await expect(page.locator(".play-modes")).toHaveCount(0);
    // A third player: Bo stands on your left, the INVITE moves to the right.
    await page.evaluate(
      ([me, pal]) =>
        (window as any).__sock.fire("party", {
          code: "PARTY2",
          leader: me,
          members: [
            { id: me, name: "tester", character: "voltkit" },
            { id: pal, name: "Pal", character: "tidefin" },
            {
              id: "66666666-6666-4666-8666-666666666666",
              name: "Bo",
              character: "voltkit",
            },
          ],
        }),
      [me, pal],
    );
    await expect(page.locator("#lobby-party-bar")).toContainText("Party · 3/4");
    await expect(page.locator("#lobby-slot-1 .lobby-member")).toContainText(
      "Bo",
    );
    await expect
      .poll(order)
      .toEqual([
        "lobby-slot-1",
        "lobby-fighter",
        "lobby-slot-0",
        "lobby-invite",
      ]);
    // The row fits between the folded rail and the tabs, over PLAY, and no
    // fighter's frame covers the next one's middle.
    await settle(page);
    const fit = await page.evaluate(() => {
      const b = (s: string) => {
        const r = document.querySelector(s)!.getBoundingClientRect();
        return { l: r.left, t: r.top, r: r.right, b: r.bottom };
      };
      return {
        stage: b(".lobby-stage"),
        rail: b(".lobby-rail"),
        tabs: b(".lobby-tabs"),
        play: b(".lobby-play"),
      };
    });
    const apart = (a: typeof fit.stage, b: typeof fit.stage) =>
      a.r <= b.l + 0.5 ||
      b.r <= a.l + 0.5 ||
      a.b <= b.t + 0.5 ||
      b.b <= a.t + 0.5;
    for (const other of [fit.rail, fit.tabs, fit.play])
      expect(apart(fit.stage, other)).toBe(true);
    const members = await row();
    for (let i = 1; i < members.length; i++)
      expect(members[i].l + members[i].w / 2).toBeGreaterThan(
        members[i - 1].r - members[i - 1].w * 0.2,
      );
    await snap(page, info, "lobby-party-full-844x390");
    // A party of three: Free-for-all opens, the Duel is too small.
    await openPlayModes(page);
    expect(await choice(page, "duel")).toBe("off: Needs a party of 2");
    expect(await choice(page, "ffa")).toBe("open");
    expect(await choice(page, "teams")).toBe("off: Needs a party of 4");
    await page.keyboard.press("Escape");
    await expect(page.locator(".play-modes")).toHaveCount(0);
    // A tap on the folded rail opens it over the stage, words and all, and
    // opens nothing else; the scrim folds it again.
    await page.locator('.lobby-rail [data-lobby-action="shop"]').click();
    await expect(page.locator(".lobby-layer")).toHaveClass(/is-rail-open/);
    await expect(page.locator(".lobby-rail span").first()).toBeVisible();
    await expect(page.locator("#dialog[open]")).toHaveCount(0);
    await page
      .locator("#lobby-fold-scrim")
      .click({ position: { x: 420, y: 200 } });
    await expect(page.locator(".lobby-layer")).not.toHaveClass(/is-rail-open/);
    // A tab opens the cards over the stage; Escape folds them.
    await page.locator(".lobby-tabs .is-journey").click();
    await expect(page.locator(".lobby-cards")).toBeVisible();
    await expect(page.locator(".lobby-tabs")).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(page.locator(".lobby-cards")).toBeHidden();
    // A party invitation from someone else.
    await page.evaluate(
      (lead) =>
        (window as any).__sock.fire("room-invite", {
          id: "55555555-5555-4555-8555-555555555555",
          fromId: lead,
          name: "Lead",
          code: "PARTY9",
          mode: "party",
          expiresAt: Date.now() + 60000,
        }),
      lead,
    );
    const notice = page.locator(".room-invite-notice");
    await expect(notice).toContainText("Party invitation");
    await expect(notice).toContainText("invited you to their party");
    await notice.locator("[data-invite-join]").click();
    await expect(notice).toBeHidden();
    const accept = await page.evaluate(() =>
      (window as any).__requests.find(
        ([ev]: [string]) => ev === "party-accept",
      ),
    );
    expect(accept?.[1]).toMatchObject({ code: "PARTY9" });
    // Leaving the party asks the server.
    await page.locator("#lobby-party-chip").click();
    const leave = page.locator('[data-lobby-action="leave-party"]');
    await expect(leave).toBeVisible();
    const hit = await leave.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const top = document.elementFromPoint(
        r.left + r.width / 2,
        r.top + r.height / 2,
      );
      return el.contains(top)
        ? "ok"
        : (top?.outerHTML.slice(0, 120) ?? "nothing");
    });
    expect(hit).toBe("ok");
    await leave.click();
    await expect
      .poll(() =>
        page.evaluate(() =>
          (window as any).__requests.some(
            ([ev]: [string]) => ev === "party-leave",
          ),
        ),
      )
      .toBe(true);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("in a friend's party the leader stands in the middle, you beside them, and Rejoin brings you back", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    const me = "11111111-1111-4111-8111-111111111111",
      lead = "44444444-4444-4444-8444-444444444444",
      pal = "33333333-3333-4333-8333-333333333333";
    await page.evaluate(() => {
      const w = window as any;
      w.__requests = [];
      w.__reply = (ev: string, data: unknown) => {
        w.__requests.push([ev, data]);
        return ev === "join"
          ? { ok: false, error: "Room not found." }
          : { ok: true };
      };
    });
    const fire = (room: { code: string; mode: string } | null) =>
      page.evaluate(
        ([me, lead, pal, room]) =>
          (window as any).__sock.fire("party", {
            code: "PARTY3",
            leader: lead,
            members: [
              { id: lead, name: "Leader", character: "tidefin" },
              { id: me, name: "tester", character: "voltkit" },
              { id: pal, name: "Pal", character: "lumoth", away: true },
            ],
            room,
            invites: [],
          }),
        [me, lead, pal, room] as const,
      );
    await fire(null);
    // The leader's fighter in the middle, with their name in the pill's place.
    await expect(page.locator("#lobby-fighter-art")).toHaveAttribute(
      "data-preview-champion",
      "tidefin",
    );
    // In one row (owner, 4 Dec): Pal on the left, the leader in the
    // middle with the crown under them, you on the right, then the INVITE
    // (a member may invite too). The nameplate and its arrows fold away.
    await expect(page.locator("#lobby-fighter-tag")).toHaveText("♛Leader");
    // The leader's crown is the bare gold one from host-crown.ts (badges.css),
    // with no block behind it, whatever the Lobby's own sheets say.
    const crownLook = await page
      .locator("#lobby-fighter-tag .host-crown")
      .evaluate((el) => {
        const probe = document.createElement("i");
        probe.style.color = "var(--gold)";
        el.parentElement!.append(probe);
        const gold = getComputedStyle(probe).color;
        probe.remove();
        const cs = getComputedStyle(el);
        return { gold, color: cs.color, bg: cs.backgroundColor };
      });
    expect(crownLook.color).toBe(crownLook.gold);
    expect(crownLook.bg).toBe("rgba(0, 0, 0, 0)");
    await expect(page.locator(".lobby-nameplate")).toBeHidden();
    const mine = page.locator("#lobby-slot-0 .lobby-member");
    await expect(mine).toHaveClass(/is-you/);
    await expect(mine.locator("figcaption")).toHaveText("You");
    await expect(page.locator("#lobby-slot-1 .lobby-member")).toContainText(
      "Pal",
    );
    await expect(page.locator("#lobby-slot-1 .lobby-member")).toHaveClass(
      /is-away/,
    );
    await expect(
      page.locator("#lobby-invite [data-lobby-action=invite]"),
    ).toBeVisible();
    // Nothing on the stage overlaps the next one's middle, all on screen.
    await expect
      .poll(() =>
        page.evaluate(() =>
          ["#lobby-slot-1", "#lobby-fighter", "#lobby-slot-0", "#lobby-invite"]
            .map((s) => document.querySelector(s)!.getBoundingClientRect())
            .every(
              (b, i, all) =>
                b.left >= 0 &&
                b.right <= 844 &&
                (i === 0 || b.left + b.width / 2 > all[i - 1].right - 1),
            ),
        ),
      )
      .toBe(true);
    // Tapping your seat opens Fighters, to change your fighter.
    const tap = page.locator("#lobby-slot-0 .lobby-member-tap");
    await expect(tap).toHaveAttribute("data-lobby-action", "fighters");
    // No room yet: PLAY isn't yours to press. A status card in its place
    // says the leader is picking (owner, 6 Dec)...
    await expect(page.locator("#lobby-play")).toBeHidden();
    await expect(page.locator("#lobby-play-status")).toBeVisible();
    await expect(page.locator("#lobby-play-status")).toContainText(
      "is picking a mode",
    );
    // ...then the leader opens a room you stepped out of...
    await page.evaluate(() => {
      (window as any).__requests = [];
    });
    await fire({ code: "ROOM42", mode: "teams" });
    // ...you follow it straight from the Lobby.
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            (window as any).__requests.filter(([ev]: [string]) => ev === "join")
              .length,
        ),
      )
      .toBe(1);
    // The join failed (here): PLAY's place is Rejoin room, gold, the room's
    // mode under it; tried on a tap.
    const rejoin = page.locator("#lobby-play");
    await expect(rejoin).toBeVisible();
    await expect(rejoin).toHaveClass(/is-rejoin/);
    await expect(rejoin).toContainText("Rejoin room");
    await expect(rejoin).toContainText("2v2 Teams");
    await expect(page.locator("#lobby-play-status")).toBeHidden();
    await snap(page, info, "lobby-party-member-844x390");
    await rejoin.click();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            (window as any).__requests.filter(
              ([ev, d]: [string, any]) => ev === "join" && d?.code === "ROOM42",
            ).length,
        ),
      )
      .toBe(2);
    expect(errors.filter((e) => !/Room not found/.test(e))).toEqual([]);
  } finally {
    await context.close();
  }
});

for (const [width, height] of [
  [568, 320],
  [667, 375],
  [844, 390],
  [932, 430],
] as const)
  test(`the party stage grows into the room a ${width}x${height} phone has, leaving the Plaza around it`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      const me = "11111111-1111-4111-8111-111111111111",
        lead = "44444444-4444-4444-8444-444444444444";
      await page.evaluate(() => {
        const w = window as any;
        w.__reply = () => ({ ok: false, error: "Room not found." });
      });
      // A member's stage at its widest: leader, you, two more, and Rejoin
      // on the party bar.
      await page.evaluate(
        ([me, lead]) =>
          (window as any).__sock.fire("party", {
            code: "PARTY5",
            leader: lead,
            members: [
              { id: lead, name: "Leader", character: "tidefin" },
              { id: me, name: "tester", character: "voltkit" },
              {
                id: "66666666-6666-4666-8666-666666666666",
                name: "Bo",
                character: "lumoth",
              },
              {
                id: "77777777-7777-4777-8777-777777777777",
                name: "Rae",
                character: "cindrake",
              },
            ],
            room: { code: "ROOM77", mode: "ffa" },
          }),
        [me, lead] as const,
      );
      await page.locator("#lobby-party-chip").click();
      await expect(page.locator("#lobby-play")).toHaveClass(/is-rejoin/);
      await settle(page);
      const box = (s: string) =>
        page.locator(s).evaluate((e) => {
          const b = e.getBoundingClientRect();
          return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width };
        });
      const [bar, fighter, row, s0, s1, s2, tabs, play, rail] =
        await Promise.all(
          [
            "#lobby-party-bar",
            "#lobby-fighter",
            ".lobby-party",
            "#lobby-slot-0 .lobby-member-art",
            "#lobby-slot-1 .lobby-member-art",
            "#lobby-slot-2 .lobby-member-art",
            ".lobby-tabs",
            ".lobby-play",
            ".lobby-rail",
          ].map(box),
        );
      // One row, everyone the same size (owner, 4 Dec): the leader in the
      // middle, a full party of four, so no INVITE.
      await expect(page.locator("#lobby-invite")).toBeHidden();
      for (const seat of [s0, s1, s2])
        expect(Math.abs(seat.w - fighter.w)).toBeLessThanOrEqual(1);
      // The row grew into the room the folded panels gave: wider than the
      // seats beside a big fighter used to be (a seat was 36-45% of it).
      expect(fighter.w).toBeGreaterThan(width > 568 ? 120 : 90);
      // Left to right: Bo, the leader, you, Rae; each one's middle clear of
      // the next one's frame.
      const line = [s1, fighter, s0, s2];
      for (let i = 1; i < line.length; i++)
        expect((line[i].l + line[i].r) / 2).toBeGreaterThan(line[i - 1].r - 1);
      // The bar sits under the row, on PLAY's row (lobby-party-bar.css).
      for (const m of line) {
        expect(bar.t).toBeGreaterThanOrEqual(row.b - 1);
        expect(m.l).toBeGreaterThanOrEqual(row.l - m.w * 0.1 - 1);
        expect(m.r).toBeLessThanOrEqual(row.r + m.w * 0.1 + 1);
      }
      // The stage clears the folded rail, the tabs and the mode and PLAY.
      const apart = (a: typeof bar, b: typeof bar) =>
        a.r <= b.l + 1 || b.r <= a.l + 1 || a.b <= b.t + 1 || b.b <= a.t + 1;
      for (const other of [tabs, play, rail])
        expect(apart(row, other)).toBe(true);
      // Every member's name reads on its ink outline (WCAG AA, 4.5:1).
      const names = await page.evaluate(() => {
        // Any CSS colour (rgb(), oklch(), …) as [r, g, b, alpha 0–1], drawn on a
        // canvas: computed styles keep oklch() as oklch().
        const rgba = (c: string) => {
          const cx = document.createElement("canvas").getContext("2d")!;
          cx.fillStyle = c;
          cx.fillRect(0, 0, 1, 1);
          const d = cx.getImageData(0, 0, 1, 1).data;
          return [d[0], d[1], d[2], d[3] / 255];
        };
        const rgb = (c: string) =>
          rgba(c)
            .slice(0, 3)
            .map((v) => {
              const x = v / 255;
              return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
            });
        const lum = (c: string) => {
          const [r, g, b] = rgb(c);
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        return [...document.querySelectorAll(".lobby-member figcaption")].map(
          (f) => {
            const cs = getComputedStyle(f);
            // A bare name (owner, 5 Dec) wears a 2 px ink outline, eight
            // opaque ink drop-shadows: its letters' backdrop is the ink
            // (as poster-contrast.spec reads it). With no outline, the pill.
            const ink = (
              cs.filter.match(/drop-shadow\((rgba?\([^)]*\)|#[0-9a-f]+)/gi) ??
              []
            ).filter((d) => {
              const c = rgba(d.slice("drop-shadow(".length));
              return c[3] === 1 && c[0] < 24 && c[1] < 24 && c[2] < 24;
            }).length;
            const back = ink >= 8 ? "rgb(13, 13, 15)" : cs.backgroundColor;
            const [a, b] = [lum(cs.color), lum(back)].sort((x, y) => y - x);
            return {
              name: f.textContent!.trim(),
              outlined: ink >= 8,
              contrast: Math.round(((a + 0.05) / (b + 0.05)) * 10) / 10,
            };
          },
        );
      });
      expect(names.length).toBe(3);
      for (const n of names) {
        expect(n.outlined, `${n.name}'s name is outlined`).toBe(true);
        expect(
          n.contrast,
          `${n.name}'s name on its outline`,
        ).toBeGreaterThanOrEqual(4.5);
      }
      if (width === 844) await snap(page, info, "lobby-party-grown-844x390");
      expect(errors.filter((e) => !/Room not found/.test(e))).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("a member's stage wears everyone's own skin, Awakening stage and look", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    // Your own: a Shop skin on Voltkit and an aura (your account's save).
    await shopServer(page, {
      owned: ["voltkit-stormcrown", "galaxy-aura"],
      loadout: { aura: "galaxy-aura" },
      looks: { voltkit: { skin: "voltkit-stormcrown", stage: 1 } },
    } as Parameters<typeof shopServer>[1]);
    const errors = await openLobby(page);
    const me = "11111111-1111-4111-8111-111111111111",
      kai = "44444444-4444-4444-8444-444444444444",
      bo = "66666666-6666-4666-8666-666666666666";
    // The others' saves, as the server reads them from their accounts.
    await page.evaluate(
      ([me, kai, bo]) =>
        (window as any).__sock.fire("party", {
          code: "PARTY7",
          leader: kai,
          members: [
            {
              id: kai,
              name: "Kai",
              character: "tidefin",
              skin: { skin: "tidefin-nova-vanguard", stage: 3 },
              look: { aura: "tidal-aura" },
            },
            { id: me, name: "tester", character: "voltkit" },
            {
              id: bo,
              name: "Bo",
              character: "lumoth",
              skin: { skin: "lumoth-dream-carnival", stage: 2 },
              look: { aura: "ember-aura" },
            },
          ],
          room: null,
          invites: [],
        }),
      [me, kai, bo] as const,
    );
    const worn = (s: string) =>
      page.locator(s).evaluate((e) => ({
        champion: (e as HTMLElement).dataset.previewChampion,
        item: (e as HTMLElement).dataset.previewItem,
        stage: (e as HTMLElement).dataset.previewStage,
        look: JSON.parse(
          decodeURIComponent(
            (e as HTMLElement).dataset.previewLook ?? "%7B%7D",
          ),
        ),
      }));
    // The leader in the middle, in their skin, stage and aura...
    await expect
      .poll(() => worn("#lobby-fighter-art"))
      .toEqual({
        champion: "tidefin",
        item: "tidefin-nova-vanguard",
        stage: "3",
        look: { aura: "tidal-aura" },
      });
    // ...you beside them in yours, and the third member in theirs.
    await expect
      .poll(() => worn("#lobby-slot-0 .lobby-member-art"))
      .toMatchObject({
        champion: "voltkit",
        item: "voltkit-stormcrown",
        stage: "1",
        look: { aura: "galaxy-aura" },
      });
    expect(await worn("#lobby-slot-1 .lobby-member-art")).toEqual({
      champion: "lumoth",
      item: "lumoth-dream-carnival",
      stage: "2",
      look: { aura: "ember-aura" },
    });
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("the leader removes a member with Kick, and members may invite too", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    const me = "11111111-1111-4111-8111-111111111111",
      kai = "44444444-4444-4444-8444-444444444444",
      bo = "66666666-6666-4666-8666-666666666666";
    await page.evaluate(() => {
      const w = window as any;
      w.__requests = [];
      w.__reply = (ev: string, data: unknown) => {
        w.__requests.push([ev, data]);
        return { ok: true };
      };
    });
    const fire = (leader: string) =>
      page.evaluate(
        ([me, kai, bo, leader]) =>
          (window as any).__sock.fire("party", {
            code: "PARTY8",
            leader,
            members: [
              {
                id: leader === me ? me : kai,
                name: leader === me ? "tester" : "Kai",
                character: leader === me ? "voltkit" : "tidefin",
              },
              {
                id: leader === me ? kai : me,
                name: leader === me ? "Kai" : "tester",
                character: leader === me ? "tidefin" : "voltkit",
              },
              { id: bo, name: "Bo", character: "lumoth" },
            ],
            room: null,
            invites: [],
          }),
        [me, kai, bo, leader] as const,
      );
    // Leading: a tap on Kai's seat swaps the name tag for Kick...
    await fire(me);
    const kaiSeat = page.locator("#lobby-slot-0 .lobby-member");
    await expect(kaiSeat).toContainText("Kai");
    const kick = kaiSeat.locator("[data-lobby-kick]");
    await expect(kick).toBeHidden();
    await kaiSeat.locator("[data-lobby-member]").click();
    await expect(kick).toBeVisible();
    await expect(kaiSeat.locator("figcaption")).toHaveCSS(
      "visibility",
      "hidden",
    );
    // ...another tap elsewhere puts it away. Kick asks first, in red (it
    // can't be taken back: CLAUDE.md, "Colour means something"); Cancel
    // keeps Kai, and the red confirm asks the server.
    await page
      .locator(".lobby-backdrop")
      .click({ force: true, position: { x: 400, y: 380 } });
    await expect(kick).toBeHidden();
    await kaiSeat.locator("[data-lobby-member]").click();
    await kick.click();
    const ask = page.locator("[data-ui-confirm]");
    await expect(ask).toContainText("Kick Kai from the party?");
    await ask.locator("[data-ui-cancel]").click();
    await expect(ask).toHaveCount(0);
    expect(
      await page.evaluate(() =>
        (window as any).__requests.some(
          ([ev]: [string]) => ev === "party-kick",
        ),
      ),
    ).toBe(false);
    await kaiSeat.locator("[data-lobby-member]").click();
    await kick.click();
    const ok = page.locator("[data-ui-confirm] [data-ui-confirm-ok]");
    await expect(ok).toHaveClass(/is-danger/);
    await ok.click();
    await expect
      .poll(() =>
        page.evaluate(() =>
          (window as any).__requests.find(
            ([ev]: [string]) => ev === "party-kick",
          ),
        ),
      )
      .toEqual(["party-kick", { playerId: kai }]);
    // Lead sits beside Kick, the same size, and hands over the lead.
    await kaiSeat.locator("[data-lobby-member]").click();
    const lead = kaiSeat.locator("[data-lobby-promote]");
    await expect(lead).toBeVisible();
    await settle(page);
    const [leadBox, kickBox] = [
      await lead.boundingBox(),
      await kick.boundingBox(),
    ];
    // One column: Lead over Kick, one width, one left edge.
    expect(Math.abs(leadBox!.height - kickBox!.height)).toBeLessThan(1);
    expect(Math.abs(leadBox!.width - kickBox!.width)).toBeLessThan(1);
    expect(Math.abs(leadBox!.x - kickBox!.x)).toBeLessThan(1);
    expect(leadBox!.y + leadBox!.height).toBeLessThanOrEqual(kickBox!.y);
    await snap(page, info, "lobby-seat-lead-kick");
    await lead.click();
    await expect
      .poll(() =>
        page.evaluate(() =>
          (window as any).__requests.find(
            ([ev]: [string]) => ev === "party-promote",
          ),
        ),
      )
      .toEqual(["party-promote", { playerId: kai }]);
    // A member: no Kick on anyone, and an open seat to invite into.
    await fire(kai);
    await expect(
      page.locator("[data-lobby-kick], [data-lobby-member]"),
    ).toHaveCount(0);
    const open = page.locator(".lobby-party [data-lobby-action=invite]");
    await expect(open).toHaveCount(1);
    await open.click();
    await expect(page.locator("#party-invite-list")).toBeVisible();
    await expect(page.locator(".party-invite")).toContainText("Kai's party");
    await page.keyboard.press("Escape");
    // A member's invitation names whose party it is.
    await page.evaluate(
      (bo) =>
        (window as any).__sock.fire("room-invite", {
          id: "55555555-5555-4555-8555-555555555555",
          fromId: bo,
          name: "Bo",
          code: "PARTY9",
          mode: "party",
          expiresAt: Date.now() + 60000,
          leader: "Rae",
        }),
      "77777777-7777-4777-8777-777777777777",
    );
    await expect(page.locator(".room-invite-notice")).toContainText(
      "Bo invited you to Rae's party",
    );
    // That party filled up meanwhile: the notice goes away by itself.
    await page.evaluate(() =>
      (window as any).__sock.fire("invite-withdrawn", {
        code: "PARTY9",
        fromId: "66666666-6666-4666-8666-666666666666",
      }),
    );
    await expect(page.locator(".room-invite-notice")).toBeHidden();
    // A friend asks to join: Accept answers the server with your fighter.
    await page.evaluate(() =>
      (window as any).__sock.fire("party-ask", {
        id: "99999999-9999-4999-8999-999999999999",
        fromId: "77777777-7777-4777-8777-777777777777",
        name: "Rae",
        expiresAt: Date.now() + 60000,
      }),
    );
    const notice = page.locator(".room-invite-notice");
    await expect(notice).toContainText("Rae wants to join your party");
    await settle(page);
    await snap(page, info, "party-join-request");
    await notice.locator("[data-invite-join]").click();
    await expect
      .poll(() =>
        page.evaluate(() =>
          (window as any).__requests.find(
            ([ev]: [string]) => ev === "party-ask-answer",
          ),
        ),
      )
      .toMatchObject([
        "party-ask-answer",
        { fromId: "77777777-7777-4777-8777-777777777777", accept: true },
      ]);
    await expect(notice).toBeHidden();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("Invite a friend says In party and Invited for friends already asked", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const me = "11111111-1111-4111-8111-111111111111",
      pal = "33333333-3333-4333-8333-333333333333",
      asked = "77777777-7777-4777-8777-777777777777",
      free = "88888888-8888-4888-8888-888888888888";
    // From the first load (the harness's own stub, fake-api.ts): the Lobby
    // reads the friends list as it opens and keeps that copy for a while
    // (fetchCopy), so a stub put in later isn't asked.
    await page.addInitScript(
      (ids) => {
        (window as any).__friends = {
          code: "ABCDEF12",
          friends: ids.map((id, i) => ({
            id,
            name: ["Pal", "Asked", "Free"][i],
            online: true,
          })),
          incoming: [],
          outgoing: [],
        };
      },
      [pal, asked, free],
    );
    const errors = await openLobby(page);
    await page.evaluate(
      ([me, pal, asked]) =>
        (window as any).__sock.fire("party", {
          code: "PARTY4",
          leader: me,
          members: [
            { id: me, name: "tester", character: "voltkit" },
            { id: pal, name: "Pal", character: "tidefin" },
          ],
          room: null,
          invites: [{ id: asked, expiresAt: Date.now() + 60_000 }],
        }),
      [me, pal, asked] as const,
    );
    await page.locator("#lobby-invite [data-lobby-action=invite]").click();
    const row = (id: string) =>
      page.locator(`#party-invite-list [data-party-invite="${id}"]`);
    await expect(row(pal)).toContainText("In party");
    await expect(row(pal)).toBeDisabled();
    await expect(row(asked)).toContainText("Invited");
    await expect(row(asked)).toBeDisabled();
    await expect(row(free)).toContainText("Invite");
    await expect(row(free)).toBeEnabled();
    // Each friend is the Friends list's row: a portrait with its presence
    // dot, the name, and the gold button on the right, all in one line and
    // inside the row (25 Nov 2026: it was a bare name and a grey button).
    const rows = page.locator("#party-invite-list .ui-row");
    await expect(rows).toHaveCount(3);
    const problems = await rows.evaluateAll((list) =>
      list.flatMap((el) => {
        const out: string[] = [];
        const r = el.getBoundingClientRect();
        const name = el.querySelector(".ui-row-main b")!.textContent;
        const face = el.querySelector(".fr-avatar");
        const dot = el.querySelector(".fr-avatar > .ui-status");
        const button = el.querySelector("button.ui-btn.is-primary");
        if (!face || !dot || !button) return [`${name}: a part is missing`];
        for (const [what, part] of [
          ["portrait", face],
          ["button", button],
        ] as const) {
          const b = part.getBoundingClientRect();
          if (b.left < r.left || b.right > r.right)
            out.push(`${name}: ${what} outside`);
          const off = Math.abs(b.top + b.height / 2 - (r.top + r.height / 2));
          if (off > 2)
            out.push(`${name}: ${what} ${off.toFixed(1)} px off centre`);
        }
        if (el.scrollWidth > el.clientWidth)
          out.push(`${name}: the row overflows`);
        return out;
      }),
    );
    expect(problems).toEqual([]);
    // Invite, Invited and In party are one width, in one column.
    const widths = await rows.evaluateAll((list) =>
      list.map((el) =>
        Math.round(el.querySelector("button")!.getBoundingClientRect().width),
      ),
    );
    expect(new Set(widths).size, `button widths ${widths}`).toBe(1);
    // The title is set as a hub panel's is.
    await expect(page.locator("#dialog .dialog-heading")).toHaveCSS(
      "text-transform",
      "uppercase",
    );
    await snap(page, info, "party-invite-states");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// Poster's PLAY is a slanted ink block with a hard red shadow: it stands
// out by its shape, so the old look's glow behind it is off
// (themes/poster/lobby.css). A glint crosses it about every 5 s while it
// shows (owner, 27 Nov 2026; glint.ts, tests/visual/poster-glint.spec.ts):
// one short sweep, and between sweeps nothing on it moves. With Reduce
// motion or on Low graphics nothing ever does.
test("PLAY has a drawn icon (no emoji), stands out by its shadow, and only its glint moves", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const state = (page: import("@playwright/test").Page) =>
    page.evaluate(() => {
      const play = document.getElementById("lobby-play")!;
      const sweep = getComputedStyle(play, "::after"),
        glow = getComputedStyle(play.parentElement!, "::before");
      const drawn = (s: CSSStyleDeclaration) =>
        s.content !== "none" && s.display !== "none";
      return {
        // The word; "Choose a mode" is its second line (rooms-browser.ts).
        text: play.querySelector(".lobby-play-label > b")!.textContent!.trim(),
        icon: !!play.querySelector("svg path"),
        sweepShown: drawn(sweep) && sweep.animationName !== "none",
        glowShown: drawn(glow) && glow.animationName !== "none",
        moving: play
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === "running").length,
        shadow: getComputedStyle(play).boxShadow,
        scrollX: document.documentElement.scrollWidth - innerWidth,
      };
    });
  for (const [name, options, viewport, graphics] of [
    ["normal", {}, { width: 844, height: 390 }, "high"],
    [
      "reduced motion",
      { reducedMotion: "reduce" as const },
      { width: 844, height: 390 },
      "high",
    ],
    ["low graphics", {}, { width: 1440, height: 900 }, "low"],
  ] as const) {
    const context = await browser.newContext({ viewport, ...options });
    const page = await context.newPage();
    await page.addInitScript(
      (g) => localStorage.setItem("ea-graphics", g),
      graphics,
    );
    const errors = await openLobby(page);
    const glinting = () =>
      page.evaluate(() =>
        document
          .getElementById("lobby-play")!
          .classList.contains("is-glinting"),
      );
    if (name === "normal") {
      // A sweep: the one thing on PLAY that moves, and only for its length.
      await expect
        .poll(glinting, { timeout: 8_000, intervals: [50] })
        .toBe(true);
      const during = await state(page);
      expect(during.sweepShown, name).toBe(true);
      expect(during.moving, name).toBe(1);
      await expect
        .poll(glinting, { timeout: 3_000, intervals: [50] })
        .toBe(false);
    } else {
      // Past where the first sweep would start: none came.
      await page.waitForTimeout(1_600);
      expect(await glinting(), name).toBe(false);
    }
    const s = await state(page);
    expect(s.text, name).toBe("PLAY");
    expect(s.icon, name).toBe(true);
    expect(s.sweepShown, name).toBe(false);
    expect(s.glowShown, name).toBe(false);
    expect(s.moving, name).toBe(0);
    expect(s.shadow, name).not.toBe("none");
    expect(s.scrollX, name).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
    await context.close();
  }
});

// A portrait frame on the player card: portrait-frames.css gives a framed
// card a 14px gap for the old layout, which stacked the three rows (name,
// title, XP bar) 61px tall in the 38px inside the card, the name above it
// and the bar below. The rows stay inside, as without a frame.
for (const view of [
  { width: 1440, height: 900, phone: false },
  { width: 844, height: 390, phone: true },
]) {
  test(`the player card's rows stay inside it with a portrait frame at ${view.width}x${view.height}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: view.width, height: view.height },
      isMobile: view.phone,
      hasTouch: view.phone,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(() => {
        (window as any).__raids = {
          loadout: { frame: "conductor-frame" },
          bosses: { "storm-twins": { clears: 99 } },
          clears: 99,
          highestPeril: 3,
          bestSeconds: null,
          titles: [],
          cosmetics: ["conductor-frame"],
        };
      });
      const errors = await openLobby(page);
      await expect(
        page.locator("#account-profile .portrait-frame"),
      ).toBeVisible();
      const rows = await page.evaluate(() => {
        const r = (s: string) =>
          document.querySelector(s)!.getBoundingClientRect();
        const card = r("#account-profile"),
          name = r("#account-profile .account-name"),
          xp = r("#account-profile .nav-xp");
        return {
          top: name.top - card.top,
          order: name.bottom <= xp.top,
          bottom: card.bottom - xp.bottom,
        };
      });
      // Poster sets the name in Anton, whose line box is as tall as the
      // card's top band: the box may meet the card's edge (its capitals
      // stand 6 px inside, as the screenshots show), never cross it.
      expect(rows.top, "name inside the card's top").toBeGreaterThanOrEqual(
        -0.5,
      );
      expect(rows.order, "name above the bar, apart").toBe(true);
      expect(
        rows.bottom,
        "bar inside the card's bottom",
      ).toBeGreaterThanOrEqual(2);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

// Missions and Friends are sheets: they open over the Lobby, whose stage
// (your fighter, the seats, the arrows, the nameplate) stays where it is,
// at its size, and keeps moving (owner, 5 Dec: the slide aside and shrink
// weren't needed with the Lobby's background). PLAY and the rail
// stay clear of the sheet; only words its edge would cut rest in place.
// Fails if the stage moves, shrinks, is covered or pauses its fighter when
// a sheet opens.
for (const [width, height] of [
  [667, 375],
  [1440, 900],
] as const)
  test(`Missions and Friends open over a stage that doesn't move at ${width}x${height}`, async ({
    browser,
  }) => {
    test.setTimeout(90_000);
    const phone = width < 1000;
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: phone,
      hasTouch: phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      const STAGE = [
        ".lobby-stage",
        "#lobby-fighter",
        ".lobby-nameplate",
        '[data-lobby-step="1"]',
        ".lobby-play",
      ];
      const look = () =>
        page.evaluate((sels) => {
          const out: Record<string, number[] | null> = {};
          for (const s of sels) {
            const el = document.querySelector<HTMLElement>(s);
            const r = el?.getBoundingClientRect();
            // Where it is, shown or not (a sheet hides the nameplate in
            // place; below).
            out[s] =
              el && r && r.width
                ? [r.left, r.top, r.width, r.height].map(Math.round)
                : null;
          }
          return out;
        }, STAGE);
      // Every part shows before, and the stage's place to compare with.
      const home = await look();
      for (const s of STAGE) expect(home[s], `${s} shows`).not.toBeNull();
      for (const action of ["missions", "friends"]) {
        await page.click(`.lobby-rail [data-lobby-action="${action}"]`);
        const sheet = page.locator(
          ".ui-panel-host:not([data-ui-parked], [data-ui-leaving]) .ui-sheet",
        );
        await expect(sheet).toBeVisible();
        // Over the whole entrance (a slide would show here), then settled.
        for (const wait of [60, 200, 500]) {
          await page.waitForTimeout(wait);
          expect(await look(), `${action} after ${wait} ms`).toEqual(home);
        }
        await settle(page);
        expect(await look(), `${action} settled`).toEqual(home);
        const m = await page.evaluate(() => {
          const r = (s: string) =>
            document.querySelector(s)!.getBoundingClientRect().toJSON();
          return {
            sheet: r(
              ".ui-panel-host:not([data-ui-parked], [data-ui-leaving]) .ui-sheet",
            ),
            play: r(".lobby-play"),
            rail: r(".lobby-rail"),
            stage: getComputedStyle(document.querySelector(".lobby-stage")!)
              .transform,
            covered: document.querySelectorAll(".lobby-layer [data-ui-covered]")
              .length,
            // The fighter's idle runs on under a sheet (only a dialog, the
            // drawer or a full panel sets is-covered).
            still: document
              .querySelector(".lobby-layer")!
              .classList.contains("is-covered"),
          };
        });
        expect(m.stage).toBe("none");
        expect(m.covered).toBe(0);
        expect(m.still).toBe(false);
        // Words the sheet's edge would cut rest in place: the nameplate
        // (half of "VOLTKIT" showed on a desktop), and on phones the Today
        // cards, which repeat the sheet (Daily missions beside Missions).
        await expect(page.locator(".lobby-nameplate")).toBeHidden();
        if (phone) await expect(page.locator(".lobby-cards")).toBeHidden();
        else await expect(page.locator(".lobby-cards")).toBeVisible();
        await expect(page.locator(".lobby-play")).toBeVisible();
        // PLAY and the rail stay clear of the sheet.
        for (const k of ["play"] as const)
          expect(
            m[k].left,
            `${k} right of the ${action} sheet`,
          ).toBeGreaterThanOrEqual(m.sheet.right);
        expect(
          m.rail.right,
          `rail left of the ${action} sheet`,
        ).toBeLessThanOrEqual(m.sheet.left);
        await page.keyboard.press("Escape");
        await expect(sheet).toHaveCount(0);
        expect(await look(), `${action} closed`).toEqual(home);
        await expect(page.locator(".lobby-nameplate")).toBeVisible();
        await expect(page.locator(".lobby-cards")).toBeVisible();
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The 178 px side column of a phone held sideways (667x375): the cards'
// own lines read in full, on two lines at most ("Next: Ember Festival
// frame at tie…" before), and PLAY is a finger tall with its word inside.
// PLAY's mode screen at the same size: every choice's words read in full
// inside its box, each a finger tall (the old mode button's hint was cut:
// "1v1 · a player, or a …").
test("on a 667x375 phone the cards' lines and the mode screen's words read in full", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    // Cut across, or (down = true) down too. The display font's names
    // are checked across only: Anton stands taller than its line, which
    // reads as "taller than the box" though nothing is cut.
    const cutText = (sel: string, down = true) =>
      page.evaluate(
        ([sel, down]) =>
          [...document.querySelectorAll<HTMLElement>(sel)]
            .filter((e) => e.getClientRects().length)
            .filter(
              (e) =>
                e.scrollWidth > e.clientWidth + 1 ||
                (down && e.scrollHeight > e.clientHeight + 1),
            )
            .map((e) => e.textContent),
        [sel, down] as const,
      );
    expect(await cutText(".lobby-cards > .lobby-card > small")).toEqual([]);
    const play = await page.evaluate(() => {
      const button = document
          .querySelector("#lobby-play")!
          .getBoundingClientRect(),
        text = document
          .querySelector("#lobby-play span")!
          .getBoundingClientRect();
      return {
        height: Math.round(button.height),
        inside: text.top >= button.top && text.bottom <= button.bottom,
      };
    });
    expect(play.height).toBeGreaterThanOrEqual(44);
    expect(play.inside).toBe(true);

    await openPlayModes(page);
    await settle(page);
    expect(
      await cutText(".play-modes .pm-line, .play-modes .pm-tile-text small"),
    ).toEqual([]);
    expect(
      await cutText(
        ".play-modes .pm-name, .play-modes .pm-tags i, .play-modes .pm-tile-text b, .play-modes .pm-level",
        false,
      ),
    ).toEqual([]);
    const fit = await page
      .locator(".play-modes .pm-card, .play-modes .pm-tile")
      .evaluateAll((els) =>
        els.map((el) => {
          const box = el.getBoundingClientRect();
          const words = [
            ...el.querySelectorAll(
              ".pm-name, .pm-line, .pm-tile-text b, .pm-tile-text small",
            ),
          ]
            .filter((w) => w.getClientRects().length)
            .map((w) => w.getBoundingClientRect());
          return {
            what: (el as HTMLElement).dataset.play ?? "bots",
            height: Math.round(box.height),
            inside: words.every(
              (w) =>
                w.left >= box.left - 0.5 &&
                w.right <= box.right + 0.5 &&
                w.top >= box.top - 0.5 &&
                w.bottom <= box.bottom + 0.5,
            ),
          };
        }),
      );
    // Four cards and five tiles (no Plaza tile: it is its own tab).
    expect(fit.length).toBe(9);
    for (const f of fit) {
      expect(f.height, f.what).toBeGreaterThanOrEqual(44);
      expect(f.inside, `${f.what}'s words inside it`).toBe(true);
    }
    await snap(page, info, "lobby-667x375-play-modes");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// A tap on the Lobby's background, outside the open screen, closes it, as
// the lit rail button does. A tap in the screen, a drag out of it, or a
// tap on another control (PLAY) doesn't.
test("a tap on the Lobby's background closes the open screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await openLobby(page);
  const rail = page.locator('.lobby-rail [data-lobby-action="missions"]'),
    sheet = page.locator(".missions-sheet");
  await rail.click();
  await expect(sheet).toBeVisible();
  await sheet.evaluate((el) =>
    Promise.all(el.getAnimations().map((a) => a.finished)),
  );
  // A spot on the Lobby itself: not the screen, not a control.
  const spot = await page.evaluate(() => {
    const controls =
      'button, a, input, select, textarea, label, summary, [role="button"]';
    for (let y = 860; y > 120; y -= 20)
      for (let x = 1420; x > 400; x -= 20) {
        const el = document.elementFromPoint(x, y);
        if (
          el?.closest(".lobby-layer") &&
          !el.closest(".ui-panel-host") &&
          !el.closest(controls)
        )
          return { x, y, el: el.className };
      }
    return null;
  });
  expect(spot, "a bare spot on the Lobby").not.toBeNull();
  // In the screen, and a drag from it out to that spot: it stays.
  const head = await sheet.locator(".ui-title").boundingBox();
  await page.mouse.click(head!.x + 8, head!.y + head!.height / 2);
  await page.mouse.move(head!.x + 8, head!.y + head!.height / 2);
  await page.mouse.down();
  await page.mouse.move(spot!.x, spot!.y, { steps: 4 });
  await page.mouse.up();
  await expect(sheet).toBeVisible();
  // Other controls do their own thing, and the screen stays: PLAY opens
  // its mode screen over it, and closing that leaves the screen open.
  await openPlayModes(page);
  await page.keyboard.press("Escape");
  await expect(page.locator(".play-modes")).toHaveCount(0);
  await expect(sheet).toBeVisible();
  // The bare spot closes the screen and puts out its rail button.
  await page.mouse.click(spot!.x, spot!.y);
  await expect(sheet).toHaveCount(0);
  await expect(rail).not.toHaveAttribute("aria-current", "page");
  // And the rail opens it again.
  await rail.click();
  await expect(sheet).toBeVisible();
  expect(errors).toEqual([]);
});

// The Spire card (spire-nudge.ts): once the Spire is open it stays in the
// cards' column, above Missions (a shortcut past the Raid Hub's carousel),
// on violet glass. While something is new (here: the Spire just opened by a
// Cragmuff clear) it glows and Raids gets a dot; opening the Spire's page
// puts the news out, not the card. It fits with nothing overlapping at every
// size, iPhones with their safe areas first.
const SPIRE_OPEN = {
  raids: {
    clears: 1,
    highestPeril: 1,
    bestSeconds: 200,
    titles: [],
    cosmetics: [],
    earned: [],
    bosses: {
      grumblecrag: { clears: 1, highestPeril: 1, bestSeconds: 200, runs: 1 },
    },
  },
  spire: {
    season: 0,
    highestFloor: 0,
    checkpoint: 1,
    attempts: 0,
    claimed: [],
    clears: { grumblecrag: 1 },
  },
};
async function withSpire(page: Page, records: unknown = SPIRE_OPEN) {
  await page.addInitScript((r) => {
    const w = window as any;
    w.__raids = (r as any).raids;
    w.__spire = (r as any).spire;
  }, records);
}
/** Seen on this device already (spire-nudge.ts), so the card has no news. */
async function spireSeen(page: Page) {
  await page.addInitScript(() => {
    const real = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key: string) {
      if (key.startsWith("arena-spire-seen:")) return '["s0-z1"]';
      return real.call(this, key);
    };
  });
}
// No Friends card (owner, 4 Dec): the rail has Friends.
const ALL_CARDS = ["journey", "spire", "missions"];
type Inset = { left: number; right: number; bottom: number };
const ISLAND: Inset = { left: 59, right: 59, bottom: 21 };
const NOTCH: Inset = { left: 47, right: 47, bottom: 21 };
const SPIRE_VIEWPORTS: {
  width: number;
  height: number;
  inset?: Inset;
  label?: string;
  expect: string[];
  /** Without news, where only one card fits. */
  seen?: string[];
}[] = [
  // iPhone Pro Max (Dynamic Island), iPhone 14 (notch), iPhone SE.
  {
    width: 932,
    height: 430,
    inset: ISLAND,
    label: "island",
    expect: ["journey", "spire", "missions"],
  },
  {
    width: 844,
    height: 390,
    inset: NOTCH,
    label: "notch",
    expect: ALL_CARDS,
  },
  // With the mode button gone from under the cards (PLAY opens the mode
  // screen, 5 Dec 2026), a 390 px phone has room for all three, a 320 px
  // one for two.
  { width: 844, height: 390, expect: ALL_CARDS },
  { width: 700, height: 390, expect: ALL_CARDS },
  { width: 667, height: 375, expect: ALL_CARDS },
  { width: 568, height: 320, expect: ["journey", "spire"] },
  { width: 844, height: 280, expect: ["journey", "spire"] },
  { width: 1280, height: 800, expect: ALL_CARDS },
  { width: 1180, height: 820, expect: ALL_CARDS },
  { width: 1024, height: 768, expect: ALL_CARDS },
];
for (const viewport of SPIRE_VIEWPORTS)
  for (const fresh of [true, false]) {
    const size = `${viewport.width}x${viewport.height}${viewport.label ? `-${viewport.label}` : ""}`;
    test(`the Spire card (${fresh ? "new" : "seen"}) sits above Missions without overlaps at ${size}`, async ({
      browser,
    }, info) => {
      const phone = viewport.width < 1000;
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: phone,
        hasTouch: phone,
      });
      try {
        const page = await context.newPage();
        await withSpire(page);
        if (!fresh) await spireSeen(page);
        const errors = await openLobby(page);
        if (viewport.inset) {
          await page.evaluate((inset) => {
            for (const [key, value] of Object.entries(inset))
              document.documentElement.style.setProperty(
                `--safe-${key}`,
                `${value}px`,
              );
            // The column is fitted after a resize (a rotation sets the insets).
            dispatchEvent(new Event("resize"));
          }, viewport.inset);
        }
        const card = page.locator("#lobby-spire-card");
        const badge = page.locator('.lobby-rail [data-badge-for="raids"]');
        await expect(card).toBeAttached();
        await expect(card).not.toHaveAttribute("hidden");
        if (fresh) {
          await expect(card).toContainText("The Spire is open");
          await expect(card).toContainText("Floor 5 → new title");
          await expect(card).toHaveClass(/is-new/);
          await expect(badge).toBeVisible();
        } else {
          await expect(card).toContainText("Start your climb");
          await expect(card).toContainText("Floor 5 → new title");
          await expect(card).not.toHaveClass(/is-new/);
          await expect(badge).toBeHidden();
        }
        // A solid card like the others (Poster has no glass): nothing of
        // the stage shows through its words.
        expect(
          await card.evaluate((c) => {
            // Any CSS colour (rgb(), oklch(), …) as [r, g, b, alpha 0–1], drawn on a
            // canvas: computed styles keep oklch() as oklch().
            const rgba = (c: string) => {
              const cx = document.createElement("canvas").getContext("2d")!;
              cx.fillStyle = c;
              cx.fillRect(0, 0, 1, 1);
              const d = cx.getImageData(0, 0, 1, 1).data;
              return [d[0], d[1], d[2], d[3] / 255];
            };
            return rgba(getComputedStyle(c).backgroundColor)[3];
          }),
          "the Spire card is opaque",
        ).toBe(1);
        await page.waitForTimeout(100);
        await snap(page, info, `lobby-spire-${fresh ? "new" : "seen"}-${size}`);
        const shown = await page.evaluate(() =>
          [
            ...document.querySelectorAll<HTMLElement>(
              ".lobby-cards > .lobby-card",
            ),
          ]
            .filter((c) => c.getBoundingClientRect().height > 0)
            .map((c) => c.id.replace(/^lobby-|-card$/g, "")),
        );
        expect(shown).toEqual(
          fresh ? viewport.expect : (viewport.seen ?? viewport.expect),
        );
        if (shown.includes("spire")) {
          const box = (await card.boundingBox())!;
          // A finger tall, inside the safe area on the right.
          expect(box.height).toBeGreaterThanOrEqual(44);
          expect(box.x + box.width).toBeLessThanOrEqual(
            viewport.width - (viewport.inset?.right ?? 0) + 1,
          );
        }
        const all = await boxes(page);
        for (const b of all) {
          expect(b.x, `${b.name} left edge`).toBeGreaterThanOrEqual(-1);
          expect(b.y, `${b.name} top edge`).toBeGreaterThanOrEqual(-1);
          expect(b.x + b.w, `${b.name} right edge`).toBeLessThanOrEqual(
            viewport.width + 1,
          );
          expect(b.y + b.h, `${b.name} bottom edge`).toBeLessThanOrEqual(
            viewport.height + 1,
          );
        }
        const clashes = all.flatMap((a, i) =>
          all
            .slice(i + 1)
            .filter((b) => overlap(a, b))
            .map((b) => `${a.name} × ${b.name}`),
        );
        expect(clashes).toEqual([]);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }

// A tap opens the Spire's page; that puts out the news (the glow and the
// dot on Raids) for good, and the card stays as the shortcut.
test("the Spire card opens the Spire's page and stays as a shortcut once seen", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await withSpire(page, {
      raids: SPIRE_OPEN.raids,
      spire: {
        ...SPIRE_OPEN.spire,
        highestFloor: 10,
        checkpoint: 11,
        claimed: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      },
    });
    const errors = await openLobby(page);
    const card = page.locator("#lobby-spire-card");
    const badge = page.locator('.lobby-rail [data-badge-for="raids"]');
    await expect(card).toContainText("Zone 2 is open");
    await expect(card).toContainText("Floor 20 → new title");
    await expect(card).toHaveClass(/is-new/);
    await expect(badge).toBeVisible();
    await snap(page, info, "lobby-spire-zone2-badge-844x390");
    await card.click();
    const room = page.locator(".rh-room");
    await expect(room).toHaveAttribute("data-raid-mode", "spire");
    await expect(badge).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(room).toHaveCount(0);
    await expect(card).toBeVisible();
    await expect(card).toContainText("Floor 20 → title");
    await expect(card).toContainText("10 floors to go · best 10");
    await expect(card).not.toHaveClass(/is-new/);
    await expect(badge).toBeHidden();
    // Seen is kept with the account: a reload brings the card, not the news.
    await page.reload();
    await page.waitForFunction(() => !!(window as any).__sock);
    await expect
      .poll(async () => {
        await page.evaluate(() => (window as any).__sock.fire("connect"));
        return page.locator("#lobby-fighter-name").textContent();
      })
      .not.toBe("");
    await expect(card).toBeVisible();
    await expect(card).toContainText("Floor 20 → title");
    await expect(card).not.toHaveClass(/is-new/);
    await expect(badge).toBeHidden();
    // And it still goes straight to the Spire.
    await card.click();
    await expect(room).toHaveAttribute("data-raid-mode", "spire");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("the Spire card stays away before the Spire opens, shows progress while a zone is being climbed, and the Raids page puts out its news too", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  try {
    const page = await context.newPage();
    // No Cragmuff clear: the Spire is locked.
    await withSpire(page, {
      raids: { ...SPIRE_OPEN.raids, clears: 0, bosses: {} },
      spire: { ...SPIRE_OPEN.spire, clears: {} },
    });
    const errors = await openLobby(page);
    const card = page.locator("#lobby-spire-card");
    const badge = page.locator('.lobby-rail [data-badge-for="raids"]');
    await expect(page.locator(".lobby-missions-card")).toBeVisible();
    await expect(card).toBeHidden();
    await expect(badge).toBeHidden();
    // Zone 1 under way (floor 3 cleared): the card, without news.
    await page.evaluate((r) => {
      const w = window as any;
      w.__raids = r.raids;
      w.__spire = { ...r.spire, highestFloor: 3, claimed: [1, 2, 3] };
      // As the server says after a climb or a raid: records changed.
      w.__sock.fire("economy-changed");
    }, SPIRE_OPEN);
    await page.click('.lobby-rail [data-lobby-action="raids"]');
    const room = page.locator(".rh-room");
    await expect(room).toHaveAttribute("data-raid-mode", "hall");
    await expect(room.locator("[data-raid-spire]")).toContainText("3");
    await page.keyboard.press("Escape");
    // Gone before it opens again: on CI's slow renderer the closing panel
    // (data-ui-leaving) can still be there, and `room` would match two.
    await expect(room).toHaveCount(0);
    await expect(card).toBeVisible();
    await expect(card).toContainText("Floor 5 → title");
    await expect(card).not.toHaveClass(/is-new/);
    await expect(badge).toBeHidden();
    // Now the Spire opens for this player (a fresh climb): news, and
    // opening the Spire from the Raid Hub's tile puts it out as well.
    await page.evaluate((r) => {
      const w = window as any;
      w.__spire = r.spire;
      w.__sock.fire("economy-changed");
    }, SPIRE_OPEN);
    await page.click('.lobby-rail [data-lobby-action="raids"]');
    await expect(room).toHaveAttribute("data-raid-mode", "hall");
    // (The open Raid Hub covers the cards' column; the rail shows.)
    await expect(badge).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(room).toHaveCount(0);
    await expect(card).toHaveClass(/is-new/);
    await page.click('.lobby-rail [data-lobby-action="raids"]');
    await expect(room).toHaveAttribute("data-raid-mode", "hall");
    await expect(badge).toBeVisible();
    await room.locator("[data-raid-spire]").click();
    await expect(room).toHaveAttribute("data-raid-mode", "spire");
    await expect(badge).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(room).toHaveCount(0);
    await expect(card).toBeVisible();
    await expect(card).not.toHaveClass(/is-new/);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// The whole Spire conquered (floor 70, its summit): the card says so, and
// still goes straight to the Spire (zone 7 climbs again from floor 61).
for (const viewport of [
  { width: 844, height: 390 },
  { width: 667, height: 375 },
])
  test(`the Spire card celebrates the conquered Spire at ${viewport.width}x${viewport.height}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await withSpire(page, {
        raids: SPIRE_OPEN.raids,
        spire: {
          ...SPIRE_OPEN.spire,
          highestFloor: 70,
          checkpoint: 61,
          claimed: Array.from({ length: 70 }, (_, i) => i + 1),
          clears: { grumblecrag: 1, "storm-twins": 1 },
        },
      });
      const errors = await openLobby(page);
      const card = page.locator("#lobby-spire-card");
      await expect(card).toContainText("The Spire is yours");
      await expect(card).toContainText("Climb from floor 61");
      await expect(card).not.toHaveClass(/is-new/);
      await page.waitForTimeout(100);
      await snap(
        page,
        info,
        `lobby-spire-conquered-${viewport.width}x${viewport.height}`,
      );
      await card.click();
      await expect(page.locator(".rh-room")).toHaveAttribute(
        "data-raid-mode",
        "spire",
      );
      await expect(page.locator(".rh-room .sp-conquered")).toContainText(
        "The Spire is yours!",
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("your fighter wears its skin as soon as the Lobby opens after signing in", async ({
  page,
}) => {
  await shopServer(page);
  const errors = await openLobby(page);
  // The harness account wears Storm Crown (stage 2) on Voltkit. The account
  // answers after the Lobby is first drawn: the stage must take the skin
  // then, without leaving for the Plaza and coming back.
  const art = page.locator("#lobby-fighter-art");
  await expect(art).toHaveAttribute("data-preview-champion", "voltkit");
  await expect(art).toHaveAttribute("data-preview-item", "voltkit-stormcrown");
  await expect(art).toHaveAttribute("data-preview-stage", "2");
  expect(errors).toEqual([]);
});

test("a skin answer held back until after the Lobby is up still dresses the fighter", async ({
  page,
}) => {
  await shopServer(page);
  await page.addInitScript(() => {
    // Hold /api/economy (shop-server.ts) until the Lobby is on screen.
    const ready = () => {
      const w = window as any;
      if (w.__shop) w.__shop.delay = true;
      else setTimeout(ready, 0);
    };
    ready();
  });
  const errors = await openLobby(page);
  const art = page.locator("#lobby-fighter-art");
  await expect(art).toHaveAttribute("data-preview-champion", "voltkit");
  await page.waitForFunction(() => !!(window as any).__shop.release);
  await expect(art).toHaveAttribute("data-preview-item", "");
  await page.evaluate(() => (window as any).__shop.release());
  await expect(art).toHaveAttribute("data-preview-item", "voltkit-stormcrown");
  expect(errors).toEqual([]);
});

// Join or watch (the mode menu's last row): its one action is the filled
// main button, as on every other screen (25 Nov 2026: Join was the dark
// secondary), and Close is the hub panels' Close: in Poster a square block.
test("Join or watch: Join is the filled main button and Close is a square", async ({
  browser,
}, info) => {
  for (const size of [
    { width: 667, height: 375, phone: true },
    { width: 1440, height: 900, phone: false },
  ]) {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await openLobby(page);
      await openPlayPanel(page);
      const look = await page.evaluate(() => {
        const join = document.getElementById("join")!;
        const close = document.querySelector<HTMLElement>(
          ".home-play-drawer .home-panel-close",
        )!;
        const drawer = document
          .querySelector(".home-play-drawer")!
          .getBoundingClientRect();
        const j = join.getBoundingClientRect();
        const c = close.getBoundingClientRect();
        // Any CSS colour (rgb(), oklch(), …) as [r, g, b, alpha 0–1], drawn on a
        // canvas: computed styles keep oklch() as oklch().
        const rgba = (c: string) => {
          const cx = document.createElement("canvas").getContext("2d")!;
          cx.fillStyle = c;
          cx.fillRect(0, 0, 1, 1);
          const d = cx.getImageData(0, 0, 1, 1).data;
          return [d[0], d[1], d[2], d[3] / 255];
        };
        const opaque = (c: string) => rgba(c)[3] === 1;
        const fill = getComputedStyle(join).backgroundColor;
        return {
          // Filled in the element colour, apart from the drawer behind it.
          joinFilled:
            opaque(fill) &&
            fill !==
              getComputedStyle(document.querySelector(".home-play-drawer")!)
                .backgroundColor,
          joinInside: j.left >= drawer.left && j.right <= drawer.right,
          joinHeight: Math.round(j.height),
          closeSquare: Math.round(c.width) === Math.round(c.height),
          closeSize: Math.round(c.width),
        };
      });
      const where = `${size.width}x${size.height}`;
      expect(look.joinFilled, where).toBe(true);
      expect(look.joinInside, where).toBe(true);
      // A thumb tall on a phone (a desktop's is 42 px, for a mouse).
      expect(look.joinHeight, where).toBeGreaterThanOrEqual(
        size.phone ? 44 : 40,
      );
      expect(look.closeSquare, where).toBe(true);
      expect(look.closeSize, where).toBeGreaterThanOrEqual(40);
      await snap(page, info, `join-or-watch-${where}`);
    } finally {
      await context.close();
    }
  }
});

test("the Party sheet: who can join, a ready check and its answers", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    const me = "11111111-1111-4111-8111-111111111111",
      kai = "44444444-4444-4444-8444-444444444444",
      bo = "66666666-6666-4666-8666-666666666666";
    await page.evaluate(() => {
      const w = window as any;
      w.__requests = [];
      w.__reply = (ev: string, data: unknown) => {
        w.__requests.push([ev, data]);
        return { ok: true };
      };
    });
    const sent = (event: string) =>
      page.evaluate(
        (event) =>
          (window as any).__requests.find(([ev]: [string]) => ev === event),
        event,
      );
    const fire = (leader: string, extra: Record<string, unknown> = {}) =>
      page.evaluate(
        ([me, kai, bo, leader, extra]) =>
          (window as any).__sock.fire("party", {
            code: "PARTY8",
            leader,
            members: [
              { id: me, name: "tester", character: "voltkit" },
              { id: kai, name: "Kai", character: "tidefin" },
              { id: bo, name: "Bo", character: "lumoth" },
            ],
            room: null,
            invites: [],
            ...(extra as object),
          }),
        [me, kai, bo, leader, extra] as const,
      );
    // Leading: the party bar opens the sheet; you choose who can join.
    await fire(me);
    await page.locator("#lobby-party-chip").click();
    await page.locator(".lobby-party-open").click();
    const sheet = page.locator("#party-sheet");
    await expect(sheet).toBeVisible();
    await expect(page.locator("#dialog")).toContainText("Your party · 3/4");
    await expect(
      sheet.locator('[data-ui-party-privacy="ask"]'),
    ).toHaveAttribute("aria-pressed", "true");
    await settle(page);
    await snap(page, info, "party-sheet-leader");
    await sheet.locator('[data-ui-party-privacy="open"]').click();
    await expect
      .poll(() => sent("party-privacy"))
      .toEqual(["party-privacy", { privacy: "open" }]);
    // The server's answer redraws the open sheet.
    await fire(me, { privacy: "open" });
    await expect(
      sheet.locator('[data-ui-party-privacy="open"]'),
    ).toHaveAttribute("aria-pressed", "true");
    await sheet.locator('[data-party-sheet="ready-check"]').click();
    await expect.poll(() => sent("party-ready-check")).toBeTruthy();
    // The check is on: Kai answered, Bo hasn't yet.
    await fire(me, {
      privacy: "open",
      check: {
        until: Date.now() + 20000,
        answers: { [me]: true, [kai]: true },
        done: false,
      },
    });
    await expect(sheet).toContainText("Waiting…");
    await expect(
      sheet.locator('[data-party-sheet="ready-check"]'),
    ).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(page.locator("#lobby-slot-0 .lobby-ready")).toHaveText("✓");
    await expect(page.locator("#lobby-slot-1 .lobby-ready")).toHaveText("…");
    await settle(page);
    await snap(page, info, "party-ready-seats");
    // Bo says no: the leader hears who isn't ready.
    await fire(me, {
      privacy: "open",
      check: {
        until: Date.now() + 20000,
        answers: { [me]: true, [kai]: true, [bo]: false },
        done: true,
      },
    });
    await expect(page.locator("#toast")).toContainText("Not ready: Bo.");
    // A member: the leader's check asks you, with Ready and Not ready.
    await fire(kai, {
      check: {
        until: Date.now() + 20000,
        answers: { [kai]: true },
        done: false,
      },
    });
    const notice = page.locator(".room-invite-notice");
    // A closed sheet stays closed when the party changes.
    await expect(page.locator("#dialog")).not.toBeVisible();
    await expect(notice).toContainText("Kai asks if you're ready to play");
    await settle(page);
    await snap(page, info, "party-ready-prompt");
    await notice.locator("[data-invite-join]").click();
    await expect
      .poll(() => sent("party-ready"))
      .toEqual(["party-ready", { ready: true }]);
    await expect(notice).toBeHidden();
    // A member sees who can join, but only the leader changes it.
    await page.locator("#lobby-party-chip").click();
    await page.locator(".lobby-party-open").click();
    await expect(
      page.locator('#party-sheet [data-ui-party-privacy="closed"]'),
    ).toBeDisabled();
    await expect(page.locator("#party-sheet")).toContainText(
      "The leader chooses.",
    );
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
