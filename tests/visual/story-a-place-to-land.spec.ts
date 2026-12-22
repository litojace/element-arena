import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { A_PLACE_TO_LAND as P } from "../../packages/shared/src/story/a-place-to-land";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { expectNoFontFallback } from "./font-fallback";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * Chapter 6's Keeper phase, "A Place to Land" (story/keepers/lumiwick*.ts),
 * in the real raid scene on the real story room (harness/
 * story-keeper-demo.ts): the bar reads FLICKERING and counts to twelve, the
 * green arrow points at a ring until you hold one, the columns grow while
 * the embers and the gale push back, and Lumiwick comes down lit.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "ipad", width: 1180, height: 820, phone: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
const READS: Record<string, { bar: string; opens: string; lands: string }> = {
  es: {
    bar: "PARPADEA",
    opens: "No aterriza si no hay dónde aterrizar.",
    lands: "Lumiwick aterriza.",
  },
  vi: {
    bar: "CHẬP CHỜN",
    opens: "Nó không đáp nếu chẳng có chỗ đáp.",
    lands: "Lumiwick đáp xuống.",
  },
};
/** Yours: the left ring, and a spot outside every ring. */
const MINE = P.rings[1];
const AWAY = { x: 760, y: 700 };

async function openPhase(
  page: Page,
  size: (typeof SIZES)[number],
  lang: Locale,
  reduced = false,
) {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  await exposeBattleGame(page, "__keeperGame");
  const errors = await openHub(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__room("raid", { boss: "emberwing" });
    // The harness starts the raid already in play (story-keeper-phase.spec.ts).
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "browse" ? { ok: true } : reply(ev, data);
  });
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.evaluate(async () => {
    const w = window as any;
    const { createStoryKeeperDemo } = await import("/story-keeper-demo.ts");
    w.__keeper = createStoryKeeperDemo(
      (w.__raidArena?.serial ?? 0) + 1000,
      "c6-t8",
    );
    w.__keeper.hold();
  });
  return errors;
}

type Stop = "never" | "embers" | "gale" | "tall" | "calm" | "won" | "over";
/**
 * Play on until `stop` says so (at most `most` s), you at `at`: in your
 * ring, clear of its embers and leaning into each gust.
 */
async function play(
  page: Page,
  stop: Stop,
  most: number,
  at: { x: number; y: number } = MINE,
) {
  const reached = await page.evaluate(
    ([stop, most, at, mine, hover]) => {
      const { arena, me, step } = (window as any).__keeper;
      const kind = (k: string) =>
        arena.raid.warnings.filter((w: any) => w.kind === k);
      const late = (w: any) =>
        w && arena.time > w.startedAt + (w.at - w.startedAt) * 0.7;
      // The page plays the still snapshot on: a gust about to land would
      // blow you with no key held, so its picture is of its wind-up.
      const done = () =>
        stop === "embers"
          ? late(kind("ember-rain")[0])
          : stop === "gale"
            ? kind("wing-gust").length > 0
            : stop === "tall"
              ? arena.raid.story?.done > 10 && !kind("wing-gust").length
              : stop === "won"
                ? arena.raid.story?.landing?.wonAt !== undefined
                : stop === "over"
                  ? arena.phase === "finished"
                  : false;
      const clear = (p: { x: number; y: number }) =>
        kind("ember-rain").every(
          (w: any) => Math.hypot(w.x - p.x, w.y - p.y) > w.radius + 28,
        );
      for (let t = 0; t < most; t += 1 / 30) {
        if (done()) return true;
        let spot = at;
        for (let r = 0; at.x === mine.x && !clear(spot) && r <= 60; r += 4)
          for (let i = 0; i < 24 && !clear(spot); i++)
            spot = {
              x: mine.x + Math.cos((i / 12) * Math.PI) * r,
              y: mine.y + Math.sin((i / 12) * Math.PI) * r,
            };
        const lean = kind("wing-gust")[0];
        const d = Math.hypot(hover.x - spot.x, hover.y - spot.y);
        me.lastInput = {
          ...me.lastInput,
          dx: lean ? (hover.x - spot.x) / d : 0,
          dy: lean ? (hover.y - spot.y) / d : 0,
          aimX: hover.x,
          aimY: hover.y,
        };
        step(1 / 30, spot);
      }
      return stop === "never";
    },
    [stop, most, at, MINE, P.hover] as const,
  );
  expect(reached, `${stop} within ${most} s`).toBe(true);
  // Let the page catch up; for a gust's picture, not until it lands.
  await page.waitForTimeout(stop === "gale" ? 500 : 1100);
}

