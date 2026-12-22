import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";
import { holdRequests } from "./hold-requests";
import { ISLAND, setInsets } from "./ui-measure";

/**
 * The rig's canvas: the artwork's box (its padded frame, 480 by 500 in the
 * framing's pixels) grown by the room the rig makes around the fighter
 * (--pad-x, --pad-top, --pad-bottom on its stage: lobbyPad in
 * shop-preview-layout.ts), so the fighter lies exactly on the artwork.
 */
const grownByPad = (host: HTMLElement, svg: number[]) => {
  const pad = (k: string) => Number(host.style.getPropertyValue(k) || 0);
  const kx = svg[2] / 480,
    ky = svg[3] / 500;
  return [
    svg[0] - pad("--pad-x") * kx,
    svg[1] - pad("--pad-top") * ky,
    svg[2] + 2 * pad("--pad-x") * kx,
    svg[3] + (pad("--pad-top") + pad("--pad-bottom")) * ky,
  ];
};

// The Lobby's fighter moves with the same live rig as the Fighters roster
// (shop-preview.ts, "selection" framing), laid over its still artwork.
const SIZES = [
  { name: "1440x900", width: 1440, height: 900, phone: false },
  { name: "852x393-island", width: 852, height: 393, phone: true },
];
const art = "#lobby-fighter-art";

/**
 * The still fighter has stepped aside for the live rig (no double fighter).
 *
 * A rig that is ready only after the still has shown (past ARRIVE_MS, as on
 * a slow phone or runner) first fades in over it, and the still stays drawn
 * under the canvas until that fade is over (`.is-swapping`: lobby-screen.ts
 * swapToRig, at least REVEAL_FRAMES frames; battle-cover.spec.ts checks its
 * frames). Read once, right after "is-ready", the still was "visible" in
 * the middle of that fade whenever the rig came about when the startup
 * curtain lifted (the issue #1478, 19 Dec 2026; first tries of main's full
 * runs 50418974866 and 50455906926 before it). So this waits for the fade
 * to end, then judges that same reading: ready, no fade, the still hidden.
 */
async function stillSteppedAside(page: Page) {
  const read = () =>
    page.evaluate((s) => {
      const stage = document.querySelector(s)!;
      return {
        ready: stage.classList.contains("is-ready"),
        swapping: stage.classList.contains("is-swapping"),
        still: getComputedStyle(stage.querySelector(".fighter-character")!)
          .visibility,
      };
    }, art);
  let seen = await read();
  await expect
    .poll(async () => (seen = await read()).swapping, {
      timeout: 20_000,
      message:
        "the rig's fade over the still fighter (is-swapping) never ended",
    })
    .toBe(false);
  expect(seen).toEqual({ ready: true, swapping: false, still: "hidden" });
}

