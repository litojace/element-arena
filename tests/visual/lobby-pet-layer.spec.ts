import { expect, test, type Page } from "@playwright/test";
import { holdClock, shownAsDrawn } from "./canvas-on-top";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";
import { GOLDMEND_LOOK } from "../../apps/client/src/skins/goldmend-look";

// A pet is never covered by its fighter's halo (owner, 15 Dec: "nhớ là vòng
// nằm sau pet nha"). In the Lobby the pet stands level with its fighter
// (owner, 15 Dec: "Pet ngang hàng") and its canvas is drawn in front of the
// fighter's (themes/poster/lobby-pet.css), so whatever the fighter's canvas
// draws (a halo, a ring on the ground, a glow, a move's effects) lies behind
// the pet. Checked on the page as the player sees it: with the page's clock
// held, every solid pixel of the pet shows as the pet drew it
// (canvas-on-top.ts), at rest and through the moves the Lobby plays, for
// your pet and for a friend's by their seat.
const CHAMPS = Object.keys(GOLDMEND_LOOK);
const PET = { species: "sproutling", skin: "pet-sproutling-classic" };
/** Some of the Lobby's tap moves (lobby-quips.ts QUIP_MOVE_MS). */
const MOVES: [string, number][] = [
  ["idle", 900],
  ["wave", 900],
  ["victory", 900],
  ["jump", 500],
  ["skill3", 700],
];
/** How many times each move is looked at, spread over its length. */
const LOOKS = 3;
/**
 * At most this share of a pet's solid pixels may read as covered: the
 * browser's own resampling at the pet's outlines (0 seen; a pet under a
 * halo reads a third).
 */
const STRAY = 0.02;
const YOURS = "#lobby-fighter > .lobby-pet";

/** The account wears `champ`'s Goldmend at Stage III, the pet taken along. */
const wearing = (champ: string) => ({
  looks: { [champ]: { skin: `${champ}-goldmend`, stage: 3 } },
  owned: [`${champ}-goldmend`],
  pets: {
    pets: {
      [PET.species]: { adopted: true, trialUsed: true, powerUntil: null },
    },
    skins: [],
    active: PET.species,
    wearing: {},
  },
});

/** The pet's canvas sorts over its fighter's canvas, its shadow under it. */
const stacking = (page: Page, pet: string) =>
  page.evaluate((pet) => {
    const canvas = document.querySelector<HTMLElement>(pet)!;
    // Yours: beside the art's box. A seat's: inside it, in a host that
    // makes no layer of its own.
    const host = canvas.parentElement!;
    const seat = host.classList.contains("lobby-seat-pet");
    const art = seat
      ? host.parentElement!
      : host.querySelector<HTMLElement>(".lobby-fighter-art")!;
    const z = (e: Element | null) => (e ? getComputedStyle(e).zIndex : "none");
    return {
      pet: Number(z(canvas)),
      shadow: Number(z(host.querySelector(".lobby-pet-shadow"))),
      fighter: Number(z(seat ? art.querySelector(":scope > canvas") : art)),
      host: seat ? z(host) : "auto",
    };
  }, pet);

async function expectOnTop(page: Page, pet: string, when: string) {
  const r = await shownAsDrawn(page, pet);
  // DIAGNOSTIC (#1370): what CI's renderer shows when this fails.
  console.log(`[pet-layer] ${pet} ${when}: ${r.covered}/${r.solid}`);
  if (r.covered > r.solid * STRAY) {
    console.log(`[pet-layer] FAIL ${when} box=${r.box} ${r.state}`);
    console.log(`[pet-layer] DREW ${r.drew.toString("base64")}`);
    console.log(`[pet-layer] SHOWN ${r.shown.toString("base64")}`);
    const again = await shownAsDrawn(page, pet);
    console.log(
      `[pet-layer] AGAIN at once: ${again.covered}/${again.solid} box=${again.box} ${again.state}`,
    );
    console.log(`[pet-layer] SHOWN2 ${again.shown.toString("base64")}`);
    await new Promise((done) => setTimeout(done, 700));
    const later = await shownAsDrawn(page, pet);
    console.log(
      `[pet-layer] LATER 0.7 s: ${later.covered}/${later.solid} box=${later.box} ${later.state}`,
    );
    console.log(`[pet-layer] DREW3 ${later.drew.toString("base64")}`);
    console.log(`[pet-layer] SHOWN3 ${later.shown.toString("base64")}`);
  }
  expect(r.solid, `${pet} is drawn (${when})`).toBeGreaterThan(100);
  expect(
    r.covered,
    `something covers ${pet} (${when}): ${r.covered} of its ${r.solid} solid pixels`,
  ).toBeLessThanOrEqual(r.solid * STRAY);
}

