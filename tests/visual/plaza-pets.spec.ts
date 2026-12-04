import { expect, test, type Page } from "@playwright/test";
import { openLobby, openPlaza, settle, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * Pets beyond the match (docs/pets.md, owner 4 Dec): the pet that follows
 * you trots after you in the Plaza, and shows on the Plaza's card (tap
 * someone) and on your own player card. At the small phones held sideways
 * (the island's insets too) and a desktop.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "1280x720", width: 1280, height: 720, phone: false },
];

/** Your pet and its distance from you, in world px. */
const myPet = (page: Page) =>
  page.evaluate(() => {
    const P = (window as any).__plaza.P;
    return P.pet?.ready
      ? {
          skin: P.pet.skin.id as string,
          gap: Math.hypot(P.pet.x - P.x, P.pet.y - P.y),
          behind: Math.sign(P.pet.x - P.x) === -Math.sign(P.face),
          x: P.pet.x as number,
          y: P.pet.y as number,
        }
      : null;
  });

/** A badge measured: inside its card, a finger tall, its words whole. */
const badgeFit = (page: Page, card: string) =>
  page.evaluate((card) => {
    const c = document.querySelector(card)!,
      b = c.querySelector(".pet-badge") as HTMLElement | null;
    if (!b) return null;
    const cr = c.getBoundingClientRect(),
      br = b.getBoundingClientRect(),
      art = b.querySelector(".pet-badge-art")!.getBoundingClientRect(),
      words = [...b.querySelectorAll<HTMLElement>(".pet-badge-text *")];
    return {
      height: br.height,
      inside:
        br.left >= cr.left - 0.5 &&
        br.right <= cr.right + 0.5 &&
        br.top >= cr.top - 0.5 &&
        br.bottom <= cr.bottom + 0.5,
      // The art sits in the middle of the badge's height.
      artOff: Math.abs(art.top + art.height / 2 - (br.top + br.height / 2)),
      cut: words
        .filter(
          (w) =>
            w.scrollWidth > w.clientWidth + 1 ||
            getComputedStyle(w).textOverflow === "ellipsis",
        )
        .map((w) => w.className || w.tagName),
      text: b.innerText.replace(/\s+/g, " ").trim(),
      label: b.getAttribute("aria-label"),
    };
  }, card);

/**
 * The pet on the Plaza's card: the badge's row on a desktop, one line
 * beside their level on a phone held sideways (no height for the row).
 */
async function cardPet(page: Page, phone: boolean, label: string | RegExp) {
  if (!phone) {
    const fit = (await badgeFit(page, "#pz-card"))!;
    expect(fit, "a pet on their card").not.toBeNull();
    if (typeof label === "string") expect(fit.label).toBe(label);
    else expect(fit.label).toMatch(label);
    expect(fit.height).toBeGreaterThanOrEqual(44);
    expect(fit.inside, "inside the card").toBe(true);
    expect(fit.artOff).toBeLessThanOrEqual(1);
    expect(fit.cut, "nothing cut short").toEqual([]);
    return fit;
  }
  const line = await page.evaluate(() => {
    const c = document.querySelector("#pz-card")!,
      small = c.querySelector(".pc-h small") as HTMLElement,
      l = small.querySelector(".pet-line") as HTMLElement,
      art = l.querySelector(".pet-line-art")!.getBoundingClientRect(),
      name = l.querySelector(".pet-line-name")!.getBoundingClientRect(),
      row = c.querySelector(".pc-pet") as HTMLElement;
    return {
      label: l.getAttribute("aria-label"),
      text: small.innerText.replace(/\s+/g, " ").trim(),
      // The line whole: no "…", picture and name on one line.
      whole: small.scrollWidth <= small.clientWidth + 1,
      oneLine: Math.abs(
        art.top + art.height / 2 - (name.top + name.height / 2),
      ),
      art: art.width,
      rowShown: row.getClientRects().length > 0,
    };
  });
  if (typeof label === "string") expect(line.label).toBe(label);
  else expect(line.label).toMatch(label);
  expect(line.whole, `"${line.text}" whole`).toBe(true);
  expect(line.oneLine).toBeLessThanOrEqual(2);
  expect(line.art).toBe(20);
  expect(line.rowShown, "one pet on the card").toBe(false);
  return line;
}