/** The HUD's words, the arrow, and where Lumiwick and your ring show. */
const reads = (page: Page) =>
  page.evaluate(
    ([ring, radius]) => {
      const w = window as any;
      const text = (q: string) => document.querySelector(q)?.textContent ?? "";
      const cue = document.querySelector<HTMLElement>('[data-hud="cue"]')!;
      const mark = document.querySelector<HTMLElement>(".answer-bearing");
      const v = w.__keeperGame.scene.getScene("arena").cameras.main.worldView,
        game = document.getElementById("game")!.getBoundingClientRect();
      const y = (at: number) =>
        game.top + ((at - v.y) / v.height) * game.height;
      return {
        title: text('[data-hud="title"]'),
        count: text(".raid-boss-pct"),
        cue: cue.textContent,
        cueCut: cue.scrollWidth > cue.clientWidth + 1,
        arrow: !!mark && !mark.hidden,
        ringBelow: y(ring.y + radius) < game.bottom,
      };
    },
    [MINE, P.radius] as const,
  );

/** Stand still in your ring for a moment, with nothing thrown at you. */
async function stand(page: Page) {
  for (let i = 0; i < 4; i++) {
    await page.evaluate((mine) => {
      const { arena, step } = (window as any).__keeper;
      arena.raid.warnings = [];
      step(0.1, mine);
    }, MINE);
    await page.waitForTimeout(300);
  }
}

/** Your brazier drawn over you: its bowl, flames, glow and column. */
const brazierOverYou = (page: Page) =>
  page.evaluate((ring) => {
    const w = window as any;
    const scene = w.__keeperGame.scene.getScene("arena");
    const { me } = w.__keeper;
    const list = scene.children.list.filter((o: any) => o.visible);
    const near = list.filter(
      (o: any) =>
        o.type === "Image" &&
        Math.abs(o.x - ring.x) < 12 &&
        o.y <= ring.y &&
        o.y > ring.y - 220 &&
        (/^terrace-(body|coals|rimfront|flame|glow|brazier-lick|spark)/.test(
          o.name,
        ) ||
          (o.texture.key === "fx-glow" && o.scaleY > o.scaleX)),
    );
    // A fighter is sorted by its feet (fighterDepth).
    const body = near.length ? 2 + me.y / 10_000 : 0;
    return {
      drawn: near.length,
      over: near
        .filter((o: any) => o.depth >= body && o.alpha > 0.01)
        .map((o: any) => `${o.name || "column"} at ${o.depth.toFixed(5)}`),
    };
  }, MINE);

async function expectBrazierBehindYou(page: Page, where: string) {
  const brazier = await brazierOverYou(page);
  expect(brazier.drawn, `your brazier burns, you ${where}`).toBeGreaterThan(5);
  expect(brazier.over, `over you ${where}`).toEqual([]);
}

/**
 * What hides what the phase asks for: a name tag over the callout's words,
 * a ring off the screen, under the HUD's words or under a touch control.
 */
