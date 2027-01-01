import { expect, test, type Page } from "@playwright/test";
import { openPlaza, settle, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * Pets beyond the match (docs/pets.md, owner 4 Dec): the pet that follows
 * you trots after you in the Plaza, and shows on the Plaza's card (tap
 * someone). At the small phones held sideways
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
      // Drawn with everyone, in depth order (the order a frame drew in: CI's
      // slow renderer can take a while to draw one).
      await page.evaluate(() => (window as any).__plaza.drawOrder());
      await expect
        .poll(() => page.evaluate(() => (window as any).__plaza.drawOrder()), {
          timeout: 15_000,
        })
        .toContain("my-pet");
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
        w.__plaza.place({ face: -1 });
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

      // Mai walks a Sakura Bud Sproutling: tap them (on the right: a
      // phone's left half is the joystick's). Townsfolk walk no pets
      // (owner, 4 Dec): the Plaza's pets are players'.
      await page.evaluate(() => {
        const w = window as any;
        w.__plazaWorld.join("other", "acct-other", {
          name: "Mai",
          title: null,
          titleColor: null,
          level: 5,
          character: "mystowl",
          skin: null,
          pet: { species: "sproutling", skin: "pet-sproutling-sakura" },
        });
        Object.assign(w.__plazaWorld.bodyOf("other"), { x: 1400, y: 1000 });
        // The townsfolk wait well away, so the tap finds Mai (on CI's slow
        // renderer the Sightseer once wandered in front of them).
        for (const o of w.__plazaWorld.copies.get(1).folk) {
          o.body.x = o.tx = 600;
          o.body.y = o.ty = 1400;
          o.wait = 600;
        }
        w.__plazaPosition(1300, 1000);
      });
      await expect
        .poll(() =>
          page.evaluate(() => {
            const b = [...(window as any).__plaza.others.values()].find(
              (o: any) => o.name === "Mai",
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
            b = [...p.others.values()].find((o: any) => o.name === "Mai");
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
      // A finger on a phone, the mouse on a desktop. (Aimed again if Mai
      // moved while CI's slow renderer drew.)
      const card = page.locator("#pz-card");
      await expect(async () => {
        s = await aim();
        if (size.phone) await page.touchscreen.tap(s.x, s.y);
        else await page.mouse.click(s.x, s.y);
        await expect(card).toBeVisible({ timeout: 2_000 });
      }).toPass({ timeout: 20_000 });
      await expect(card).toContainText("Mai");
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
        // The townsfolk wait well away, so the tap finds Rin (on CI's slow
        // renderer the Sightseer once wandered in front of them).
        for (const f of w.__plazaWorld.copies.get(1).folk) {
          f.body.x = f.tx = me.x - 700;
          f.body.y = f.ty = me.y + 300;
          f.wait = 600;
        }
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
      await expect(card).toContainText("Rin");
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

// Pets move part by part and play (owner, 4 Dec: "đầy đủ hành động sinh
// động uyển chuyển như tướng"; pets/pet-rig.ts): a tap on one makes it do a
// trick and shows its name; it joins in its person's emotes; two pets that
// meet say hello.
for (const size of SIZES.filter((s) => s.name !== "852x393-island"))
  test(`your pet plays: a tap, an emote, a friend's pet (${size.name})`, async ({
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
      await page.evaluate(() => {
        const w = window as any;
        w.__plazaPosition(1260, 1000);
        // Facing left: your pet stands on your right (a phone's left half
        // is the joystick's).
        w.__plaza.place({ face: -1 });
        w.__plazaWorld.updateProfile("local", {
          pet: { species: "sproutling", skin: "pet-sproutling-honeybee" },
        });
        for (const f of w.__plazaWorld.copies.get(1).folk) {
          f.body.x = f.tx = 500;
          f.body.y = f.ty = 1400;
          f.wait = 600;
        }
      });
      // Painted part by part, standing behind you.
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const P = (window as any).__plaza.P;
              return !!P.pet?.rigged && P.pet.x - P.x > 30;
            }),
          { timeout: 15_000 },
        )
        .toBe(true);

      // Tap it: a trick and its name, and no card opens. (The view eases
      // after a teleport, and a click that misses the pet walks you there:
      // aim once it holds still.)
      const card = page.locator("#pz-card");
      const aim = () =>
        page.evaluate(() => {
          const p = (window as any).__plaza,
            pet = p.P.pet;
          return p.worldClient(pet.x, pet.y - 18) as { x: number; y: number };
        });
      let at = await aim();
      await expect
        .poll(async () => {
          const was = at;
          at = await aim();
          return Math.hypot(at.x - was.x, at.y - was.y) < 1;
        })
        .toBe(true);
      await expect(async () => {
        at = await aim();
        if (size.phone) await page.touchscreen.tap(at.x, at.y);
        else await page.mouse.click(at.x, at.y);
        expect(
          await page.evaluate(() => (window as any).__plaza.P.pet.tagT > 0),
        ).toBe(true);
      }).toPass({ timeout: 15_000 });
      expect(
        await page.evaluate(() => (window as any).__plaza.P.pet.trick),
      ).toBeTruthy();
      await expect(card).toBeHidden();
      await snap(page, info, `plaza-pet-tapped-${size.name}`);

      // It dances when you dance, arms and all.
      await page.evaluate(() => {
        const p = (window as any).__plaza;
        p.P.pet.trickT = 0;
        p.showEmote(p.P, "💃");
      });
      await expect
        .poll(() =>
          page.evaluate(() => {
            const pet = (window as any).__plaza.P.pet;
            return (
              pet.trick === "dance" && Math.abs(pet.anim.pose.armL.r) > 0.2
            );
          }),
        )
        .toBe(true);
      await snap(page, info, `plaza-pet-dance-${size.name}`);

      // A friend's pet comes near: the two turn to each other with a heart.
      await page.evaluate(() => {
        const w = window as any,
          me = w.__plazaWorld.bodyOf("local");
        w.__plaza.P.pet.trickT = 0.01;
        // At heel: you have stood here for seconds, and a pet off on an
        // errand of its own (pet-roam.ts) says hello once it is back, up to
        // 15 s later.
        w.__plaza.P.pet.roam.reset();
        w.__plazaWorld.join("other", "acct-other", {
          name: "Rin",
          title: null,
          titleColor: null,
          level: 4,
          character: "tidefin",
          skin: null,
          pet: { species: "shellkin", skin: "pet-shellkin-captain" },
        });
        Object.assign(w.__plazaWorld.bodyOf("other"), {
          x: me.x + 130,
          y: me.y,
          face: 1,
        });
      });
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const p = (window as any).__plaza,
                rin = [...p.others.values()].find((b: any) => b.name === "Rin");
              return (
                p.P.pet.trick === "love" &&
                rin?.pet?.trick === "love" &&
                p.P.pet.flip === rin.pet.x > p.P.pet.x
              );
            }),
          { timeout: 15_000 },
        )
        .toBe(true);
      await snap(page, info, `plaza-pet-meet-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await ctx.close();
    }
  });

// Back from the Lobby, your pet is there in every frame (owner, 5 Dec: "pet
// bị chớp tắt xong hiện lại mỗi lần thoát plaza xong vô lại"). Coming
// back joins the Plaza again, and the server's new profile didn't say
// which pet you walk until it had read the database again: the client
// dropped the pet meanwhile. Here the database answers late (as on a phone
// line), once with the server remembering your pet and once without.
test("back from the Lobby, your pet never blinks out", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 844, height: 390 });
  const errors = await openPlaza(page);
  await page.evaluate(() => {
    const w = window as any,
      world = w.__plazaWorld,
      pet = { species: "quillpup", skin: "pet-quillpup-cometking" };
    w.__plazaPosition(1260, 1000);
    world.updateProfile("local", { pet });
    // The database's answer comes 0.8 s after each join (plaza-appearance.ts).
    const join = world.join.bind(world);
    world.join = (key: string, ...rest: unknown[]) => {
      const v = join(key, ...rest);
      if (key === "local")
        setTimeout(() => world.updateProfile("local", { pet }), 800);
      return v;
    };
    // Every frame drawn while the Plaza shows: you, and your pet with you?
    w.__petFrames = [];
    w.__plaza.drawOrder();
    const look = () => {
      const layer = document.querySelector(".plaza-layer") as HTMLElement;
      if (layer?.checkVisibility()) {
        const o = w.__plaza.drawOrder();
        w.__petFrames.push(o.includes("me") && !o.includes("my-pet"));
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await expect
    .poll(() => page.evaluate(() => (window as any).__plaza.P.pet?.ready), {
      timeout: 15_000,
    })
    .toBe(true);
  for (const forget of [false, true]) {
    await page.click('#hub-scenes [data-hub-scene="lobby"]');
    await expect(page.locator(".plaza-layer")).toBeHidden();
    await expect
      .poll(() => page.evaluate(() => (window as any).__plazaWorld.size))
      .toBe(0);
    // The second time the server has forgotten (restarted, or a long
    // while): only the client keeps it.
    if (forget)
      await page.evaluate(() => (window as any).__plazaWorld.lastSpot.clear());
    await page.evaluate(() => ((window as any).__petFrames = []));
    await page.click('#hub-scenes [data-hub-scene="plaza"]');
    await expect(page.locator(".plaza-layer")).toBeVisible();
    // Past the database's answer, and until enough frames were drawn to
    // judge by. How many 1.8 s holds depends on the machine, not on the
    // game: CI's CPU renderer drew 14 to 26 on one runner and 8 or 9 in two
    // shards (8 Dec, #1091: the same with a painted den, an ink den, no pet
    // or no visit to the Lobby at all), so a count taken at 1.8 s sat on
    // the old floor of 10. Wait for the frames instead.
    await page.waitForTimeout(1800);
    await expect
      .poll(() => page.evaluate(() => (window as any).__petFrames.length), {
        message: "frames drawn",
        timeout: 30_000,
      })
      .toBeGreaterThan(10);
    const frames: boolean[] = await page.evaluate(
      () => (window as any).__petFrames,
    );
    expect(
      frames.filter(Boolean).length,
      `frames without your pet (${forget ? "server forgot" : "server remembers"})`,
    ).toBe(0);
  }
  expect(errors).toEqual([]);
});

// Owner, 5 Dec: "cho sproutling với quillpup bay được lúc di chuyển, xong
// đáp xuống khi tướng ngưng đi. còn shellkin thì cho đi bộ dưới đất". A
// flier flies after you while you walk (its shadow on the ground under it)
// and lands when you stop, feet on its shadow; a Shellkin walks. Then, 6
// Dec: "thôi giờ cho nó chạy ở dưới như rùa đi, vì nhím sao mà bay đc", so
// the Quillpup walks too.
for (const size of SIZES)
  test(`a Sproutling hovers, flying higher while you walk; a Quillpup and a Shellkin walk (${size.name})`, async ({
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
      const layer = page.locator(".plaza-layer");
      const pet = () =>
        page.evaluate(() => {
          const p = (window as any).__plaza.P.pet;
          return p?.ready
            ? {
                skin: p.skin.id as string,
                air: p.gait.air as number,
                flight: p.gait.flight as number,
                lift: p.lift as number,
                // Its height with the bob held at its middle: two moments
                // of a bob of 3.4 px can't be compared as they are.
                height: p.gait.lift(0) as number,
                rigged: !!p.rigged,
                moving: !!p.moving,
                trick: (p.trick ?? null) as string | null,
              }
            : null;
        });
      for (const [species, skin, flies] of [
        ["quillpup", "pet-quillpup-cometking", false],
        ["sproutling", "pet-sproutling-sakura", true],
        ["shellkin", "pet-shellkin-captain", false],
      ] as const) {
        await page.evaluate(
          ([species, skin]) => {
            const w = window as any;
            w.__plazaPosition(1100, 1000);
            w.__plazaWorld.updateProfile("local", { pet: { species, skin } });
          },
          [species, skin],
        );
        await expect
          .poll(
            async () => (await pet())?.skin === skin && (await pet())!.rigged,
            {
              timeout: 15_000,
            },
          )
          .toBe(true);
        // Standing: a walker on the ground, feet on its shadow; a flier
        // hovering over it (owner, 6 Dec: "cho nó bay hẳn luôn").
        if (flies)
          await expect.poll(async () => (await pet())!.lift).toBeGreaterThan(3);
        else await expect.poll(async () => (await pet())!.lift).toBe(0);
        // Its height standing, taken at rest. The harness glides you back
        // from the last pet's short walk, and a flier rightly flies along
        // (up to 8.3 px here, 7.2 on CI, 23 Dec, against a hover of 6.8 at
        // most). A trick of its own lifts it too (#1050).
        let standing = NaN;
        await expect
          .poll(
            async () => {
              const now = (await pet())!;
              if (now.trick || now.flight > 0.05) return false;
              standing = now.height;
              return true;
            },
            { message: `${species} at rest`, timeout: 20_000 },
          )
          .toBe(true);
        await snap(page, info, `plaza-pet-${species}-standing-${size.name}`);
        // Walking right.
        await layer.focus();
        await page.keyboard.down("d");
        try {
          // CI's slow renderer draws a few frames a second and the Plaza
          // caps each at 0.05 s, so its clock runs behind ours: wait for
          // the flight, not for a fixed time.
          if (flies) {
            await expect
              .poll(async () => (await pet())!.flight, {
                message: `${species} flies along`,
                timeout: 10_000,
              })
              .toBeGreaterThan(0.9);
            // Hovering 5.1 px up at the bob's middle, flying 6.6 or more.
            expect((await pet())!.height).toBeGreaterThan(standing + 1);
            // Off the ground: 6.8 px up (×0.85), bobbing ±1.7 px, so at
            // least about 4.6 px at air 0.9 in the bob's trough.
            expect((await pet())!.lift).toBeGreaterThan(3.5);
          } else {
            // As long as a flier takes to get up (a dozen frames or more).
            await expect
              .poll(async () => (await pet())!.moving, { timeout: 10_000 })
              .toBe(true);
            await page.waitForTimeout(700);
            const going = (await pet())!;
            expect(going.air, `${species} walks`).toBe(0);
            expect(going.lift).toBe(0);
          }
          await snap(page, info, `plaza-pet-${species}-walking-${size.name}`);
        } finally {
          await page.keyboard.up("d");
        }
        // Stopped: a walker at heel on the ground, a flier back to its
        // hover.
        await expect
          .poll(async () => {
            const p = (await pet())!;
            return flies ? p.flight < 0.1 && p.air === 1 : p.lift === 0;
          })
          .toBe(true);
      }
      expect(errors).toEqual([]);
    } finally {
      await ctx.close();
    }
  });
