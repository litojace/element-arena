import { expect, test, type Page, type TestInfo } from "@playwright/test";
import {
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
  createRoom,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import { decodePng } from "./png";

// PvP's score badge (owner, 7 Nov 2026): one pill at the top middle with
// names, rounds and the clock; health over each fighter; no opponent's
// ultimate; on phones the arena takes the height. An off-screen opponent is
// an arrow circling your fighter. Text sits on one line ("thẳng hàng").
const SIZES = [
  { name: "phone", width: 844, height: 390, phone: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];

async function match(
  page: Page,
  mode: string,
  remaining = 95,
  myName?: string,
  names?: string[],
) {
  const errors = await openHub(page);
  await page.evaluate(
    ([mode, myName, names]) => {
      const w = window as any;
      w.__room("pvp", { mode, phase: "playing" });
      // Before the match starts: the HUD is built once, with the names.
      if (myName) w.__snap.players[0].name = myName;
      names?.forEach((n, i) => {
        if (w.__snap.players[i]) w.__snap.players[i].name = n;
      });
    },
    [mode, myName, names] as const,
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate((remaining) => {
    const w = window as any;
    w.__snap.remaining = remaining;
    // Real health (the harness leaves it empty), so the camera follows you
    // as in a real match.
    w.__snap.players.forEach((p: any, i: number) => {
      p.hp = [110, 75, 40, 95][i % 4];
    });
    w.__push();
  }, remaining);
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => (window as any).__push());
    await page.waitForTimeout(300);
  }
  return errors;
}

type Pixels = ReturnType<typeof decodePng>;

/** Where two photos differ (photo px), or null where they don't. Read in
 * Node: in the page this waited seconds on a main thread drawing the game. */
function inkSpan(on: Pixels, off: Pixels) {
  let x0 = Infinity,
    x1 = -1,
    y0 = Infinity,
    y1 = -1;
  for (let y = 0; y < on.height; y++)
    for (let x = 0; x < on.width; x++) {
      const k = (y * on.width + x) * 4;
      const d =
        Math.abs(on.data[k] - off.data[k]) +
        Math.abs(on.data[k + 1] - off.data[k + 1]) +
        Math.abs(on.data[k + 2] - off.data[k + 2]);
      if (d > 60) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
    }
  return y1 < 0 ? null : { x0, x1, y0, y1 };
}

/**
 * The battle canvas hidden while a measurement takes its photos. The badge
 * is see-through, so the arena shows behind it, and the arena keeps
 * drawing (idle rigs, effects) between two photos: whatever changed there
 * read as ink, and on CI's slow renderer moved the clock's middle by
 * 6–8 px (match-badge:620, #1217). Hidden, the backdrop is the same in
 * both photos; the badge's own layout doesn't change. Returns the tag to
 * remove when the photos are taken.
 */
const holdArenaStill = (page: Page) =>
  page.addStyleTag({
    content: "#game canvas { visibility: hidden !important; }",
  });

/** A photo of the whole badge: its CSS box, the clip, the pixels and the
 * PNG itself (attached to the report when a check on it fails). */
async function badgeShot(page: Page) {
  const box = (await page.locator("#hud").boundingBox())!;
  const clip = {
    x: box.x - 2,
    y: box.y - 2,
    width: box.width + 4,
    height: box.height + 4,
  };
  const png = await page.screenshot({ clip, animations: "disabled" });
  return { box, clip, pixels: decodePng(png), png };
}

/** The badge photographed again with `hide` hidden, and where that differs
 * from `shown` (photo px). */
async function without(
  page: Page,
  hide: string,
  shown: Awaited<ReturnType<typeof badgeShot>>,
) {
  const tag = await page.addStyleTag({
    content: `${hide} { visibility: hidden !important; }`,
  });
  const off = decodePng(
    await page.screenshot({ clip: shown.clip, animations: "disabled" }),
  );
  await tag.evaluate((e) => e.remove());
  return inkSpan(shown.pixels, off);
}

/** Where the ink is (CSS px) in each range of columns (CSS px across), from
 * two photos: the whole badge, and the badge with every fighter's text and
 * the clock hidden (the badge is see-through, so the arena behind it can't
 * be told from text any other way). A fighter's name and score sit side
 * by side, so each is told apart by its own columns: two photos in all,
 * where a pair per item (each costing seconds at 2x on a software
 * renderer) ran out of time on a slow CI machine. */
async function inkByColumns(
  page: Page,
  ranges: Record<string, readonly [number, number]>,
) {
  const still = await holdArenaStill(page);
  const shown = await badgeShot(page);
  const tag = await page.addStyleTag({
    content:
      "#hud .hud-fighter, #hud .timer-wrap { visibility: hidden !important; }",
  });
  const barePng = await page.screenshot({
    clip: shown.clip,
    animations: "disabled",
  });
  const bare = decodePng(barePng);
  await tag.evaluate((e) => e.remove());
  await still.evaluate((e) => e.remove());
  const { box, pixels: on } = shown;
  const scale = on.height / (box.height + 4);
  const out: Record<string, { mid: number; bottom: number } | null> = {};
  // Where each range's ink was found (photo px), for the report.
  const spans: Record<
    string,
    { x0: number; x1: number; y0: number; y1: number }
  > = {};
  for (const [key, [left, right]] of Object.entries(ranges)) {
    const x0 = Math.max(0, Math.round((left - (box.x - 2)) * scale));
    const x1 = Math.min(on.width, Math.round((right - (box.x - 2)) * scale));
    let y0 = Infinity,
      y1 = -1;
    for (let y = 0; y < on.height; y++)
      for (let x = x0; x < x1; x++) {
        const k = (y * on.width + x) * 4;
        const d =
          Math.abs(on.data[k] - bare.data[k]) +
          Math.abs(on.data[k + 1] - bare.data[k + 1]) +
          Math.abs(on.data[k + 2] - bare.data[k + 2]);
        if (d > 60) {
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
      }
    spans[key] = { x0, x1, y0, y1 };
    out[key] =
      y1 < 0
        ? null
        : {
            mid: box.y - 2 + (y0 + y1 + 1) / 2 / scale,
            bottom: box.y - 2 + (y1 + 1) / scale,
          };
  }
  return {
    ink: out,
    // What the measurement saw: the badge's box at the photos, both photos
    // and each range's ink. A test attaches it when a check fails (#1420:
    // a name read 17.5 px off its middle once on CI, never locally).
    evidence: { box, on: shown.png, bare: barePng, ranges, spans },
  };
}

/**
 * Runs `checks` on a badge measurement; if one fails, attaches what the
 * measurement saw to the report (both photos, the badge's box when first
 * measured and at the photos, each range and the ink found in it), then
 * fails as before. CI keeps no screenshot of a failed try otherwise.
 */
async function withEvidence(
  info: TestInfo,
  evidence: {
    early: { x: number; y: number; width: number; height: number };
    box: { x: number; y: number; width: number; height: number };
    on: Buffer;
    bare: Buffer;
    ranges: Record<string, readonly [number, number]>;
    spans: Record<string, { x0: number; x1: number; y0: number; y1: number }>;
  },
  checks: () => void,
) {
  try {
    checks();
  } catch (error) {
    const { on, bare, ...numbers } = evidence;
    await info.attach("badge-photo.png", {
      body: on,
      contentType: "image/png",
    });
    await info.attach("badge-photo-bare.png", {
      body: bare,
      contentType: "image/png",
    });
    await info.attach("badge-measures.json", {
      body: JSON.stringify(numbers, null, 1),
      contentType: "application/json",
    });
    throw error;
  }
}

// The free-for-all's round line ("R7 · FIRST TO 3") in the longest
// languages, at the small phones and desktop: whole, on the badge, clear of
// the clock.
const ROUND_SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true, island: false },
  { name: "844x390", width: 844, height: 390, phone: true, island: false },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "desktop", width: 1440, height: 900, phone: false, island: false },
];
const ROUND_WORDS: Record<string, string> = {
  en: "R7 · FIRST TO 3",
  es: "R7 · PRIMERO A 3",
  vi: "R7 · CHẠM 3",
};
for (const size of ROUND_SIZES)
  for (const [lang, words] of Object.entries(ROUND_WORDS))
    test(`the free-for-all round line in ${lang} at ${size.name}`, async ({
      browser,
    }, info) => {
      test.setTimeout(120_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
        reducedMotion: "reduce",
      });
      try {
        const page = await context.newPage();
        await page.addInitScript((id) => {
          localStorage.setItem("ea-locale", id);
        }, lang);
        const errors = await match(page, "ffa");
        if (size.island) await setInsets(page, ISLAND);
        await page.evaluate(() => {
          const w = window as any;
          w.__snap.round = 7;
          w.__push();
        });
        const label = page.locator("#round-label");
        await expect(label).toHaveText(words);
        await page.waitForTimeout(300);
        const fit = await page.evaluate(() => {
          const box = (s: string) =>
            document.querySelector(s)!.getBoundingClientRect();
          const l = document.querySelector<HTMLElement>("#round-label")!;
          const r = box("#round-label"),
            clock = box("#timer"),
            hud = box("#hud");
          return {
            cut: l.scrollWidth - l.clientWidth,
            inHud:
              r.left >= hud.left - 0.5 &&
              r.right <= hud.right + 0.5 &&
              r.top >= hud.top - 0.5 &&
              r.bottom <= hud.bottom + 0.5,
            onClock:
              r.left < clock.right &&
              clock.left < r.right &&
              r.top < clock.bottom &&
              clock.top < r.bottom,
            onScreen: r.left >= 0 && r.right <= innerWidth && r.top >= 0,
          };
        });
        expect(fit.cut, "cut off").toBeLessThanOrEqual(1);
        expect(fit.inHud, "on the badge").toBe(true);
        expect(fit.onClock, "covers the clock").toBe(false);
        expect(fit.onScreen, "on screen").toBe(true);
        await snap(page, info, `round-label-ffa-${lang}-${size.name}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

for (const size of SIZES)
  for (const mode of ["duel", "ffa", "teams"])
    test(`the score badge at ${size.name}, ${mode}`, async ({
      browser,
    }, info) => {
      // Many pixel measurements (four cards in a free-for-all) at 2x.
      test.setTimeout(240_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
        reducedMotion: "reduce",
        // Half-pixel precision for the alignment checks.
        deviceScaleFactor: 2,
      });
      try {
        const page = await context.newPage();
        const errors = await match(page, mode);
        const hud = page.locator("#hud");
        await expect(hud).toHaveClass(/hud-badge/);
        // Names, rounds and the clock; no health numbers or ultimates.
        // Two sides play a best-of; a free-for-all is first to 3, which
        // with four fighters can run to nine rounds (round-label.ts).
        await expect(page.locator("#round-label")).toHaveText(
          mode === "ffa" ? "R1 · FIRST TO 3" : "R1 · BO5",
        );
        await expect(page.locator("#timer")).toHaveText("01:35");
        await expect(hud.locator("[id^=health-], [id^=ult-]")).toHaveCount(0);
        await expect(page.locator("#phase-label")).toBeHidden();
        // Centred at the top, inside the screen.
        const box = (await hud.boundingBox())!;
        expect(Math.abs(box.x + box.width / 2 - size.width / 2)).toBeLessThan(
          1.5,
        );
        expect(box.height).toBeLessThanOrEqual(44);
        if (size.phone) {
          // The arena starts right under the top edge.
          const frame = (await page.locator(".arena-frame").boundingBox())!;
          expect(frame.y).toBeLessThanOrEqual(6);
          expect(frame.height).toBeGreaterThanOrEqual(size.height - 10);
        }
        // One line: every name and score on one baseline, everything on the
        // badge's middle line.
        const middle = box.y + box.height / 2;
        // Number the cards (the clock sits between them among the divs).
        const cards = await hud
          .locator(".hud-fighter")
          .evaluateAll(
            (all) =>
              all.map(
                (c, i) => ((c as HTMLElement).dataset.testCard = String(i)),
              ).length,
          );
        const baselines: number[] = [];
        // Each item's columns: the name and the score (side by side, 5 px
        // apart), and the clock. The arena is hidden for the photos, so the background
        // behind the see-through badge is the same in both.
        const ranges = await page.evaluate(() => {
          const out: Record<string, [number, number]> = {};
          const across = (e: Element) => {
            const r = e.getBoundingClientRect();
            return [r.left, r.right] as [number, number];
          };
          document.querySelectorAll("#hud .hud-fighter").forEach((c, i) => {
            out[`name${i}`] = across(c.querySelector("b")!);
            out[`score${i}`] = across(c.querySelector("strong[id^=score-]")!);
          });
          out.clock = across(document.querySelector("#hud .timer-wrap")!);
          return out;
        });
        const calm = await page.addStyleTag({
          content: "#game, #arena-overlay { visibility: hidden !important; }",
        });
        const { ink: inks, evidence } = await inkByColumns(page, ranges);
        await calm.evaluate((e) => e.remove());
        // A failed check below attaches the photos it was read from (#1420).
        await withEvidence(info, { early: box, ...evidence }, () => {
          // The photos are of the badge measured above: same place, same
          // height. A badge that moves between the two would put every part
          // off the middle measured first.
          expect(
            Math.abs(evidence.box.y - box.y),
            "the badge moved between its first measurement and the photos",
          ).toBeLessThan(0.5);
          expect(
            Math.abs(evidence.box.height - box.height),
            "the badge changed height between its first measurement and the photos",
          ).toBeLessThan(0.5);
          for (let i = 0; i < cards; i++) {
            const name = inks[`name${i}`];
            expect(
              name,
              `card ${i} name: no ink in its columns`,
            ).not.toBeNull();
            if (!name) return;
            const score = inks[`score${i}`];
            baselines.push(name.bottom);
            if (score) baselines.push(score.bottom);
            for (const [label, part] of [
              ["name", name],
              ["score", score],
            ] as const)
              if (part)
                expect(
                  Math.abs(part.mid - middle),
                  `card ${i} ${label}`,
                ).toBeLessThanOrEqual(1.5);
          }
          expect(Math.max(...baselines) - Math.min(...baselines)).toBeLessThan(
            0.6,
          );
          const clock = inks.clock;
          expect(clock, "the clock: no ink in its columns").not.toBeNull();
          expect(Math.abs(clock!.mid - middle)).toBeLessThanOrEqual(1);
        });
        // No coloured dots (owner, 10 Nov), and the right half mirrors the
        // left: name then score on the left, score then name on the right,
        // so the scores sit on either side of the clock, as far from it.
        const layout = await page.evaluate(() => {
          const box = (e: Element) => e.getBoundingClientRect();
          const shown = (e: Element) =>
            getComputedStyle(e).visibility !== "hidden";
          const cards = Array.from(
            document.querySelectorAll("#hud .hud-fighter"),
          );
          const clock = box(document.querySelector("#hud .timer-wrap")!);
          const items = cards.map((c) => {
            const name = box(c.querySelector("b")!),
              score = c.querySelector("strong[id^=score-]")!;
            return {
              right: c.classList.contains("right"),
              dot: getComputedStyle(c, "::before").content,
              name: [name.left, name.right],
              score: shown(score) ? [box(score).left, box(score).right] : null,
            };
          });
          // What sits next to the clock on each side.
          const visible = items.flatMap((it) => [
            { kind: "name", l: it.name[0], r: it.name[1] },
            ...(it.score
              ? [{ kind: "score", l: it.score[0], r: it.score[1] }]
              : []),
          ]);
          const left = visible
            .filter((v) => v.r <= clock.left)
            .sort((a, b) => b.r - a.r)[0];
          const right = visible
            .filter((v) => v.l >= clock.right)
            .sort((a, b) => a.l - b.l)[0];
          return {
            items,
            left: { kind: left.kind, gap: clock.left - left.r },
            right: { kind: right.kind, gap: right.l - clock.right },
          };
        });
        for (const [i, it] of layout.items.entries()) {
          expect(it.dot, `card ${i} has no dot`).toMatch(/^(none|normal)$/);
          if (it.score)
            if (it.right)
              expect(
                it.score[1],
                `card ${i}: score before name`,
              ).toBeLessThanOrEqual(it.name[0]);
            else
              expect(
                it.score[0],
                `card ${i}: name before score`,
              ).toBeGreaterThanOrEqual(it.name[1]);
        }
        expect([layout.left.kind, layout.right.kind]).toEqual([
          "score",
          "score",
        ]);
        expect(
          Math.abs(layout.left.gap - layout.right.gap),
        ).toBeLessThanOrEqual(1);
        await snap(page, info, `match-badge-${size.name}-${mode}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

// On a computer the court fills the window once its ground shows (the scene
// sets court-fill), and the badge and the gear are placed from where the
// frame was measured. That measure used to come a layout frame later: until
// then the badge sat 20.5 px low and the gear inside the old frame's width,
// for a frame on a fast machine and for seconds on CI's slow renderer, where
// the score-badge test above measured the badge there and photographed it
// after it moved (a name 17.5 px off its middle, #1420). Now they are set in
// the same step (hud-layout.ts, setCourtLayout).
test("on a computer the badge and the gear are in place the moment the court fills the window", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    // Where they sit in the step that set court-fill: read by an observer
    // of <body>'s class, which runs as that step ends, before any frame.
    await page.addInitScript(() => {
      const w = window as any;
      const box = (selector: string) => {
        const r = document.querySelector(selector)!.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      };
      document.addEventListener("DOMContentLoaded", () =>
        new MutationObserver(() => {
          if (w.__atFill || !document.body.classList.contains("court-fill"))
            return;
          w.__atFill = {
            badge: box("#hud"),
            gear: box("#battle-menu"),
            frame: box(".arena-frame"),
          };
        }).observe(document.body, {
          attributes: true,
          attributeFilter: ["class"],
        }),
      );
    });
    const errors = await match(page, "ffa");
    await expect(page.locator("body")).toHaveClass(/court-fill/);
    // Two frames on: the layout frame that used to move them has run.
    await page.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        ),
    );
    const atFill = await page.evaluate(() => (window as any).__atFill);
    const settled = {
      badge: (await page.locator("#hud").boundingBox())!,
      gear: (await page.locator("#battle-menu").boundingBox())!,
      frame: (await page.locator(".arena-frame").boundingBox())!,
    };
    for (const part of ["frame", "badge", "gear"] as const)
      for (const side of ["x", "y", "width", "height"] as const)
        expect(
          Math.abs(atFill[part][side] - settled[part][side]),
          `the ${part}'s ${side} as the court filled the window (${atFill[part][side]}) and settled (${settled[part][side]})`,
        ).toBeLessThan(0.5);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// Long names (owner, 10 Dec): the badge was placed at left 50% and pulled
// back, so it was never wider than half the screen and a free-for-all's
// 17-letter name read "MaximilianoGa…" at 667x375 with room to spare. Now
// it grows to the screen less the corner buttons: the names whole, the
// clock in the middle, clear of the chat and the gear.
const LONG_SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true, island: false },
  { name: "844x390", width: 844, height: 390, phone: true, island: false },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "desktop", width: 1440, height: 900, phone: false, island: false },
];
// One long name a side: a 2v2's teams are seats 0 and 2, 1 and 3; a
// free-for-all's sides seats 0 and 1, 2 and 3. (Two long names on one side
// are wider than a 667 px phone has room for on one line: they still give
// way, as a 20-letter name does.)
const LONG_NAMES: Record<string, string[]> = {
  duel: ["MaximilianoGarcía", "Nguyễn Ánh Ngọc"],
  teams: ["MaximilianoGarcía", "Nguyễn Ánh Ngọc", "Kairo", "Nova"],
  ffa: ["MaximilianoGarcía", "Kairo", "Nguyễn Ánh Ngọc", "Nova"],
};
for (const size of LONG_SIZES)
  for (const mode of ["duel", "teams", "ffa"])
    test(`long names on the badge at ${size.name}, ${mode}`, async ({
      browser,
    }, info) => {
      test.setTimeout(120_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
        reducedMotion: "reduce",
      });
      try {
        const page = await context.newPage();
        const errors = await match(page, mode, 95, undefined, LONG_NAMES[mode]);
        if (size.island) await setInsets(page, ISLAND);
        await page.waitForTimeout(300);
        const read = await page.evaluate(() => {
          const r = (s: string) =>
            document.querySelector(s)?.getBoundingClientRect();
          const hud = r("#hud")!,
            clock = r("#timer")!;
          const overlaps = (o?: DOMRect) =>
            !!o &&
            o.width > 0 &&
            o.left < hud.right &&
            hud.left < o.right &&
            o.top < hud.bottom &&
            hud.top < o.bottom;
          return {
            clock: clock.left + clock.width / 2 - innerWidth / 2,
            cut: Array.from(document.querySelectorAll("#hud .hud-fighter b"))
              .filter((b) => b.scrollWidth > b.clientWidth + 1)
              .map((b) => b.textContent),
            onChat: overlaps(r("#battle-chat")),
            onGear: overlaps(r("#battle-menu")),
            onScreen: hud.left >= 0 && hud.right <= innerWidth,
          };
        });
        expect(Math.abs(read.clock), "clock in the middle").toBeLessThan(1.5);
        expect(read.cut, "names cut").toEqual([]);
        expect(read.onChat, "over the chat").toBe(false);
        expect(read.onGear, "over the gear").toBe(false);
        expect(read.onScreen).toBe(true);
        await snap(page, info, `match-badge-long-${size.name}-${mode}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

test("the badge says when the ring closes, and the arrow points at an opponent off screen", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await match(page, "duel", 25);
    const note = page.locator("#phase-label");
    await expect(note).toBeVisible();
    await expect(note).toHaveText("RING CLOSING · STAY INSIDE");
    // Under the badge, on one line.
    const badge = (await page.locator("#hud").boundingBox())!;
    const b = (await note.boundingBox())!;
    expect(b.y).toBeGreaterThanOrEqual(badge.y + badge.height);
    expect(b.height).toBeLessThan(20);
    // Kai is off screen to the right: a red-orange arrow beside you, not a
    // chip at the top.
    const bearing = page.locator(".enemy-bearing");
    await expect(bearing).toHaveClass(/is-orbit/);
    // The holder is a point (the arrow is placed by its middle).
    await expect(bearing.locator("span")).toBeVisible();
    const arrow = (await bearing.locator("span").boundingBox())!;
    const me = (await page
      .locator(".player-nameplate", { hasText: "YOU" })
      .boundingBox())!;
    const dx = arrow.x + arrow.width / 2 - (me.x + me.width / 2);
    expect(dx).toBeGreaterThan(20);
    expect(dx).toBeLessThan(90);
    expect(arrow.y).toBeGreaterThan(badge.y + badge.height);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// Practice (Solo test mode) shows the same badge (owner, 20 Nov 2026):
// the names and the clock, no round score; health is over each fighter.
for (const size of [
  { name: "844x390", width: 844, height: 390, phone: true, island: true },
  { name: "667x375", width: 667, height: 375, phone: true, island: false },
  { name: "1440x900", width: 1440, height: 900, phone: false, island: false },
])
  test(`Practice shows the score badge (${size.name})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
      reducedMotion: "reduce",
    });
    try {
      const page = await context.newPage();
      const errors = await openHub(page);
      await page.evaluate(() => (window as any).__room("practice", {}));
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      if (size.island) await setInsets(page, ISLAND);
      const hud = page.locator("#hud");
      await expect(hud).toHaveClass(/hud-badge/);
      await expect(page.locator("body")).toHaveClass(/pvp-badge/);
      await expect(hud.locator(".hud-fighter b")).toHaveText([
        "tester",
        "Training target",
      ]);
      // No round score, no health numbers or ultimates.
      for (const score of await hud.locator("strong[id^=score-]").all())
        await expect(score).toBeHidden();
      await expect(hud.locator("[id^=health-], [id^=ult-]")).toHaveCount(0);
      await expect(page.locator("#round-label")).toHaveText("FREE PRACTICE");
      await expect(page.locator("#timer")).toHaveText("∞");
      await expect(page.locator("#phase-label")).toBeHidden();
      // Centred at the top, inside the safe area, one line.
      const box = (await hud.boundingBox())!;
      expect(Math.abs(box.x + box.width / 2 - size.width / 2)).toBeLessThan(
        1.5,
      );
      expect(box.height).toBeLessThanOrEqual(44);
      const inset = size.island
        ? ISLAND
        : { left: 0, right: 0, top: 0, bottom: 0 };
      expect(box.x).toBeGreaterThanOrEqual(inset.left);
      expect(box.x + box.width).toBeLessThanOrEqual(size.width - inset.right);
      expect(box.y).toBeGreaterThanOrEqual(inset.top);
      // The gear (and on desktop the Practice panel's button) stay clear of
      // the badge.
      const overlaps = (a: typeof box, b: typeof box) =>
        a.x < b.x + b.width &&
        b.x < a.x + a.width &&
        a.y < b.y + b.height &&
        b.y < a.y + a.height;
      const gear = page.locator("#battle-menu");
      expect(overlaps(box, (await gear.boundingBox())!)).toBe(false);
      await snap(page, info, `practice-badge-${size.name}`);
      // The panel still opens, with its options: phones reach it from the
      // gear's settings, desktops from its own button.
      if (size.phone) {
        await gear.click();
        await page.locator("#settings-practice").click();
      } else {
        const summary = page.locator("#practice-settings > summary");
        expect(overlaps(box, (await summary.boundingBox())!)).toBe(false);
        await summary.click();
      }
      await expect(page.locator("#practice-unlimited")).toBeVisible();
      await expect(page.locator("#practice-reset")).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

/** Where an element's ink is across (CSS px), like ink() for height. */
async function inkAcross(page: Page, hide: string) {
  const still = await holdArenaStill(page);
  const shown = await badgeShot(page);
  const span = (await without(page, hide, shown))!;
  await still.evaluate((e) => e.remove());
  const { box } = shown;
  const scale = shown.pixels.width / (box.width + 4);
  return box.x - 2 + (span.x0 + span.x1 + 1) / 2 / scale;
}

for (const size of [
  { name: "844x390", width: 844, height: 390, island: false },
  { name: "852x393-island", width: 852, height: 393, island: true },
])
  test(`the clock is in the middle whatever the names, inside the safe area (${size.name})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
      deviceScaleFactor: 2,
    });
    try {
      const page = await context.newPage();
      // A long name against a short one.
      const errors = await match(page, "duel", 95, "Bartholomew");
      if (size.island) await setInsets(page, ISLAND);
      await expect(page.locator("#hud .hud-fighter b").first()).toHaveText(
        "Bartholomew",
      );
      const box = (await page.locator("#hud").boundingBox())!;
      const middle = box.x + box.width / 2;
      const clock = await inkAcross(page, "#hud .timer-wrap");
      expect(Math.abs(clock - middle), "clock in the pill").toBeLessThanOrEqual(
        1,
      );
      expect(
        Math.abs(middle - size.width / 2),
        "pill on the screen",
      ).toBeLessThanOrEqual(1);
      // Inside the safe area and clear of the gear.
      const inset = size.island
        ? ISLAND
        : { left: 0, right: 0, top: 0, bottom: 0 };
      expect(box.x).toBeGreaterThanOrEqual(inset.left);
      expect(box.x + box.width).toBeLessThanOrEqual(size.width - inset.right);
      expect(box.y).toBeGreaterThanOrEqual(inset.top);
      const gear = (await page.locator("#battle-menu").boundingBox())!;
      expect(
        box.x + box.width <= gear.x ||
          gear.x + gear.width <= box.x ||
          box.y + box.height <= gear.y,
      ).toBe(true);
      // The court itself fills the whole screen, under the island too, as
      // in raids (style.css); only the HUD keeps to the safe area.
      const frame = (await page.locator(".arena-frame").boundingBox())!;
      expect(frame.x).toBeCloseTo(0, 0);
      expect(frame.y).toBeCloseTo(0, 0);
      expect(frame.width).toBeCloseTo(size.width, 0);
      expect(frame.height).toBeCloseTo(size.height, 0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("a fighter's name never slides under the badge or its note", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    // The ring closing: the note under the badge shows too.
    const errors = await match(page, "duel", 25);
    // Kai stands straight above you near the top of the view.
    await page.evaluate(() => {
      const w = window as any,
        [me, kai] = w.__snap.players;
      me.x = 800;
      me.y = 470;
      kai.x = 800;
      kai.y = me.y - 200;
      w.__push();
    });
    await expect(page.locator("#phase-label")).toBeVisible();
    const read = () =>
      page.locator(".battle-nameplate:not([hidden])").evaluateAll((all) =>
        all.map((e) => {
          const r = e.getBoundingClientRect();
          return {
            name: e.textContent,
            x: r.x,
            y: r.y,
            width: r.width,
            height: r.height,
          };
        }),
      );
    // Until a frame has drawn Kai where he now stands and nothing moves any
    // more (the camera settling on you, the plates with it). A fixed second
    // and a half was not that: on a slow renderer no frame had come in it,
    // and the plates read were the ones drawn before Kai moved, yours alone,
    // his still hidden off screen (#1421's run on CI, both tries; #1420).
    let plates: Awaited<ReturnType<typeof read>> = [],
      last = "";
    await expect
      .poll(
        async () => {
          await page.evaluate(() => (window as any).__push());
          plates = await read();
          const now = JSON.stringify(plates);
          const still =
            now === last &&
            ["tester · YOU", "Kai"].every((name) =>
              plates.some((p) => p.name === name),
            );
          last = now;
          return still;
        },
        {
          timeout: 40_000,
          intervals: [500],
          message: "your plate and Kai's on screen, and still",
        },
      )
      .toBe(true);
    const covered = [
      (await page.locator("#hud").boundingBox())!,
      (await page.locator("#phase-label").boundingBox())!,
    ];
    // Both on screen, Kai's plate at the very top (where the old 54 px
    // limit let it slide under the badge).
    expect(plates.map((p) => p.name)).toEqual(
      expect.arrayContaining(["tester · YOU", "Kai"]),
    );
    for (const plate of plates)
      for (const c of covered)
        expect(
          plate.x + plate.width <= c.x ||
            c.x + c.width <= plate.x ||
            plate.y + plate.height <= c.y ||
            c.y + c.height <= plate.y,
          `${plate.name} under the badge`,
        ).toBe(true);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

for (const [label, me, kai] of [
  // You at the top middle (the camera stops there), Kai off to the right:
  // the arrow beside you is at the badge's height.
  ["to the right, at the top", [800, 110], [1560, 110]],
  // Kai off screen straight above you: the arrow points up, where your
  // own name is.
  ["straight above", [800, 640], [800, 40]],
] as const)
  test(`the arrow to an opponent off screen (${label}) covers neither the badge nor your name`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    try {
      const page = await context.newPage();
      const errors = await match(page, "duel");
      await page.evaluate(
        ([me, kai]) => {
          const w = window as any,
            [a, b] = w.__snap.players;
          [a.x, a.y] = me;
          [b.x, b.y] = kai;
          w.__push();
        },
        [me, kai] as const,
      );
      const arrow = page.locator(".enemy-bearing.is-orbit span");
      // Until your fighter (predicted) has arrived, so the camera centres
      // you (x 800 in both cases), and nothing moves any more.
      const yours = page.locator(".battle-nameplate", { hasText: "YOU" });
      let last = "";
      await expect
        .poll(
          async () => {
            await page.evaluate(() => (window as any).__push());
            const plate = await yours.boundingBox();
            const box = JSON.stringify([await arrow.boundingBox(), plate]);
            const centred =
              !!plate && Math.abs(plate.x + plate.width / 2 - 844 / 2) < 60;
            const still = centred && box === last;
            last = box;
            return still;
          },
          { timeout: 40_000, intervals: [500] },
        )
        .toBe(true);
      const a = (await arrow.boundingBox())!;
      const badge = (await page.locator("#hud").boundingBox())!;
      const mine = (await page
        .locator(".battle-nameplate", { hasText: "YOU" })
        .boundingBox())!;
      const apart = (p: typeof a, q: typeof a) =>
        p.x + p.width <= q.x ||
        q.x + q.width <= p.x ||
        p.y + p.height <= q.y ||
        q.y + q.height <= p.y;
      expect(apart(a, badge), "arrow under the badge").toBe(true);
      expect(
        apart(a, mine),
        `arrow over your name: arrow ${JSON.stringify(a)} name ${JSON.stringify(mine)}`,
      ).toBe(true);
      expect(apart(mine, badge), "your name under the badge").toBe(true);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("an opponent off screen shows no name or health, only the arrow", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    const errors = await match(page, "duel");
    const place = (kai: readonly [number, number]) =>
      page.evaluate((kai) => {
        const w = window as any,
          [me, k] = w.__snap.players;
        [me.x, me.y] = [800, 640];
        [k.x, k.y] = kai;
        w.__push();
      }, kai);
    const kai = page.locator(".battle-nameplate", { hasText: "Kai" });
    const arrow = page.locator(".enemy-bearing.is-orbit span");
    const settle = (want: boolean) =>
      expect
        .poll(
          async () => {
            await page.evaluate(() => (window as any).__push());
            return (await kai.isVisible()) === want;
          },
          { timeout: 40_000, intervals: [500] },
        )
        .toBe(true);
    // Above the screen: no name hanging under the badge, the arrow instead.
    await place([800, 40]);
    await settle(false);
    await expect(arrow).toBeVisible();
    // Back in view: the name and health again, and no arrow.
    await place([800, 520]);
    await settle(true);
    await expect(arrow).toBeHidden();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