const hidden = (page: Page) =>
  page.evaluate(
    ([rings, radius]) => {
      const w = window as any;
      type Box = { left: number; right: number; top: number; bottom: number };
      const shown = (n: Element) => {
        const b = n.getBoundingClientRect();
        return b.width > 0 && getComputedStyle(n).visibility !== "hidden";
      };
      const meet = (a: Box, b: Box) =>
        a.left < b.right &&
        b.left < a.right &&
        a.top < b.bottom &&
        b.top < a.bottom;
      const words = document.createRange();
      words.selectNodeContents(document.querySelector('[data-hud="cue"]')!);
      const callout = words.getBoundingClientRect();
      const v = w.__keeperGame.scene.getScene("arena").cameras.main.worldView,
        game = document.getElementById("game")!.getBoundingClientRect(),
        scale = game.width / v.width;
      const found: string[] = [];
      for (const tag of document.querySelectorAll(".battle-nameplate"))
        if (shown(tag) && meet(tag.getBoundingClientRect(), callout))
          found.push(`${tag.textContent} over the callout`);
      const controls = [
        ...document.querySelectorAll(
          ".touch-pad .joystick, .touch-buttons > button, .touch-buttons > .touch-context",
        ),
      ].filter(shown);
      rings.forEach((ring, i) => {
        const x = game.left + (ring.x - v.x) * scale,
          y = game.top + (ring.y - v.y) * scale,
          r = radius * scale;
        const box = { left: x - r, right: x + r, top: y - r, bottom: y + r };
        if (box.left < 0 || box.right > innerWidth || box.bottom > innerHeight)
          found.push(`ring ${i} off the screen`);
        if (box.top < callout.bottom) found.push(`ring ${i} under the HUD`);
        for (const c of controls)
          if (meet(box, c.getBoundingClientRect()))
            found.push(
              `ring ${i} (to ${Math.round(box.right)} px) under "${c.textContent}" (from ${Math.round(c.getBoundingClientRect().left)} px)`,
            );
      });
      return found;
    },
    [P.rings, P.radius] as const,
  );

for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`A Place to Land: the rings, the columns and the descent (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      test.setTimeout(240_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      const shot = (what: string) => `story-land-${what}-${lang}-${size.name}`;
      try {
        const page = await context.newPage();
        const errors = await openPhase(page, size, lang);
        // It waits for you, and the arrow says where.
        await play(page, "never", 4, AWAY);
        let r = await reads(page);
        expect(r.title).toContain(READS[lang]!.bar);
        expect(r).toMatchObject({
          cue: READS[lang]!.opens,
          cueCut: false,
          count: "0/12",
          arrow: true,
        });
        await expectMarksWhole(page, shot("waits"));
        await expectNoFontFallback(page, shot("waits"), { root: "#raid-hud" });
        await snap(page, info, shot("waits"));
        // One ring is yours, and the others are held.
        await play(page, "never", 1);
        await play(page, "embers", 6);
        r = await reads(page);
        expect(r).toMatchObject({ arrow: false, ringBelow: true });
        await snap(page, info, shot("embers"));
        expect(await hidden(page), "embers").toEqual([]);
        await play(page, "gale", 8);
        await snap(page, info, shot("gale"));
        expect(await hidden(page), "gale").toEqual([]);
        await play(page, "tall", 20);
        await snap(page, info, shot("tall"));
        // Your brazier is behind you: in front of your brazier, clear of an
        // ember, and standing in the middle of your ring.
        await expectBrazierBehindYou(page, "in front");
        await stand(page);
        await expectBrazierBehindYou(page, "in the ring");
        await snap(page, info, shot("behind"));
        expect(await hidden(page), "tall").toEqual([]);
        await play(page, "won", 30);
        await play(page, "never", 2);
        expect(await reads(page)).toMatchObject({ count: "12/12" });
        await snap(page, info, shot("descends"));
        await play(page, "never", 2.5);
        await snap(page, info, shot("tail"));
        await play(page, "over", 6);
        expect((await reads(page)).cue).toBe(READS[lang]!.lands);
        await snap(page, info, shot("lands"));
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

test("Reduce motion: three still columns, and a descent that fades instead of sliding", async ({
  browser,
}, info) => {
  test.setTimeout(240_000);
  const { width, height } = SIZES[1]!;
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openPhase(page, SIZES[1]!, "es", true);
    await play(page, "tall", 30);
    await snap(page, info, "story-land-still-tall");
    await play(page, "won", 10);
    await play(page, "never", 1);
    await snap(page, info, "story-land-still-fading");
    await play(page, "never", 3.4);
    await snap(page, info, "story-land-still-tail");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