for (const size of SIZES)
  test(`the Lobby fighter is the live rig, sized like its artwork, at ${size.name}`, async ({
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
      const errors = await openLobby(page);
      if (size.phone) await setInsets(page, ISLAND);
      await expect(page.locator(art)).toHaveClass(/is-ready/, {
        timeout: 30_000,
      });
      const champion = await page
        .locator(art)
        .getAttribute("data-preview-champion");

      // It moves: the rig's clock runs.
      const clock = () =>
        page.evaluate(
          (s) =>
            Number(
              document.querySelector<HTMLElement>(s)!.dataset.animationTime,
            ),
          art,
        );
      const t1 = await clock();
      await expect.poll(clock, { timeout: 10_000 }).toBeGreaterThan(t1);

      // The canvas lies on the artwork, grown by the room the rig makes
      // around the fighter, so the fighter lies exactly on the artwork.
      const boxes = await page.evaluate((s) => {
        const host = document.querySelector(s)!;
        const svg = host.querySelector(":scope > svg:not(.ta-front-layer)")!;
        const r = (e: Element) => {
          const b = e.getBoundingClientRect();
          return [b.x, b.y, b.width, b.height];
        };
        return {
          svg: r(svg),
          canvas: r(host.querySelector(":scope > canvas")!),
          pad: ["--pad-x", "--pad-top", "--pad-bottom"].map((k) =>
            Number((host as HTMLElement).style.getPropertyValue(k) || 0),
          ),
          frame: svg.getAttribute("viewBox"),
          ground: Number(
            svg.querySelector(".fighter-shadow")!.getAttribute("cy"),
          ),
        };
      }, art);
      // Room around the fighter for its moves (lobbyPad's `moves`).
      expect(Math.min(...boxes.pad)).toBeGreaterThan(0);
      const want = await page.evaluate(
        ([s, svg, fn]) =>
          new Function("host", "svg", `return (${fn})(host, svg)`)(
            document.querySelector(s as string),
            svg,
          ),
        [art, boxes.svg, grownByPad.toString()] as const,
      );
      boxes.canvas.forEach((v, i) =>
        expect(Math.abs(v - (want as number[])[i])).toBeLessThanOrEqual(1),
      );
      // The rig's frame (-20 -40 240 250), raised onto the Lobby's floor
      // line (93.07% down the 202-unit box: ground.ts LOBBY_FLOOR_Y) by how
      // far this fighter's ground lies from it (fighter-art.ts stageLift).
      const [fx, fy, fw, fh] = boxes.frame!.split(" ").map(Number);
      expect([fx, fw, fh]).toEqual([-20, 240, 250]);
      expect(fy + 40).toBeCloseTo(boxes.ground - (0.9307 * 202 - 12), 2);
      // The still fighter steps aside once the rig is drawn (no double fighter).
      await stillSteppedAside(page);
      // No empty band above the fighter: the party row takes the stage's
      // free height, and the fighter grows until the row's height, the room
      // beside a seat's width on each side (36% of the fighter: the INVITE
      // stands in the right one), or the 560 px cap.
      const fit = await page.evaluate(() => {
        const box = (s: string) => {
          const b = document.querySelector(s)!.getBoundingClientRect();
          return { l: b.left, t: b.top, r: b.right, b: b.bottom };
        };
        const row = document.querySelector(".lobby-party")!;
        const css = getComputedStyle(row);
        return {
          gap: parseFloat(css.columnGap),
          podiums: [".lobby-floor", "#lobby-invite .lobby-podium"].map((s) => {
            const b = document.querySelector(s)!.getBoundingClientRect();
            return b.top + b.height / 2;
          }),
          stage: box(".lobby-stage"),
          party: box(".lobby-party"),
          fighter: box("#lobby-fighter"),
          plate: box(".lobby-nameplate"),
          invite: box("#lobby-invite > *"),
          seats: [0, 1, 2].map(
            (i) =>
              getComputedStyle(document.getElementById(`lobby-slot-${i}`)!)
                .display,
          ),
          rail: box(".lobby-rail"),
          star: box("#lobby-journey"),
          play: box(".lobby-play"),
          toast:
            (document.getElementById("toast")!.classList.add("show"),
            box("#toast")),
        };
      });
      const { stage, party, fighter, plate } = fit;
      const side = fighter.b - fighter.t;
      const room = Math.min(
        party.b - party.t,
        (party.r - party.l - 2 * fit.gap) / 1.72,
        560,
      );
      expect(side, "the fighter fills the stage").toBeGreaterThan(room - 1);
      expect(side).toBeGreaterThan(size.phone ? 200 : 500);
      expect(fighter.t).toBeGreaterThanOrEqual(stage.t - 0.5);
      expect(fighter.b).toBeLessThanOrEqual(party.b + 0.5);
      expect(plate.t).toBeGreaterThanOrEqual(fighter.b);
      const overlaps = (a: typeof stage, b: typeof stage) =>
        a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
      // The fighter and its nameplate share one axis; alone, the one INVITE
      // stands beside it on the right, and no seat shows (owner, 4 Dec: one
      // invite button beside your fighter; see lobby.spec for a party).
      const mid = (b: typeof stage) => (b.l + b.r) / 2;
      expect(Math.abs(mid(fighter) - mid(plate))).toBeLessThanOrEqual(1);
      expect(fit.invite.l).toBeGreaterThanOrEqual(fighter.r - 0.5);
      expect(fit.seats).toEqual(["none", "none", "none"]);
      // One floor: every podium is centred on the fighter's shadow line, the
      // same for every champion (each is raised onto it: fighter-art.ts
      // stageLift; owner, 6 Dec: the INVITE's shadow is the measure).
      const floor = fighter.t + 0.9307 * side;
      for (const y of fit.podiums)
        expect(Math.abs(y - floor), "podium on the floor").toBeLessThan(1.5);
      expect(overlaps(fit.invite, fighter)).toBe(false);
      expect(overlaps(fit.invite, party)).toBe(true);
      expect(fit.invite.r).toBeLessThanOrEqual(party.r + 0.5);
      // The stage stands in the middle of the screen (owner, 9 Dec), clear
      // of the rail and the toast; the Journey's star stands above it in the
      // top-right corner and PLAY in its bottom-right one, clear of what
      // stands on it.
      expect(
        Math.abs(mid(fighter) - (await page.evaluate(() => innerWidth)) / 2),
      ).toBeLessThanOrEqual(2);
      for (const other of [fit.rail, fit.toast])
        expect(overlaps(stage, other)).toBe(false);
      for (const mine of [fighter, plate, fit.invite])
        for (const other of [fit.play, fit.star])
          expect(overlaps(mine, other)).toBe(false);
      await page.evaluate(() =>
        document.getElementById("toast")!.classList.remove("show"),
      );
      await snap(page, info, `lobby-fighter-rig-${size.name}`);

      // A screen over the Lobby puts the rig to sleep.
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await expect(page.locator(art)).toHaveAttribute(
        "data-rendering",
        "false",
      );
      await page.keyboard.press("Escape");
      await page.evaluate(() =>
        (document.getElementById("dialog") as HTMLDialogElement).close(),
      );

      // The arrows step to the next fighter, and the rig follows.
      await page.click('[data-lobby-step="1"]');
      await expect(page.locator(art)).not.toHaveAttribute(
        "data-preview-champion",
        champion!,
      );
      await expect(page.locator(art)).toHaveClass(/is-ready/, {
        timeout: 30_000,
      });
      expect(await page.locator(`${art} > canvas`).count()).toBe(1);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The rig can be ready only after the startup curtain has lifted (a slow
// phone; CI's runners now and then: the issue #1478). The still fighter
// shows meanwhile, the rig fades in over it, and only then does the still
// step aside: never a double fighter left standing, and never a still read
// as gone while the fade is still on it.
test("a rig ready only after the curtain lifted fades in over the still fighter, which then steps aside", async ({
  page,
}) => {
  test.setTimeout(120_000);
  // The live rig can't load until released.
  const release = await holdRequests(page, /\/shop-preview\.ts/);
  // Whether the Lobby faded the rig in over the still (.is-swapping).
  await page.addInitScript(() => {
    const w = window as unknown as { __swapSeen: boolean };
    w.__swapSeen = false;
    new MutationObserver(() => {
      if (document.querySelector("#lobby-fighter-art.is-swapping"))
        w.__swapSeen = true;
    }).observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
  });
  const errors = await openLobby(page);
  const stage = page.locator(art);
  // The curtain has lifted on the still artwork: past ARRIVE_MS it no
  // longer waits hidden for the rig.
  await expect(stage).not.toHaveClass(/is-arriving/, { timeout: 10_000 });
  await expect(stage).not.toHaveClass(/is-ready/);
  await expect(stage.locator(".fighter-character").first()).toBeVisible();
  release();
  await expect(stage).toHaveClass(/is-ready/, { timeout: 30_000 });
  await stillSteppedAside(page);
  expect(
    await page.evaluate(
      () => (window as unknown as { __swapSeen: boolean }).__swapSeen,
    ),
  ).toBe(true);
  expect(await stage.locator(":scope > canvas").count()).toBe(1);
  expect(errors).toEqual([]);
});

// Party members as the server sends them: the skin saved on their champion
// and their raid look, read from their own accounts.
const ME = "11111111-1111-4111-8111-111111111111";
const FRIENDS = [
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Pal",
    character: "tidefin",
    skin: { skin: "tidefin-abyss", stage: 1 },
    look: { aura: "mountain-aura" },
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    name: "Bo",
    character: "voltkit",
    skin: { skin: "voltkit-stormcrown", stage: 3 },
    look: { aura: "spark-aura" },
  },
];
const joinParty = (page: import("@playwright/test").Page) =>
  page.evaluate(
    ([me, friends]) =>
      (window as any).__sock.fire("party", {
        code: "PARTY2",
        leader: me,
        members: [{ id: me, name: "tester", character: "voltkit" }, ...friends],
      }),
    [ME, FRIENDS] as const,
  );

test("friends stand in their saved skin and look, live, on the same floor", async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  const errors = await openLobby(page);
  await joinParty(page);
  const seat = (i: number) =>
    page.locator(`#lobby-slot-${i} .lobby-member-art`);
  for (const [i, friend] of FRIENDS.entries()) {
    await expect(seat(i)).toHaveAttribute(
      "data-preview-champion",
      friend.character,
    );
    await expect(seat(i)).toHaveAttribute(
      "data-preview-item",
      friend.skin.skin,
    );
    await expect(seat(i)).toHaveAttribute(
      "data-preview-stage",
      String(friend.skin.stage),
    );
    await expect(seat(i)).toHaveAttribute(
      "data-preview-look",
      encodeURIComponent(JSON.stringify(friend.look)),
    );
    // The same live rig as yours, its fighter lying exactly on the still
    // artwork (the canvas grown by its room: grownByPad).
    await expect(seat(i)).toHaveClass(/is-ready/, { timeout: 40_000 });
    const boxes = await seat(i).evaluate((host) => {
      const r = (e: Element) => {
        const b = e.getBoundingClientRect();
        return [b.x, b.y, b.width, b.height];
      };
      return [
        r(host.querySelector(":scope > svg:not(.ta-front-layer)")!),
        r(host.querySelector(":scope > canvas")!),
      ];
    });
    const want = await seat(i).evaluate(
      (host, [svg, fn]) =>
        new Function("host", "svg", `return (${fn})(host, svg)`)(host, svg),
      [boxes[0], grownByPad.toString()] as const,
    );
    boxes[1].forEach((v, k) =>
      expect(Math.abs(v - (want as number[])[k])).toBeLessThanOrEqual(1),
    );
  }
  // One row, everyone the same size (owner, 4 Dec): Bo, you, Pal, and the
  // INVITE at the open end.
  await settle(page);
  await expect(
    page.locator("#lobby-invite [data-lobby-action=invite]"),
  ).toBeVisible();
  const row = await page.evaluate(() =>
    ["#lobby-slot-1", "#lobby-fighter", "#lobby-slot-0", "#lobby-invite"].map(
      (s) => {
        const b = document.querySelector(s)!.getBoundingClientRect();
        return { mid: b.left + b.width / 2, w: b.width };
      },
    ),
  );
  for (let i = 1; i < row.length; i++)
    expect(row[i].mid).toBeGreaterThan(row[i - 1].mid);
  const sizes = await page.evaluate(() =>
    [
      "#lobby-fighter",
      "#lobby-slot-0 .lobby-member-art",
      "#lobby-slot-1 .lobby-member-art",
    ].map((s) => document.querySelector(s)!.getBoundingClientRect().width),
  );
  for (const w of sizes) expect(Math.abs(w - sizes[0])).toBeLessThanOrEqual(1);
  // Your fighter and both friends stand on one floor line.
  const lines = await page.evaluate(() => {
    const f = document.getElementById("lobby-fighter")!.getBoundingClientRect();
    const mid = (s: string) => {
      const b = document.querySelector(s)!.getBoundingClientRect();
      return b.top + b.height / 2;
    };
    return {
      floor: f.top + 0.9307 * f.height,
      podiums: [
        ".lobby-floor",
        "#lobby-slot-0 .lobby-podium",
        "#lobby-slot-1 .lobby-podium",
      ].map(mid),
    };
  });
  for (const y of lines.podiums)
    expect(Math.abs(y - lines.floor)).toBeLessThan(1.5);
  await snap(page, info, "lobby-party-rigs-1440x900");
  // A screen over the Lobby puts every rig to sleep. (A party folds the
  // rail: the first tap opens it, the second the Shop.)
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  for (const i of [0, 1])
    await expect(seat(i)).toHaveAttribute("data-rendering", "false");
  expect(errors).toEqual([]);
});

test("your fighter wears your equipped raid look, as in the roster", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    (window as any).__raids = {
      loadout: { aura: "spark-aura" },
      clears: 0,
      highestPeril: 0,
      bestSeconds: null,
      titles: [],
      cosmetics: ["spark-aura"],
    };
  });
  const errors = await openLobby(page);
  await expect(page.locator(art)).toHaveAttribute(
    "data-preview-look",
    encodeURIComponent(JSON.stringify({ aura: "spark-aura" })),
  );
  await expect(page.locator(art)).toHaveClass(/is-ready/, { timeout: 30_000 });
  expect(errors).toEqual([]);
});

