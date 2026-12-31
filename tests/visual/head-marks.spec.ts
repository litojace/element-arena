import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
  snap,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * What a fight puts over a climber's head is whole and readable
 * (battle/head-marks/): the rune they called, the Dreamer's code, Drowsy
 * pips. Painted on the court, as they were, each was under the name plates
 * on a phone: a called rune showed a corner over the health bar.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393", width: 852, height: 393, island: true },
];
const RUNES = ["star", "moon", "circle", "wave"];
/** Climbers' names as long as they come, in two scripts. */
const NAMES = [
  "Wolfeschlege",
  "星降る夜の眠り姫と月の羊",
  "Kai",
  "Maximilianos",
];
const CROWDS: { name: string; at: [number, number][] }[] = [
  { name: "alone", at: [[700, 560]] },
  {
    name: "pair",
    at: [
      [700, 560],
      [790, 540],
    ],
  },
  {
    name: "four",
    at: [
      [700, 560],
      [790, 540],
      [740, 610],
      [840, 590],
    ],
  },
  {
    name: "top-edge",
    at: [
      [700, 110],
      [790, 90],
      [740, 150],
      [860, 130],
    ],
  },
];

/** `at` climbers with a called rune each (and `raid` on top), a beat on. */
const stage = (page: Page, at: [number, number][], extra: object = {}) =>
  page.evaluate(
    ({ at, extra, RUNES, NAMES }) => {
      const w = window as any,
        s = w.__snap;
      s.phase = "playing";
      s.time += 0.2;
      const boss = s.players.find((p: any) => p.raidBoss),
        mate = s.players.find((p: any) => p.id === "p2") ?? w.__mate;
      w.__mate = structuredClone(mate);
      const me = s.players.find((p: any) => p.id === "me");
      s.players = [boss, me];
      for (let i = 1; i < at.length; i++)
        s.players.push({ ...structuredClone(w.__mate), id: `p${i + 1}` });
      Object.assign(boss, { x: 1150, y: 480, vx: 0, vy: 0 });
      s.players.slice(1).forEach((p: any, i: number) =>
        Object.assign(p, {
          name: NAMES[i],
          x: at[i][0],
          y: at[i][1],
          vx: 0,
          vy: 0,
          hp: 100,
        }),
      );
      Object.assign(
        s.raid,
        {
          warnings: [],
          dreamRings: [],
          dreamBubbles: [],
          drowsy: {},
          pings: [],
          dream: {
            id: 77,
            dreamerId: "nobody",
            step: 0,
            length: 3,
            until: s.time + 60,
            startedAt: s.time - 1,
          },
          runeCalls: s.players.slice(1).map((p: any, i: number) => ({
            id: i + 1,
            playerId: p.id,
            rune: RUNES[i],
            step: 0,
            until: s.time + 60,
          })),
        },
        extra,
      );
      w.__push();
    },
    { at, extra, RUNES, NAMES },
  );

/** Every badge's marks, and what is wrong with them. */
const badges = (page: Page) =>
  page.evaluate(() => {
    const boxOf = (e: Element) => e.getBoundingClientRect();
    const meet = (a: DOMRect, b: DOMRect) =>
      a.left < b.right - 0.5 &&
      b.left < a.right - 0.5 &&
      a.top < b.bottom - 0.5 &&
      b.top < a.bottom - 0.5;
    const plates = [
      ...document.querySelectorAll<HTMLElement>(".battle-nameplate"),
    ].filter((e) => !e.hidden && boxOf(e).width > 0);
    const marks = [
      ...document.querySelectorAll<HTMLElement>(".head-marks > canvas"),
    ];
    // The gold arrow to the boss is drawn over everything here.
    const arrow = document.querySelector<HTMLElement>(
      ".enemy-bearing.is-orbit",
    );
    const hud = boxOf(document.getElementById("raid-hud")!),
      game = boxOf(document.getElementById("game")!);
    const shown: Record<string, string[]> = {},
      problems: string[] = [];
    for (const mark of marks) {
      const badge = mark.parentElement!,
        id = badge.dataset.raider!,
        box = boxOf(mark),
        bad = (what: string) =>
          problems.push(`${id}'s ${mark.dataset.look}: ${what}`);
      (shown[id] ??= []).push(mark.dataset.look!);
      if (getComputedStyle(mark).opacity !== "1") bad("not at full strength");
      if (badge.hidden || getComputedStyle(badge).opacity !== "1")
        bad("badge not at full strength");
      if (box.top < hud.bottom) bad("under the raid's HUD");
      if (
        box.left < game.left - 0.5 ||
        box.right > game.right + 0.5 ||
        box.bottom > game.bottom + 0.5
      )
        bad("off the screen");
      if (
        id === "me" &&
        arrow &&
        !arrow.hidden &&
        meet(box, boxOf(arrow.querySelector("span")!))
      )
        bad("under the arrow");
      for (const plate of plates) {
        if (meet(box, boxOf(plate)))
          bad(`on ${plate.dataset.fighter}'s name or health bar`);
        if (
          plate.parentElement !== badge.parentElement ||
          !(
            plate.compareDocumentPosition(badge) &
            Node.DOCUMENT_POSITION_FOLLOWING
          )
        )
          bad(`under ${plate.dataset.fighter}'s plate`);
      }
      for (const other of marks)
        if (other !== mark && meet(box, boxOf(other)))
          bad(`on ${other.parentElement!.dataset.raider}'s mark`);
    }
    return { shown, problems };
  });

for (const size of SIZES)
  test(`a mark over a climber's head is whole (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("raid", { boss: "somnara" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      // (A plate is measured once: its name never changes in a match.)
      await page.evaluate((names) => {
        const { players } = (window as any).__snap;
        players.find((p: any) => p.id === "me").name = names[0];
        players.find((p: any) => p.id === "p2").name = names[1];
      }, NAMES);
      await pushUntilBattle(page);
      if (size.island) await setInsets(page, ISLAND);
      /** Stages it until the climbers and the camera have settled. */
      const settles = async (
        name: string,
        at: [number, number][],
        shown: Record<string, string[]>,
        extra?: object,
      ) => {
        for (let i = 0; i < 6; i++) {
          await stage(page, at, extra);
          await page.waitForTimeout(100);
        }
        try {
          await expect
            .poll(
              async () => {
                await stage(page, at, extra);
                return badges(page);
              },
              { timeout: 20_000, message: `${name}: marks and faults` },
            )
            .toEqual({ shown, problems: [] });
        } finally {
          await snap(page, info, `head-marks-${size.name}-${name}`);
        }
      };
      const id = (i: number) => (i ? `p${i + 1}` : "me");
      for (const { name, at } of CROWDS)
        await settles(
          name,
          at,
          Object.fromEntries(at.map((_, i) => [id(i), [`call-${RUNES[i]}`]])),
        );
      // A climber heavy with sleep keeps their call; a signal joins them.
      await settles(
        "drowsy",
        CROWDS[1].at,
        {
          me: ["call-star", "drowsy-2/3"],
          p2: ["call-moon", "drowsy-3/3", "sleep"],
        },
        {
          drowsy: {
            me: { stacks: 2, sleepUntil: 0 },
            p2: { stacks: 3, sleepUntil: 1e9 },
          },
        },
      );
      // Over, they fade and leave nothing behind.
      await stage(page, CROWDS[1].at, { runeCalls: [], dream: undefined });
      await expect(page.locator(".head-marks")).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
