import { expect, test, type Page } from "@playwright/test";
import { askReducedMotion, openLobby, settle, snap } from "./helpers";
import { shopServer, taking } from "./shop-server";
import { ISLAND, setInsets } from "./ui-measure";

// The pet you take along stands with your fighter in the Lobby
// (pets/lobby-pet.ts, docs/pets.md "In the Lobby"): beside it on its left,
// level with it (owner, 15 Dec: "Pet ngang hàng"), clear of its body, never
// over a button, a card or a safe area, and moving part by part. With
// friends the row makes room for it. None without a pet; Take along and Put
// away in the Shop show at once. That nothing covers it:
// lobby-pet-layer.spec.ts.
const SIZES = [
  {
    name: "667x375",
    width: 667,
    height: 375,
    phone: true,
    pet: "pet-sproutling-classic",
  },
  {
    name: "844x390",
    width: 844,
    height: 390,
    phone: true,
    pet: "pet-quillpup-dragonling",
  },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    pet: "pet-shellkin-nebula",
    island: true,
  },
  {
    name: "1280x720",
    width: 1280,
    height: 720,
    phone: false,
    pet: "pet-sproutling-aurora",
  },
];
type Box = { l: number; t: number; r: number; b: number };

/** What the pet's canvas draws (its inked pixels), in page px; and a hash of them. */
const petInk = (page: Page, selector = "#lobby-fighter > .lobby-pet") =>
  page.evaluate((selector) => {
    const c = document.querySelector<HTMLCanvasElement>(selector)!;
    // Read a copy in memory, never the canvas itself: the first read of a
    // canvas on the graphics card and the later ones (Chrome then keeps it
    // in memory) round its soft edge pixels differently, so the same
    // picture hashed apart between two reads on CI (6 Dec, #1005).
    const copy = document.createElement("canvas");
    copy.width = c.width;
    copy.height = c.height;
    const g = copy.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(c, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width,
      y0 = c.height,
      x1 = -1,
      y1 = -1,
      h = 0;
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++) {
        const a = d[(y * c.width + x) * 4 + 3];
        h = (h * 31 + a + d[(y * c.width + x) * 4]) | 0;
        // The shadow is faint (a third opaque): only the pet counts.
        if (a < 140) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    const r = c.getBoundingClientRect(),
      k = r.width / c.width;
    return {
      l: r.left + x0 * k,
      t: r.top + y0 * k,
      r: r.left + (x1 + 1) * k,
      b: r.top + (y1 + 1) * k,
      hash: h,
      // The canvas's pixels and CSS size, to tell a repaint from a resize.
      size: `${c.width}x${c.height} at ${r.width.toFixed(1)}px`,
      png: c.toDataURL(),
    };
  }, selector);
const rects = (page: Page, selector: string) =>
  page.evaluate(
    (s) =>
      [...document.querySelectorAll(s)]
        .map((e) => e.getBoundingClientRect())
        .filter((b) => b.width && b.height)
        .map((b) => ({ l: b.left, t: b.top, r: b.right, b: b.bottom })),
    selector,
  );
const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) *
  Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));

