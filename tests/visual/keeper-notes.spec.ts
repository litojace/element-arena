import { expect, test, type Browser, type Page } from "@playwright/test";
import { LOCALES, MESSAGES, type Locale } from "../../apps/client/src/i18n/all";

import {
  NOTE_FOOT,
  notePlace,
  RIM,
} from "../../apps/client/src/plaza/notes/note-places";
import {
  NOTE_IDS,
  NOTE_PACE,
  type KeeperNoteId,
} from "../../packages/shared/src/keeper-notes";
import { PLAZA_FOUNTAIN } from "../../packages/shared/src/plaza";
import { openPlaza, settle, skipTour, snap } from "./helpers";
import { PARTY_OF_THREE, sayParty } from "./plaza-party-fake";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The Keepers' notes (docs/keeper-notes.md): the keys by the Plaza's
// fountain, what is heard and seen there, and the fountain's answer.
const SIZES = [
  { width: 667, height: 375, phone: true, island: false, lang: "vi" },
  { width: 667, height: 375, phone: true, island: false, lang: "es" },
  { width: 852, height: 393, phone: true, island: true, lang: "en" },
  // A fold and an iPad: a finger's controls, bigger than a phone's (#1659).
  {
    width: 841,
    height: 701,
    phone: false,
    touch: true,
    island: false,
    lang: "vi",
  },
  {
    width: 1210,
    height: 834,
    phone: false,
    touch: true,
    island: false,
    lang: "es",
  },
  { width: 1440, height: 900, phone: false, island: false, lang: "en" },
] as const;
interface Size {
  width: number;
  height: number;
  /** A short screen, held in two hands. */
  phone: boolean;
  /** Played with fingers: every phone, and a tablet. */
  touch?: boolean;
  island: boolean;
  lang: Locale;
}
const PHONE = { width: 667, height: 375, phone: true, island: false };
const touched = (s: Omit<Size, "lang">) => s.touch ?? s.phone;
const label = (s: Size) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}-${s.lang}`;
/** In front of the basin, where its Interact button is offered. */
const BY_FOUNTAIN = { x: 1350, y: 1030 };

async function opened(
  browser: Browser,
  size: Size,
  held: readonly KeeperNoteId[],
  { reduced = false, graphics = "high" } = {},
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: touched(size),
    hasTouch: touched(size),
    deviceScaleFactor: process.env.VISUAL_SHOTS ? 2 : 1,
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript(
    ({ held, lang, graphics }) => {
      (window as any).__keeperNotes = held;
      localStorage.setItem("ea-locale", lang);
      // Played for everyone near (for a party: plaza-party.spec.ts).
      localStorage.setItem("ea-note-hearers", "plaza");
      if (graphics === "low") localStorage.setItem("ea-graphics", graphics);
    },
    { held, lang: size.lang, graphics },
  );
  const errors = await openPlaza(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.evaluate((at) => {
    const w = window as any;
    // Every note played, as the page asked the game's sound for it.
    w.__heard = [];
    Object.assign(w.__plazaWorld.bodyOf("local"), at);
    w.__plaza.place(at);
  }, BY_FOUNTAIN);
  return { context, page, errors };
}
const notes = (page: Page) =>
  page.evaluate(() => (window as any).__plaza.notes());
const press = (page: Page, id: KeeperNoteId) =>
  page.locator(`[data-note="${id}"]`).dispatchEvent("pointerdown");
/** Sounds one of yours, and waits until it rings: two presses a slow page
 * takes at once are closer than the notes may be, and the second is dropped. */
const sounds = async (page: Page, id: KeeperNoteId) => {
  await page.waitForTimeout(350);
  await press(page, id);
  await expect
    .poll(async () => (await notes(page)).ringing, { message: `${id} rings` })
    .toContain(id);
};
/**
 * Sounds as many of yours as the Plaza lets through in its window, by the
 * page's own clock and in one go: the orbs rest only if all of them lie within
 * 8 s, and a press that crosses from here to the page, on CI's slow renderer,
 * took over a second. Whether the orbs then rest, as the page sees it.
 */
const soundsAllYouMay = (page: Page, id: KeeperNoteId) =>
  page.evaluate(
    async ({ id, gapMs, most, withinMs }) => {
      const orb = document.querySelector(`[data-note="${id}"]`)!;
      const began = performance.now();
      for (let i = 0; i < most; i++) {
        while (performance.now() < began + i * (gapMs + 10));
        orb.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
      }
      const resting = () => !!orb.closest(".pz-notes.is-resting");
      while (!resting() && performance.now() < began + withinMs)
        await new Promise(requestAnimationFrame);
      return resting();
    },
    { id, ...NOTE_PACE.plaza },
  );
/** Once the fountain answers, the whole scale or a part of it. Ask before the
 * note that wakes it: a short answer can end between two looks. */
const answered = (page: Page, whole: boolean) =>
  page.waitForFunction(
    (whole) => (window as any).__plaza.notes().show?.whole === whole,
    whole,
  );
/** A friend beside the fountain sounds these, one after another. */
const friendPlays = (page: Page, ids: readonly KeeperNoteId[]) =>
  page.evaluate(async (ids) => {
    const w = window as any,
      world = w.__plazaWorld;
    if (!world.bodyOf("friend")) {
      world.join("friend", "acct-friend", {
        name: "Nova",
        title: null,
        titleColor: null,
        level: 9,
        character: "voltkit",
        skin: null,
      });
      Object.assign(world.bodyOf("friend"), { x: 1500, y: 1010 });
      await new Promise((r) => setTimeout(r, 400));
    }
    for (const id of ids) {
      w.__sayNote("friend", id);
      await new Promise((r) => setTimeout(r, 320));
    }
  }, ids);

/** How light (0..255) the Plaza's canvas is over the ground by the basin. */
const groundLight = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>("#pz-cv")!,
      copy = document.createElement("canvas");
    copy.width = copy.height = 32;
    const g = copy.getContext("2d")!,
      { width: w, height: h } = canvas;
    g.drawImage(canvas, w * 0.3, h * 0.3, w * 0.4, h * 0.4, 0, 0, 32, 32);
    const px = g.getImageData(0, 0, 32, 32).data;
    let sum = 0;
    for (let i = 0; i < px.length; i += 4)
      sum += (px[i]! + px[i + 1]! + px[i + 2]!) / 3;
    return sum / (32 * 32);
  });

for (const size of SIZES)
  test(`the keys, a friend and the whole scale at ${label(size)}`, async ({
    browser,
  }, info) => {
    // DO to FA are yours; the friend holds the rest.
    const { context, page, errors } = await opened(
      browser,
      size,
      NOTE_IDS.slice(0, 4),
    );
    try {
      const play = page.locator('#pz-interact[data-id="notes"]');
      await expect(play).toBeVisible();
      await snap(page, info, `notes-button-${label(size)}`);
      await play.click();
      const bar = page.locator(".pz-notes");
      await expect(bar).toBeVisible();
      await expect(play).toBeHidden();
      await settle(page);
      await expect(bar.locator("[data-note]")).toHaveCount(8);
      await expect(bar.locator(".is-locked")).toHaveCount(4);
      expect(
        await layoutProblems(page, {
          phone: touched(size),
          inset: size.island ? ISLAND : undefined,
        }),
      ).toEqual([]);
      const row = (await bar.boundingBox())!;
      expect(row.x).toBeGreaterThanOrEqual(size.island ? ISLAND.left : 0);
      for (const id of ["pz-dash", "pz-jump", "pz-emote-btn", "pz-map-btn"]) {
        const b = await page.locator(`#${id}`).boundingBox();
        if (!b) continue;
        const clear =
          row.x + row.width <= b.x ||
          b.x + b.width <= row.x ||
          row.y + row.height <= b.y ||
          b.y + b.height <= row.y;
        expect(clear, `the keys, clear of ${id}`).toBe(true);
      }
      const dash = await page.locator("#pz-dash").boundingBox();
      if (touched(size) && dash!.y < row.y + row.height)
        expect(
          dash!.x - row.x - row.width,
          "room between the keys and Dash",
        ).toBeGreaterThanOrEqual(8);

      // One of yours, then a locked one: it says whose it is.
      await press(page, "mi");
      await expect
        .poll(async () => (await notes(page)).ringing)
        .toEqual(["mi"]);
      await page.waitForTimeout(250);
      await snap(page, info, `notes-one-${label(size)}`);
      await press(page, "la");
      await expect(page.locator("body")).toContainText("Lumiwick");
      expect((await notes(page)).ringing).toEqual(["mi"]);

      // Three: a small answer. All eight, with a friend: the show.
      const part = answered(page, false);
      for (const id of ["do", "re"] as const) await sounds(page, id);
      await part;
      const whole = answered(page, true);
      await sounds(page, "fa");
      await friendPlays(page, NOTE_IDS.slice(4));
      await whole;
      // The time to the next Orb Shower steps aside for the jets.
      const hud = page.locator(".pz-hud");
      await expect(hud).toHaveClass(/is-fountain-playing/);
      await page.waitForTimeout(1500);
      const soon = page.locator("#pz-event.soon");
      if (await soon.count()) await expect(soon).toHaveCSS("opacity", "0");
      await snap(page, info, `notes-show-${label(size)}`);
      // Once it is over, who played it, clear of the keys.
      const bravo = page.locator("#toast", { hasText: "Nova" });
      await expect(bravo).toBeVisible({ timeout: 30_000 });
      await expect(hud).not.toHaveClass(/is-fountain-playing/);
      await settle(page);
      const said = (await bravo.boundingBox())!;
      expect(
        said.y >= row.y + row.height || said.y + said.height <= row.y,
      ).toBe(true);
      if (size.phone && (await soon.count()))
        await expect(soon, "off the toast's row").toHaveCSS("opacity", "0");
      await snap(page, info, `notes-bravo-${label(size)}`);
      // Walking off puts the keys away.
      await page.evaluate(() => {
        const w = window as any,
          at = { x: 1350, y: 1400 };
        Object.assign(w.__plazaWorld.bodyOf("local"), at);
        w.__plaza.place(at);
      });
      await expect(bar).toBeHidden();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const size of SIZES.filter(touched))
  test(`the left thumb still walks beside the open keys at ${label(size)}`, async ({
    browser,
  }) => {
    const { context, page, errors } = await opened(browser, size, NOTE_IDS);
    try {
      // From the right, so a slow page's walk to the left stays in reach: the
      // keys close once you leave the fountain.
      await page.evaluate(
        (at) => {
          const w = window as any;
          Object.assign(w.__plazaWorld.bodyOf("local"), at);
          w.__plaza.place(at);
        },
        { ...BY_FOUNTAIN, x: BY_FOUNTAIN.x + 120 },
      );
      await page.locator('#pz-interact[data-id="notes"]').click();
      const bar = page.locator(".pz-notes");
      await expect(bar).toBeVisible();
      await settle(page);
      // Where a thumb rests: the bottom left corner, level with the keys.
      const first = (await bar.locator("[data-note]").first().boundingBox())!,
        left = size.island ? ISLAND.left : 0,
        thumb = { x: left + 90, y: size.height - 60 };
      expect(first.x - left, "room for a thumb and its ring").toBeGreaterThan(
        150,
      );
      // Judged by the page as you have walked 40 px: a slow runner that asked
      // for your place from here came when you had left the fountain, and the
      // keys had closed as they should (CI, 27 Dec).
      const walked = page.evaluate(
        () =>
          new Promise((done) => {
            const w = window as any,
              x = () => w.__plazaWorld.bodyOf("local").x as number,
              from = x(),
              until = performance.now() + 20_000;
            const look = () => {
              const far = x() < from - 40;
              if (!far && performance.now() < until)
                return requestAnimationFrame(look);
              done({
                walked: far,
                open: !document.querySelector<HTMLElement>(".pz-notes")!.hidden,
                ringing: w.__plaza.notes().ringing,
              });
            };
            look();
          }),
      );
      const touch = await context.newCDPSession(page),
        finger = (type: string, points: { x: number; y: number }[]) =>
          touch.send("Input.dispatchTouchEvent", {
            type: type as "touchStart",
            touchPoints: points,
          });
      await finger("touchStart", [thumb]);
      await finger("touchMove", [{ x: thumb.x - 50, y: thumb.y }]);
      expect(await walked).toEqual({ walked: true, open: true, ringing: [] });
      await finger("touchEnd", []);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("a name on the rim fades out beside a player's name, and its note stays", async ({
  browser,
}, info) => {
  const size: Size = { ...PHONE, lang: "en" };
  const { context, page, errors } = await opened(browser, size, ["do"]);
  try {
    await page.locator('#pz-interact[data-id="notes"]').click();
    // The friend sounds the high DO, first away from its mark on the rim.
    await friendPlays(page, ["high-do"]);
    const named = async () => (await notes(page)).named as string[],
      nova = (x: number, y: number) =>
        page.evaluate(
          (at) =>
            Object.assign((window as any).__plazaWorld.bodyOf("friend"), at),
          { x, y },
        );
    await nova(PLAZA_FOUNTAIN.x + 330, PLAZA_FOUNTAIN.y + 260);
    await expect.poll(named).toContain("high-do");
    // Their plate right beside its name: "DoNova".
    const mark = notePlace(PLAZA_FOUNTAIN, "high-do", RIM);
    await nova(mark.x + 28, mark.y + 107);
    await expect.poll(named).not.toContain("high-do");
    expect((await notes(page)).ringing).toContain("high-do");
    await snap(page, info, "notes-beside-a-name-667x375-en");
    await nova(PLAZA_FOUNTAIN.x + 330, PLAZA_FOUNTAIN.y + 260);
    await expect.poll(named).toContain("high-do");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

/** The HUD's controls and counters under the toast, by id or class. */
const underToast = (page: Page) =>
  page.evaluate(() => {
    const toast = document.getElementById("toast")!,
      t = toast.getBoundingClientRect();
    return {
      box: { left: t.left, top: t.top, right: t.right, bottom: t.bottom },
      clipped: toast.scrollWidth > toast.clientWidth + 1,
      under: [
        ...document.querySelectorAll<HTMLElement>(
          "button, .pz-clock, .pz-notes",
        ),
      ]
        .filter((el) => {
          const b = el.getBoundingClientRect();
          return (
            el.checkVisibility({ visibilityProperty: true }) &&
            b.width > 0 &&
            b.left < t.right &&
            b.right > t.left &&
            b.top < t.bottom &&
            b.bottom > t.top
          );
        })
        .map((el) => el.id || el.className),
    };
  });

for (const size of [
  ...LOCALES.map(({ id }) => ({ ...PHONE, lang: id })),
  { ...PHONE, width: 852, height: 393, island: true, lang: "es" as const },
])
  test(`what is said while the notes are played covers no control at ${size.width}x${size.height} (${size.lang})`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await opened(browser, size, ["do"]);
    try {
      await page.locator('#pz-interact[data-id="notes"]').click();
      await expect(page.locator(".pz-notes")).toBeVisible();
      // A key not won yet says whose it is.
      await press(page, "la");
      const toast = page.locator("#toast.show");
      await expect(toast).toBeVisible();
      await settle(page);
      expect(await underToast(page)).toMatchObject({
        under: [],
        clipped: false,
      });
      // The whole scale's, by three friends with the longest names.
      // In a party, whose chip stands beside Today: the words leave it room.
      await sayParty(page, PARTY_OF_THREE);
      await expect(page.locator("#plaza-party-bar")).toBeVisible();
      const names = ["W".repeat(20), "Nguyễn Hoàng Phương", "M".repeat(20)];
      await toast.evaluate(
        (el, text) => (el.textContent = text),
        MESSAGES[size.lang]["storynotes.whole"].replace(
          "{names}",
          names.join(", "),
        ),
      );
      expect(await underToast(page)).toMatchObject({
        under: [],
        clipped: false,
      });
      await snap(
        page,
        info,
        `notes-said-${size.width}x${size.height}-${size.lang}`,
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

/** The marks on the rim (head and name) and you (`me`), where a button, the
 * keys' tray or the screen's edge covers any of them. */
const covered = (page: Page) =>
  page.evaluate(
    ({ marks, foot }) => {
      const w = window as any,
        v = w.__plaza.view(),
        me = w.__plazaWorld.bodyOf("local"),
        over = [...document.querySelectorAll(".pz-hud button, .pz-notes")]
          .map((b) => b.getBoundingClientRect())
          .filter((b) => b.width > 0);
      const things = [
        ...marks.map((m) => ({ ...m, half: 17, up: 12, down: foot })),
        // From the feet to the name over the head (YOU, fountain-notes.ts).
        { id: "me", x: me.x, y: me.y, half: 24, up: 76, down: 10 },
      ];
      return things
        .filter((m) => {
          const x0 = (m.x - m.half - v.x0) * v.z,
            x1 = (m.x + m.half - v.x0) * v.z,
            y0 = (m.y - m.up - v.y0) * v.z,
            y1 = (m.y + m.down - v.y0) * v.z;
          return (
            x0 < 0 ||
            y0 < 0 ||
            over.some(
              (b) => x1 > b.left && x0 < b.right && y1 > b.top && y0 < b.bottom,
            )
          );
        })
        .map((m) => m.id);
    },
    {
      marks: NOTE_IDS.map((id) => ({
        id: id as string,
        ...notePlace(PLAZA_FOUNTAIN, id, RIM),
      })),
      foot: NOTE_FOOT,
    },
  );

const F = PLAZA_FOUNTAIN;
/** All round the basin, as near as you can stand; and as far to the left as
 * the notes still open. */
const ROUND = {
  front: { x: F.x, y: F.y + F.ry + 60 },
  left: { x: F.x - F.rx - 45, y: F.y + 20 },
  right: { x: F.x + F.rx + 45, y: F.y + 20 },
  behind: { x: F.x, y: F.y - F.ry - 60 },
  "far left": { x: 1185, y: 985 },
};
for (const size of SIZES.filter((s) => s.lang !== "es"))
  test(`you and every note on the rim stay clear of the keys at ${label(size)}`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await opened(browser, size, NOTE_IDS);
    try {
      for (const [side, at] of Object.entries(ROUND)) {
        await page.evaluate((at) => {
          const w = window as any;
          Object.assign(w.__plazaWorld.bodyOf("local"), at);
          w.__plaza.place(at);
        }, at);
        const bar = page.locator(".pz-notes");
        if (!(await bar.isVisible()))
          await page.locator('#pz-interact[data-id="notes"]').click();
        await expect(bar).toBeVisible();
        await press(page, NOTE_IDS[0]!);
        await expect
          .poll(() => covered(page), { message: `covered, from the ${side}` })
          .toEqual([]);
        await snap(page, info, `notes-${side}-${label(size)}`);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("the last answer's water falls back while the whole scale begins", async ({
  browser,
}) => {
  const { context, page, errors } = await opened(browser, SIZES[0], []);
  try {
    // Five wake a short answer; the other three come while its water is up.
    await friendPlays(page, NOTE_IDS.slice(0, 7));
    const began = page.waitForFunction(() => {
      const { show, jets } = (window as any).__plaza.notes();
      return show?.whole && { played: show.played, jets };
    });
    await friendPlays(page, NOTE_IDS.slice(7));
    const { played, jets } = (await (await began).jsonValue()) as {
      played: number;
      jets: KeeperNoteId[];
    };
    expect(played, "seen before its first note").toBe(0);
    expect(jets, "the five's water, still up").not.toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("without a note there is no button, and others' notes still ring", async ({
  browser,
}) => {
  const { context, page, errors } = await opened(browser, SIZES[0], []);
  try {
    await friendPlays(page, ["do", "mi"]);
    await expect
      .poll(async () => (await notes(page)).ringing)
      .toEqual(["do", "mi"]);
    await expect(page.locator("#pz-interact")).toBeHidden();
    await expect(page.locator(".pz-notes")).toBeHidden();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

for (const graphics of ["high", "low"])
  test(`at night the notes light the ground round the fountain (${graphics})`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await opened(browser, SIZES[2], [], {
      graphics,
    });
    try {
      await page.evaluate(() => (window as any).__plaza.setTod(0.95));
      await page.waitForTimeout(1500);
      const before = await groundLight(page);
      await friendPlays(page, ["do", "mi", "sol"]);
      await expect
        .poll(() => groundLight(page), { message: `it was ${before}` })
        .toBeGreaterThan(before * 1.15);
      await snap(page, info, `notes-night-${graphics}-852x393-island-en`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("Reduce motion: the show lights the marks, nothing leaps", async ({
  browser,
}, info) => {
  const size = SIZES[2];
  const { context, page, errors } = await opened(browser, size, [], {
    reduced: true,
  });
  try {
    await friendPlays(page, NOTE_IDS);
    await expect
      .poll(async () => (await notes(page)).show)
      .toMatchObject({ whole: true });
    await page.waitForTimeout(1200);
    await snap(page, info, `notes-show-calm-${label(size)}`);
    // Her solo is hers: an onlooker is told who, not "on your own".
    await expect(page.locator("body")).toContainText("Bravo, Nova!", {
      timeout: 30_000,
    });
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

for (const look of ["high", "low", "reduced"] as const)
  test(`a key shows who plays it, and when yours rest (${look})`, async ({
    browser,
  }, info) => {
    const size = look === "high" ? SIZES[0] : SIZES[2];
    const { context, page, errors } = await opened(
      browser,
      size,
      ["do", "re"],
      {
        reduced: look === "reduced",
        graphics: look === "low" ? "low" : "high",
      },
    );
    try {
      await page.locator('#pz-interact[data-id="notes"]').click();
      const bar = page.locator(".pz-notes");
      await expect(bar).toBeVisible();
      await settle(page);
      const part = (id: KeeperNoteId, name: string) =>
        bar.locator(`[data-note="${id}"] ${name}`).first();

      // Yours throws rays; a friend's has the ring, even on a locked orb.
      await sounds(page, "do");
      const rang = Date.now();
      await expect(part("do", ".or-rays")).toHaveCSS("opacity", "1");
      await expect(part("do", ".or-orbit")).toHaveCSS("opacity", "0");
      await friendPlays(page, ["re", "sol"]);
      for (const id of ["re", "sol"] as const)
        await expect(part(id, ".or-orbit")).toHaveCSS("opacity", "1");
      await expect(part("re", ".or-rays")).toHaveCSS("opacity", "0");
      await snap(page, info, `notes-keys-${look}-${label(size)}`);
      // The sky is there at every level; its stars stand still on two.
      const stars = bar.locator(".sk-twinkle");
      await expect(stars).toHaveCount(3);
      const moves = await stars.evaluateAll((all) =>
        all.map((e) => getComputedStyle(e).animationName),
      );
      expect(new Set(moves)).toEqual(
        new Set([look === "high" ? "sky-twinkle" : "none"]),
      );

      // As many as the Plaza lets through, once the first no longer counts:
      // the orbs rest, then wake.
      await page.waitForTimeout(
        Math.max(0, rang + NOTE_PACE.plaza.withinMs - Date.now()),
      );
      await expect(bar).not.toHaveClass(/is-resting/);
      expect(await soundsAllYouMay(page, "do"), "the orbs rest").toBe(true);
      await settle(page);
      await snap(page, info, `notes-keys-rest-${look}-${label(size)}`);
      await expect(bar).not.toHaveClass(/is-resting/, { timeout: 12_000 });
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