test("Low graphics keeps the Lobby fighter and friends as still artwork", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  const errors = await openLobby(page);
  await joinParty(page);
  await expect(page.locator(`${art} > svg`).first()).toBeVisible();
  await expect(
    page.locator("#lobby-slot-0 .lobby-member-art > svg").first(),
  ).toBeVisible();
  await page.waitForTimeout(2000);
  expect(await page.locator(".lobby-party canvas").count()).toBe(0);
  await expect(page.locator(art)).not.toHaveClass(/is-ready/);
  expect(errors).toEqual([]);
});

// A Lobby opened on Low stayed still artwork after Settings → High until the
// fighter changed (owner, iPad Pro 13" M4, 17 Nov 2026): the fighters now
// follow the setting at once, and the frame-rate read-out says why a
// fighter is still.
test("the Lobby fighter follows Settings → Graphics at once", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    localStorage.setItem("ea-graphics", "low");
    localStorage.setItem("ea-perf", "1");
  });
  const errors = await openLobby(page);
  const read = page.locator(".perf-hud pre");
  await expect(read).toContainText("fighter: still art (Low graphics)");
  await expect(page.locator(`${art} > canvas`)).toHaveCount(0);
  const pick = async (value: "high" | "low") => {
    await page.evaluate(() =>
      document.getElementById("home-settings")!.click(),
    );
    await page.locator(`#dialog [data-graphics="${value}"]`).click();
    await page.keyboard.press("Escape");
    await expect(page.locator("#dialog")).not.toBeVisible();
  };
  await pick("high");
  await expect(page.locator(art)).toHaveClass(/is-ready/, { timeout: 30_000 });
  await expect(read).toContainText(/fighter \d+ fps/);
  await pick("low");
  await expect(page.locator(`${art} > canvas`)).toHaveCount(0);
  await expect(page.locator(art)).not.toHaveClass(/is-ready/);
  await expect(read).toContainText("fighter: still art (Low graphics)");
  expect(errors).toEqual([]);
});