test.use({
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
});

for (const champ of CHAMPS)
  test(`nothing covers the pet beside ${champ}'s Goldmend`, async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.addInitScript(
      (champ) => ((window as any).__savedFighter = champ),
      champ,
    );
    await shopServer(page, wearing(champ));
    await openLobby(page);
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
      timeout: 30_000,
    });
    await expect(page.locator(YOURS)).toHaveClass(/is-rigged/, {
      timeout: 20_000,
    });
    await page.waitForTimeout(800);

    const z = await stacking(page, YOURS);
    expect(z.pet, "the pet over its fighter's canvas").toBeGreaterThan(
      z.fighter,
    );
    expect(z.shadow, "its shadow under the fighter").toBeLessThan(z.fighter);

    await holdClock(page);
    for (const [move, ms] of MOVES) {
      if (move !== "idle")
        expect(
          await page.evaluate(
            ([move, ms]) => (window as any).__lobbyPreview.play(move, ms),
            [move, ms] as const,
          ),
          `${move} plays`,
        ).toBe(true);
      for (let look = 0; look < LOOKS; look++) {
        await page.clock.runFor(ms / LOOKS);
        await expectOnTop(page, YOURS, `${move}, look ${look + 1}`);
      }
    }
  });

test("nothing covers a friend's pet by their seat, on either side of you", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => ((window as any).__savedFighter = "voltkit"));
  await shopServer(page, wearing("voltkit"));
  await openLobby(page);
  await expect(page.locator(YOURS)).toHaveClass(/is-rigged/, {
    timeout: 20_000,
  });
  const me = "11111111-1111-4111-8111-111111111111";
  // Both friends in Goldmend at Stage III with a pet: one sits on your
  // right, the next on your left.
  const friends = [
    ["33333333-3333-4333-8333-333333333333", "Pal", "terradon", "shellkin"],
    ["66666666-6666-4666-8666-666666666666", "Bo", "halcyra", "quillpup"],
  ].map(([id, name, character, species]) => ({
    id,
    name,
    character,
    skin: { skin: `${character}-goldmend`, stage: 3 },
    pet: { species, skin: `pet-${species}-classic` },
  }));
  await page.evaluate(
    ([me, friends]) =>
      (window as any).__sock.fire("party", {
        code: "PARTY2",
        leader: me,
        members: [
          {
            id: me,
            name: "tester",
            character: "voltkit",
            skin: { skin: "voltkit-goldmend", stage: 3 },
          },
          ...friends,
        ],
      }),
    [me, friends] as const,
  );
  await expect(page.locator("#lobby-party-bar")).toContainText("Party · 3/4");
  await expect(page.locator(".lobby-member-art.is-ready")).toHaveCount(2, {
    timeout: 60_000,
  });
  await expect(page.locator(".lobby-pet.is-rigged")).toHaveCount(3, {
    timeout: 30_000,
  });
  await page.waitForTimeout(800);

  // A friend sits on each side of you.
  const seats = await page.evaluate(() => {
    const mid = (e: Element) => {
      const r = e.getBoundingClientRect();
      return (r.left + r.right) / 2;
    };
    const you = mid(document.querySelector("#lobby-fighter")!);
    return [...document.querySelectorAll(".lobby-member-art")].map(
      (e, i) => (e.setAttribute("data-seat-n", String(i)), mid(e) < you),
    );
  });
  expect(seats.filter(Boolean), "a friend on your left").toHaveLength(1);
  expect(
    seats.filter((left) => !left),
    "a friend on your right",
  ).toHaveLength(1);

  const pets = [
    YOURS,
    ...seats.map((_, i) => `[data-seat-n="${i}"] .lobby-pet`),
  ];
  for (const pet of pets) {
    const z = await stacking(page, pet);
    expect(z.pet, `${pet} over its fighter's canvas`).toBeGreaterThan(
      z.fighter,
    );
    expect(z.shadow, `${pet}'s shadow under the fighter`).toBeLessThan(
      z.fighter,
    );
    expect(z.host, `${pet}'s host makes no layer of its own`).toBe("auto");
  }
  await holdClock(page);
  for (let look = 0; look < LOOKS; look++) {
    await page.clock.runFor(300);
    for (const pet of pets) await expectOnTop(page, pet, `look ${look + 1}`);
  }
});