for (const size of SIZES)
  test(`the pet stands beside the Lobby fighter at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, taking(size.pet));
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
        timeout: 30_000,
      });
      const pet = page.locator(".lobby-pet");
      await expect(pet).toHaveAttribute("data-pet", size.pet);
      await expect(pet).toHaveClass(/is-rigged/, { timeout: 20_000 });
      await settle(page);
      await page.waitForTimeout(600);
      await snap(page, info, `lobby-pet-${size.name}`);

      const ink = await petInk(page);
      const fighter = (await rects(page, "#lobby-fighter"))[0];
      const fw = fighter.r - fighter.l;
      // A pet's size: about a third of the fighter's box (its longer side:
      // a Shellkin is wide and low, shorter still ducked into its shell).
      const long = Math.max(ink.b - ink.t, ink.r - ink.l);
      expect(long).toBeGreaterThan(fw * 0.22);
      expect(long).toBeLessThan(fw * 0.5);
      // Beside the fighter on its left, clear of its body (the middle 70%
      // of its box, as for a friend's fighter below).
      expect(ink.r, "clear of the fighter's body").toBeLessThan(
        fighter.l + fw * 0.15,
      );
      expect(ink.l, "close beside the fighter").toBeGreaterThan(
        fighter.l - fw * 0.4,
      );
      expect(
        await pet.evaluate(
          (e) =>
            Number(getComputedStyle(e).zIndex) -
            Number(
              getComputedStyle(document.querySelector("#lobby-fighter-art")!)
                .zIndex,
            ),
        ),
        "drawn in front of the fighter's canvas",
      ).toBeGreaterThan(0);
      // Level with the fighter (owner, 15 Dec: "Pet ngang hàng"): the pet's
      // ground line is the fighter's, 93% down the figure, where the
      // fighter's shadow lies.
      const ground = await pet.evaluate((e) => {
        const r = e.getBoundingClientRect();
        const part = (name: string) =>
          Number((e as HTMLElement).style.getPropertyValue(name));
        return (
          r.top + (r.height * part("--pet-fx-ground")) / part("--pet-fx-size")
        );
      });
      expect(
        Math.abs(ground - (fighter.t + (fighter.b - fighter.t) * 0.93)),
        "the pet's ground line on the fighter's",
      ).toBeLessThan(1.5);
      // What it draws ends there: a flier hovers a little over the line, a
      // skin's glow on the floor reaches a little under it.
      expect(ink.b).toBeGreaterThan(fighter.t + fw * 0.84);
      expect(ink.b).toBeLessThan(fighter.t + fw * 0.99);
      // Clear of the rail, the star, PLAY, the mode button, the nameplate,
      // the top bar and the screen's edges and safe areas.
      for (const s of [
        ".lobby-rail",
        ".lobby-cards > :not([hidden])",
        "#lobby-play",
        "#lobby-mode",
        ".lobby-nameplate",
        ".lobby-invite",
        "#account-profile",
        ".hub-scenes",
      ])
        for (const r of await rects(page, s))
          expect(overlap(ink, r), `pet over ${s}`).toBe(0);
      const inset = size.island
        ? ISLAND
        : { left: 0, right: 0, top: 0, bottom: 0 };
      expect(ink.l).toBeGreaterThanOrEqual(inset.left);
      expect(ink.b).toBeLessThanOrEqual(size.height - inset.bottom);

      // It moves: what it draws changes while it stands.
      await expect
        .poll(async () => (await petInk(page)).hash, { timeout: 5_000 })
        .not.toBe(ink.hash);
      // ...in one spot: it never wanders off (owner, 5 Dec: "đừng cho nó
      // chạy lung tung").
      for (let i = 0; i < 4; i++) {
        await page.waitForTimeout(400);
        const now = await petInk(page);
        expect(
          Math.abs((now.l + now.r) / 2 - (ink.l + ink.r) / 2),
        ).toBeLessThan(fw * 0.08);
      }
      // Taps go to the fighter, not the pet.
      expect(await pet.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe(
        "none",
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const size of [SIZES[1], SIZES[3]])
  test(`with friends the row makes room for the pet at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, taking(size.pet));
      const errors = await openLobby(page);
      await expect(page.locator(".lobby-pet")).toHaveClass(/is-ready/, {
        timeout: 20_000,
      });
      const me = "11111111-1111-4111-8111-111111111111";
      const friends = [
        {
          id: "33333333-3333-4333-8333-333333333333",
          name: "Pal",
          character: "tidefin",
          pet: { species: "shellkin", skin: "pet-shellkin-classic" },
        },
        {
          id: "66666666-6666-4666-8666-666666666666",
          name: "Bo",
          character: "voltkit",
        },
        {
          id: "77777777-7777-4777-8777-777777777777",
          name: "Kit",
          character: "cindrake",
          pet: { species: "quillpup", skin: "pet-quillpup-cometking" },
        },
      ];
      for (const n of [1, 2, 3]) {
        await page.evaluate(
          ([me, members]) =>
            (window as any).__sock.fire("party", {
              code: "PARTY2",
              leader: me,
              members: [
                { id: me, name: "tester", character: "voltkit" },
                ...members,
              ],
            }),
          [me, friends.slice(0, n)] as const,
        );
        await expect(page.locator("#lobby-party-bar")).toContainText(
          `Party · ${n + 1}/4`,
        );
        await expect(page.locator(".lobby-party")).toHaveClass(/has-pet/);
        await settle(page);
        await page.waitForTimeout(700);
        await snap(page, info, `lobby-pet-party${n + 1}-${size.name}`);
        // Everyone's pet (yours, Pal's, Kit's; Bo has none) stands close on
        // its own fighter's left, never over another fighter, another pet,
        // the INVITE, the folded rail, the tabs or PLAY.
        const owners = ["#lobby-fighter"];
        for (const f of friends.slice(0, n))
          if (f.pet) owners.push(`[data-pet-owner="${f.name}"]`);
        await expect(page.locator(".lobby-pet.is-rigged")).toHaveCount(
          owners.length,
          { timeout: 20_000 },
        );
        // Tag each seat's art with its friend's name, to find their pet.
        await page.evaluate(() => {
          for (const fig of document.querySelectorAll<HTMLElement>(
            ".lobby-slot-wrap:not([hidden]) .lobby-member",
          ))
            fig
              .querySelector(".lobby-member-art")!
              .setAttribute(
                "data-pet-owner",
                fig.querySelector("figcaption")!.textContent!.trim(),
              );
        });
        const arts = await rects(
          page,
          "#lobby-fighter, .lobby-slot-wrap:not([hidden]) .lobby-member-art",
        );
        const inks: Box[] = [];
        for (const owner of owners) {
          const ink = await petInk(page, `${owner} .lobby-pet`);
          const box = (await rects(page, owner))[0];
          const w = box.r - box.l;
          expect(ink.r, `${owner}'s pet clear of their body`).toBeLessThan(
            box.l + w * 0.15,
          );
          expect(ink.l, `${owner}'s pet close beside them`).toBeGreaterThan(
            box.l - w * 0.4,
          );
          for (const r of arts) {
            if (Math.abs(r.l - box.l) < 1) continue;
            const rw = r.r - r.l;
            const core = { ...r, l: r.l + rw * 0.15, r: r.r - rw * 0.15 };
            expect(overlap(ink, core), `${owner}'s pet over a fighter`).toBe(0);
          }
          for (const other of inks)
            expect(overlap(ink, other), "two pets overlap").toBe(0);
          for (const sel of [
            ".lobby-invite:not([hidden]) .lobby-slot",
            ".lobby-rail",
            "#lobby-journey",
            "#lobby-play",
          ])
            for (const r of await rects(page, sel))
              expect(overlap(ink, r), `pet over ${sel}`).toBe(0);
          inks.push(ink);
        }
      }
      // In Pal's party Pal leads from the middle with their pet, and yours
      // stands by your own seat.
      await page.evaluate(
        ([me, members]) =>
          (window as any).__sock.fire("party", {
            code: "PARTY2",
            leader: members[0].id,
            members: [
              { id: me, name: "tester", character: "voltkit" },
              ...members,
            ],
          }),
        [me, friends.slice(0, 1)] as const,
      );
      await expect(page.locator("#lobby-fighter > .lobby-pet")).toHaveAttribute(
        "data-pet",
        "pet-shellkin-classic",
      );
      await expect(
        page.locator(".lobby-member.is-you .lobby-pet"),
      ).toHaveAttribute("data-pet", size.pet);
      await settle(page);
      await page.waitForTimeout(700);
      await snap(page, info, `lobby-pet-guest-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("no pet, no change; Take along and Put away show in the Lobby at once", async ({
  browser,
}, info) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await shopServer(page, { balance: 5000 });
    const errors = await openLobby(page);
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
      timeout: 30_000,
    });
    await expect(page.locator(".lobby-pet")).toHaveCount(0);
    await expect(page.locator(".lobby-party")).not.toHaveClass(/has-pet/);
    // The Shop: Sproutling's free day takes it along.
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await expect(page.locator(".fit-room")).toBeVisible();
    await page.click('[data-ui-section="pets"]');
    await page.click('[data-pet-species="sproutling"]');
    await page.click('.pet-plans [data-pet-try="sproutling"]');
    await expect(page.locator(".ui-panel-foot [data-fit-pets]")).toBeVisible();
    await expect(page.locator(".lobby-pet")).toHaveAttribute(
      "data-pet",
      "pet-sproutling-classic",
    );
    // Put away (in My Pets): it goes.
    await page.click(".ui-panel-foot [data-fit-pets]");
    await page.click("[data-pet-hide]");
    await expect(page.locator(".lobby-pet")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.locator(".fit-room:not([data-ui-leaving])")).toHaveCount(
      0,
    );
    await settle(page);
    await snap(page, info, "lobby-pet-none-844x390");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

for (const how of ["reduced", "low"] as const)
  test(`the pet is one still picture with ${how === "low" ? "Low graphics" : "Reduce motion"}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      if (how === "low")
        await page.addInitScript(() =>
          localStorage.setItem("ea-graphics", "low"),
        );
      else await askReducedMotion(page, true).catch(() => {});
      await shopServer(page, taking("pet-quillpup-classic"));
      const errors = await openLobby(page);
      if (how === "reduced") await askReducedMotion(page, true);
      const pet = page.locator(".lobby-pet");
      await expect(pet).toHaveClass(/is-ready/, { timeout: 20_000 });
      await settle(page);
      await page.waitForTimeout(500);
      const a = await petInk(page);
      await page.waitForTimeout(800);
      const b = await petInk(page);
      // On a miss, both pictures as PNGs, to see what changed between them.
      expect(
        b.hash,
        `it stands still (${a.size} → ${b.size})${b.hash === a.hash ? "" : `\nfirst: ${a.png}\nthen: ${b.png}`}`,
      ).toBe(a.hash);
      await expect(pet).not.toHaveClass(/is-rigged/);
      await snap(page, info, `lobby-pet-${how}-844x390`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// What a player owns never disappears on a weak phone, it gets lighter
// (owner, 22 Dec 2026): at Low, where no part moves, a Mythical still
// arrives, one finished picture rising as it fades in; with Reduce motion it
// only fades. Both by the compositor alone: opacity and translate.
for (const { how, pet, moves } of [
  {
    how: "low",
    pet: "pet-shellkin-nebula",
    moves: ["opacity", "shadow", "translate"],
  },
  { how: "low", pet: "pet-quillpup-classic", moves: ["opacity", "shadow"] },
  { how: "reduced", pet: "pet-shellkin-nebula", moves: ["fade", "shadow"] },
] as const)
  test(`${pet} comes in by ${moves.join(" and ")} with ${how === "low" ? "Low graphics" : "Reduce motion"}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript((low) => {
        if (low) localStorage.setItem("ea-graphics", "low");
        const seen = new Set<string>();
        (window as any).__petMoves = seen;
        const note = (e: Event) => {
          const el = e.target as Element;
          if (el.matches?.(".lobby-pet-shadow")) seen.add("shadow");
          if (!el.matches?.(".lobby-pet")) return;
          seen.add(
            e instanceof TransitionEvent
              ? e.propertyName
              : (e as AnimationEvent).animationName.replace("lobby-pet-", ""),
          );
        };
        addEventListener("transitionrun", note, true);
        addEventListener("animationstart", note, true);
      }, how === "low");
      if (how === "reduced") await askReducedMotion(page, true).catch(() => {});
      await shopServer(page, taking(pet));
      const errors = await openLobby(page);
      const shown = page.locator("#lobby-fighter > .lobby-pet");
      await expect(shown).toHaveClass(/is-ready/, { timeout: 20_000 });
      await settle(page);
      await expect(shown).toHaveCSS("opacity", "1");
      expect(
        await shown.evaluate((el) => {
          const { translate } = getComputedStyle(el);
          return /[1-9]/.test(translate) ? translate : "at rest";
        }),
      ).toBe("at rest");
      expect(
        await page.evaluate(() => [...(window as any).__petMoves].sort()),
      ).toEqual(moves);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Taps on the Lobby after Settings has been open (owner, 8 Dec: "pet bị
// chớp chớp theo tap"). Settings gave its Graphics click to everything
// carrying data-graphics, the Lobby's layer too: each tap then chose a
// graphics level (Auto, overriding High) and drew the pet afresh, fading in.
// The pet stays the same canvas, and the setting stays the player's.
test("taps on the Lobby after Settings never redraw the pet or change Graphics", async ({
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
    await page.addInitScript(() => {
      try {
        if (!sessionStorage.getItem("graphics-set")) {
          localStorage.setItem("ea-graphics", "high");
          sessionStorage.setItem("graphics-set", "1");
        }
      } catch {
        /* No storage. */
      }
    });
    await shopServer(page, taking("pet-quillpup-dragonling"));
    const errors = await openLobby(page);
    const pet = page.locator("#lobby-fighter > .lobby-pet");
    await expect(pet).toHaveClass(/is-rigged/, { timeout: 20_000 });
    await settle(page);
    await pet.evaluate((c) => ((window as any).__pet = c));

    await page.locator("#home-settings").tap();
    await expect(page.locator("dialog[open]")).toBeVisible();
    await expect(
      page.locator('.prefs-choice [data-graphics="high"]'),
    ).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await settle(page);

    // Empty background: the top middle, and right of the fighter.
    for (const [x, y] of [
      [420, 60],
      [560, 150],
      [420, 60],
    ]) {
      await page.touchscreen.tap(x, y);
      await page.waitForTimeout(150);
    }
    expect(
      await page.evaluate(
        () =>
          document.querySelector("#lobby-fighter > .lobby-pet") ===
          (window as any).__pet,
      ),
      "the same pet canvas, never drawn afresh",
    ).toBe(true);
    await expect(pet).toHaveCSS("opacity", "1");
    expect(
      await page.evaluate(() => localStorage.getItem("ea-graphics")),
      "Graphics stays High",
    ).toBe("high");

    // Settings' own Graphics buttons still choose.
    await page.locator("#home-settings").tap();
    await page.locator('.prefs-choice [data-graphics="low"]').tap();
    expect(await page.evaluate(() => localStorage.getItem("ea-graphics"))).toBe(
      "low",
    );
    await expect(
      page.locator('.prefs-choice [data-graphics="low"]'),
    ).toHaveAttribute("aria-checked", "true");
    await expect(
      page.locator('.prefs-choice [data-graphics="high"]'),
    ).toHaveAttribute("aria-checked", "false");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