for (const size of SIZES) {
  test(`your pet follows you in the Plaza, and theirs shows on their card (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const ctx = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await ctx.newPage();
      const errors = await openPlaza(page);
      if (size.island) await setInsets(page, ISLAND);
      // You take a Comet King Quillpup along (the server reads it from the
      // database: plaza-appearance.ts); stand in the open, facing right.
      await page.evaluate(() => {
        const w = window as any;
        w.__plazaPosition(1260, 1000);
        w.__plazaWorld.updateProfile("local", {
          pet: { species: "quillpup", skin: "pet-quillpup-cometking" },
        });
      });
      await expect
        .poll(async () => (await myPet(page))?.skin, { timeout: 15_000 })
        .toBe("pet-quillpup-cometking");
      // It settles a little behind you, the way you came, beside your feet.
      await expect
        .poll(async () => {
          const p = (await myPet(page))!;
          return p.gap > 30 && p.gap < 50 && p.behind;
        })
        .toBe(true);
      const order: string[] = await page.evaluate(() => {
        const d = (window as any).__plaza;
        d.drawOrder();
        return new Promise((r) => setTimeout(() => r(d.drawOrder()), 400));
      });
      expect(order).toContain("my-pet");
      await snap(page, info, `plaza-pet-${size.name}`);

      // Walk left: it follows, and comes round to your other side.
      await page.evaluate(() => (window as any).__plazaPosition(1140, 1000));
      await expect
        .poll(async () => {
          const p = (await myPet(page))!;
          return p.gap < 50;
        })
        .toBe(true);

      // At the end of the dock, facing the water: it stays on the planks.
      await page.evaluate(() => {
        const w = window as any;
        w.__plazaPosition(2050, 1426);
        w.__plaza.P.face = -1;
      });
      await page.waitForTimeout(1200);
      const dock = (await myPet(page))!;
      const P = { x: 2210, y: 1450, rx: 220, ry: 118 };
      const inPond =
        ((dock.x - P.x) / P.rx) ** 2 + ((dock.y - P.y) / P.ry) ** 2 < 1;
      // In the pond's ellipse only where the dock's planks are.
      if (inPond) {
        expect(dock.x).toBeLessThanOrEqual(2056.5);
        expect(dock.y).toBeGreaterThanOrEqual(1407.5);
        expect(dock.y).toBeLessThanOrEqual(1432.5);
      }

      // The Stroller walks a Sakura Bud Sproutling: tap them (on the
      // right: a phone's left half is the joystick's).
      await page.evaluate(() => {
        const w = window as any,
          c = w.__plazaWorld.copies.get(1),
          f = c.folk.find((o: any) => o.profile.name === "Stroller");
        f.body.x = 1400;
        f.body.y = 1000;
        f.tx = 1400;
        f.ty = 1000;
        f.wait = 60;
        w.__plazaPosition(1300, 1000);
      });
      await expect
        .poll(() =>
          page.evaluate(() => {
            const b = [...(window as any).__plaza.others.values()].find(
              (o: any) => o.name === "Stroller",
            );
            return b?.pet?.ready
              ? Math.hypot(b.pet.x - b.x, b.pet.y - b.y) < 50
              : false;
          }),
        )
        .toBe(true);
      // The camera eases after a teleport: aim once the view holds still.
      const aim = () =>
        page.evaluate(() => {
          const p = (window as any).__plaza,
            b = [...p.others.values()].find((o: any) => o.name === "Stroller");
          const c = p.worldClient(b.x, b.y - 30);
          return { x: Math.round(c.x), y: Math.round(c.y) };
        });
      let s = await aim();
      await expect
        .poll(async () => {
          const was = s;
          s = await aim();
          const still = Math.hypot(s.x - was.x, s.y - was.y) < 1;
          // On the screen, in its right half (a phone's left half is the
          // joystick's), clear of the HUD's rows.
          return (
            still &&
            s.x > size.width / 2 &&
            s.x < size.width - 120 &&
            s.y > 120 &&
            s.y < size.height - 60
          );
        })
        .toBe(true);
      // A finger on a phone, the mouse on a desktop.
      if (size.phone) await page.touchscreen.tap(s.x, s.y);
      else await page.mouse.click(s.x, s.y);
      const card = page.locator("#pz-card");
      await expect(card).toBeVisible();
      await expect(card).toContainText("Stroller");
      await settle(page);
      const pet = await cardPet(
        page,
        size.phone,
        "Their pet: Sakura Bud, a common Sproutling",
      );
      expect(pet.text).toMatch(size.phone ? /Sakura Bud/ : /SAKURA BUD/);
      // The card still fits the screen, under the HUD.
      const cb = (await card.boundingBox())!;
      expect(cb.y + cb.height).toBeLessThanOrEqual(size.height);
      expect(cb.x).toBeGreaterThanOrEqual(0);
      expect(cb.x + cb.width).toBeLessThanOrEqual(size.width);
      await snap(page, info, `plaza-pet-card-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await ctx.close();
    }
  });

  test(`your player card shows the pet that follows you (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(90_000);
    const ctx = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await ctx.newPage();
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      // You have woken a Quillpup and take it along in its Comet King
      // skin (answered as /api/pets does).
      await page.evaluate(() => {
        const fetch = window.fetch.bind(window);
        window.fetch = async (input, init) => {
          const url = String(input instanceof Request ? input.url : input);
          if (new URL(url, location.href).pathname !== "/api/pets")
            return fetch(input, init);
          const now = Date.now();
          return new Response(
            JSON.stringify({
              pets: {
                sproutling: {
                  adopted: false,
                  trialUsed: false,
                  powerUntil: null,
                },
                quillpup: {
                  adopted: true,
                  trialUsed: true,
                  powerUntil: new Date(now + 5 * 86400e3).toISOString(),
                },
                shellkin: {
                  adopted: false,
                  trialUsed: false,
                  powerUntil: null,
                },
              },
              skins: ["pet-quillpup-cometking"],
              active: "quillpup",
              wearing: { quillpup: "pet-quillpup-cometking" },
              now: new Date(now).toISOString(),
              balance: 2340,
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        };
      });
      await page.click("#account-profile");
      const panel = page.locator(".profile-panel");
      await expect(panel).toBeVisible();
      await expect(panel.locator(".pf-card-pet .pet-badge")).toHaveCount(1);
      await settle(page);
      await snap(page, info, `profile-pet-${size.name}`);
      const badge = panel.locator(".pf-card-pet .pet-badge");
      await expect(badge).toHaveAttribute(
        "aria-label",
        "Your pet: Comet King, a mythical Quillpup",
      );
      // Your avatar keeps its size (profile.spec.ts: at least 85 px on a
      // phone), whole and round, above the words.
      const art = await panel.evaluate((p) => {
        const R = (s: string) => p.querySelector(s)!.getBoundingClientRect();
        const card = R(".pf-card"),
          a = R(".pf-card-avatar > *"),
          t = R(".pf-card-text"),
          c = R(".pf-card-avatar > .pet-companion");
        return {
          size: Math.round(a.width),
          square: Math.abs(a.width - a.height) <= 1,
          inside: a.left >= card.left - 0.5 && a.right <= card.right + 0.5,
          above: a.bottom <= t.top + 0.5,
          companion: {
            shown: c.width > 0,
            width: c.width,
            // Beside the portrait, not over it; inside the card; feet level
            // with the portrait's foot (the art's ground line is 92% down).
            beside: c.left >= a.right - 1,
            inside:
              c.right <= card.right + 0.5 &&
              c.top >= card.top - 0.5 &&
              c.bottom <= t.top + 0.5,
            feet: Math.abs(c.top + c.height * 0.92 - a.bottom),
          },
        };
      });
      expect(art.square).toBe(true);
      expect(art.inside).toBe(true);
      expect(art.above).toBe(true);
      if (size.phone) {
        // As big as without a pet (85 px or more from 844 wide).
        const bare = await panel.evaluate((p) => {
          const pet = [
            ...p.querySelectorAll<HTMLElement>(".pf-card-pet, .pet-companion"),
          ];
          for (const e of pet) e.style.display = "none";
          const w = p
            .querySelector(".pf-card-avatar > *")!
            .getBoundingClientRect().width;
          for (const e of pet) e.style.display = "";
          return Math.round(w);
        });
        expect(art.size).toBe(bare);
        if (size.width >= 844) expect(art.size).toBeGreaterThanOrEqual(85);
        // The pet stands beside your portrait; its badge is for screen
        // readers only (no room for its row).
        expect(art.companion.shown).toBe(true);
        expect(art.companion.width).toBeCloseTo(52, 0);
        expect(art.companion.beside, "beside the portrait").toBe(true);
        expect(art.companion.inside, "inside the card").toBe(true);
        expect(art.companion.feet).toBeLessThanOrEqual(3);
        expect(
          (await panel.locator(".pf-card-pet").boundingBox())!.width,
        ).toBeLessThanOrEqual(1);
      } else {
        expect(art.companion.shown, "one pet on the card").toBe(false);
        const fit = (await badgeFit(page, ".pf-card"))!;
        expect(fit.text).toContain("COMET KING");
        expect(fit.text).toContain("Quillpup");
        expect(fit.height).toBeGreaterThanOrEqual(44);
        expect(fit.inside, "inside the card").toBe(true);
        expect(fit.artOff).toBeLessThanOrEqual(1);
        expect(fit.cut, "nothing cut short").toEqual([]);
      }
      expect(errors).toEqual([]);
    } finally {
      await ctx.close();
    }
  });
}

// A player's card is the tallest (title, pair emotes, friend and party,
// report and block): with their pet's row too it must still fit a phone
// held sideways, clear of Dash, as plaza-lists-poster.spec.ts asks of it.
for (const size of SIZES.filter((s) => s.phone))
  test(`a player's card with their pet fits the phone (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const ctx = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await ctx.newPage();
      const errors = await openPlaza(page);
      if (size.island) await setInsets(page, ISLAND);
      await page.evaluate(() => {
        const w = window as any,
          me = w.__plazaWorld.bodyOf("local");
        w.__plazaWorld.join("other", "acct-other", {
          name: "Rin",
          title: "Storm Chaser",
          titleColor: "#9fd0ff",
          level: 7,
          character: "tidefin",
          skin: null,
          pet: { species: "sproutling", skin: "pet-sproutling-sunflower" },
        });
        Object.assign(w.__plazaWorld.bodyOf("other"), {
          x: me.x + 90,
          y: me.y,
        });
      });
      // Rin and their pet arrive.
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              !![...(window as any).__plaza.others.values()].find(
                (b: any) => b.name === "Rin",
              )?.pet?.ready,
          ),
        )
        .toBe(true);
      const spot = await page.evaluate(() => {
        const p = (window as any).__plaza,
          rin = [...p.others.values()].find((b: any) => b.name === "Rin");
        return p.worldClient(rin.tx, rin.ty - 30);
      });
      await page.touchscreen.tap(spot.x, spot.y);
      const card = page.locator("#pz-card");
      await expect(card).toBeVisible();
      // The tap only opens the card: its click doesn't also press the
      // button that opened under the finger (it sent a hug and shut the
      // card, here a pair emote's row).
      await page.waitForTimeout(800);
      await expect(card).toBeVisible();
      await settle(page);
      await cardPet(page, true, /^Their pet: .+, a legendary Sproutling$/);
      const box = (await card.boundingBox())!;
      const dash = (await page.locator("#pz-dash").boundingBox())!;
      expect(box.y + box.height, "on the screen").toBeLessThanOrEqual(
        size.height,
      );
      expect(
        box.x + box.width <= dash.x || box.y + box.height <= dash.y,
        "the card clear of Dash",
      ).toBe(true);
      // Every button still a finger tall.
      for (const b of await card.locator("button").all())
        expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await snap(page, info, `plaza-player-card-pet-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await ctx.close();
    }
  });
