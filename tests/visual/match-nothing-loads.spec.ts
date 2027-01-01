import { isModeledZone } from "./spire-pieces";
import { expect, test, type Page } from "@playwright/test";
import {
  CHARACTERS,
  FIGHTER_IDS,
  RULES,
} from "../../packages/shared/src/index";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import {
  openHub,
  openPlayPanel,
  pushUntilBattle,
  createRoom,
  startPractice,
} from "./helpers";
import { hearSheets, sheetsAwaited, sheetsHeard } from "./sheets-heard";
import {
  expectStickersReady,
  ownStickers,
  stickerSentIn,
} from "./sticker-in-fight";
import {
  BETWEEN,
  type Made,
  cacheAsPlayersHave,
  countTextures,
  instrument,
  label,
  ownFile,
} from "./made-in-fight";

/**
 * Nothing a match needs is made or fetched once its fight has started
 * (owner, 8 Dec: "preload everything a match needs, in every mode, so
 * nothing loads mid-match and stutters"). A match in its real order: the
 * room's first snapshot in its briefing, the loading screen (arenaLoading),
 * then a fight in which everyone runs in circles (every facing), casts every
 * skill and their ultimate, with what the loading screen used to leave for
 * the fight: pets, whose pictures and parts are painted and added off the
 * frame loop. Every fighter also has a saved Colors (OLD_COLORS): removed,
 * so nothing is made for it. (Colors were restyled ahead here until then.)
 *
 * Counted while the fight runs, and all must be none: textures added to the
 * game (but a floating label's own canvas), canvas read-backs
 * (getImageData, but the one pixel Phaser reads from each new canvas
 * texture), sheets to draw on, files fetched, and audio decoded.
 *
 * In the teams fight everyone slips in and out of stealth all the time: a
 * fading figure is drawn whole on a sheet first (animation/fade-sheet.ts),
 * the one sheet made behind the loading screen.
 *
 * The Spire is a climb: its first floor is fought, cleared, and the second
 * fought. The next floor's sky and court are painted once a floor is
 * cleared, while its stairs are open and no fight is on (main.ts,
 * updateBlocks: every floor of a climb at once would be a hundred MB of
 * textures). Those two are the only things made, and only then.
 */
const FIGHT_MS = 12_000;
/**
 * The teams fight: everyone is in stealth, then out of it, for this many steps
 * and drawn frames at least. In steps alone, a slow runner's frames fell in
 * time with the change and always saw the same half of it: no figure ever
 * began to fade (CI, 27 Dec: 8, then none). A ghost starts to ease on the
 * first frame that shows the stealth, so it is half gone on the next.
 */
const VEIL_STEPS = 12;
const VEIL_FRAMES = 3;
/**
 * How many figures have to begin to fade in it. Where few frames are drawn in
 * FIGHT_MS, the fight goes on until they have, for FADES_MS at most.
 */
const FADES = 9;
const FADES_MS = 60_000;
/**
 * Colors were removed (owner, 16 Dec 2026), but saved loadouts and older
 * apps still carry their ids until the reward change sets them to none.
 * Every fighter here wears one: drawn as its own look, with nothing made,
 * fetched or logged for it.
 */
const OLD_COLORS = [
  "candy-colours",
  "cragbound",
  "season-tide-colors",
  "aurora-colors",
];
/** The Spire: a floor, the stairs, the cards and some of the next floor. */
const CLIMB_MS = 24_000;
/** …and until its second floor has been fought for this long, for
 * UP_THERE_MS at most: a boss's has its own page to read first. */
const LAST_FLOOR_S = 8;
const UP_THERE_MS = 60_000;
/**
 * MNL_LEGEND=<collection> (e.g. hon-viet): every fighter also wears its
 * Legendary of that collection, so a Legendary's own effects in a fight are
 * held to the same rule (docs/fashion-collections.md, "Legendary signature
 * effects"). None by default.
 */
const LEGEND = process.env.MNL_LEGEND ?? null;
/**
 * MNL_BOSS=<boss id> (e.g. tidewyrm): the raid is on that boss, held to the
 * same rule. Cragmuff by default.
 */
const RAID_BOSS = process.env.MNL_BOSS ?? "grumblecrag";
/** Whose recordings a match also plays; the climb's floor is Cragmuff's. */
const BOSS_HEARD: Partial<Record<string, string[]>> = {
  raid: [RAID_BOSS],
  spire: ["grumblecrag"],
  summit: ["grumblecrag"],
};
/** The floor a climb begins on here; it ends on the next. "summit": up to the
 * zone's boss floor, whose ground is a raid's. */
const CLIMBS: Partial<Record<string, number>> = { spire: 1, summit: 9 };
// Two everyday pets and two Mythicals, whose aura and head sprites draw
// every frame (pets/mythic-fx.ts): nothing of theirs may load mid-fight.
const PETS = [
  "pet-sproutling-mint",
  "pet-quillpup-cometking",
  "pet-quillpup-pilot",
  "pet-shellkin-leviathan",
].map((id) => ({
  species: PET_SKIN_BY_ID[id]!.species,
  skin: id,
  power: false,
}));

type Mode =
  | "ffa"
  | "duel"
  | "teams"
  | "bot"
  | "roulette"
  | "raid"
  | "spire"
  | "summit"
  | "practice";
/** The room each PvP mode is (a bot match: a duel; Roulette: rules on). */
const ROOM: Partial<Record<Mode, string>> = { bot: "duel", roulette: "ffa" };
/** The court with ponds that move (docs/water.md, "On a court"). */
const POND_COURT = "tide-pools";
/** The court a mode is held on, where it isn't drawn: Lily Marsh, and one
 * painted from pictures of its own (docs/modeled-courts.md). */
const COURT: Partial<Record<Mode, string>> = {
  teams: POND_COURT,
  bot: "sandstorm-canyon",
};
/**
 * A room of the real Arena in its briefing (a PvP mode, a raid on Cragmuff,
 * the Spire's first floor with two climbers) or a practice room, every
 * fighter with a pet, and no Shop skin.
 */
async function openMatch(page: Page, mode: Mode, midFight = false) {
  await page.evaluate(
    async ({
      mode,
      climb,
      room,
      court,
      midFight,
      pets,
      legend,
      oldColors,
      boss,
    }) => {
      const w = window as any;
      const m = await import("/rooms.ts");
      let a: any;
      if (climb || mode === "practice") {
        // The harness's own room (a real SpireArena in its briefing; the
        // practice room with its target): its arena is the one whose
        // snapshot the harness takes last.
        const proto = m.Arena.prototype,
          snapshot = proto.snapshot;
        proto.snapshot = function (this: unknown, ...args: unknown[]) {
          a = this;
          return snapshot.apply(this, args);
        };
        if (climb)
          w.__room("spire", {
            floor: climb,
            ceiling: Math.max(9, climb + 1),
            stage: "briefing",
            seats: 2,
          });
        else w.__room("practice", { character: "pyranda" });
        proto.snapshot = snapshot;
        if (!a) throw new Error("the harness's arena wasn't found");
      } else if (mode === "raid") {
        w.__room("raid", { boss });
        a = m.createRaidArena("RAID42", boss);
      } else {
        w.__room("pvp", { mode: room, phase: "briefing" });
        a = new m.Arena("PVP123", room);
        if (court) a.fixedCourt = court;
      }
      const champions =
        climb || mode === "practice"
          ? []
          : room === "duel"
            ? ["voltkit", "cindrake"]
            : ["pyranda", "sunbara", "mystowl", "coilemur"];
      champions.forEach((c, i) =>
        a.add(i ? `p${i + 1}` : "me", `Player ${i + 1}`, c),
      );
      a.players.forEach((p: any, i: number) => {
        p.championLooks = legend
          ? { [p.character]: { skin: `${p.character}-${legend}`, stage: 3 } }
          : {};
        p.raidLook = { skin: oldColors[i % oldColors.length] };
        p.pet = pets[i % pets.length];
      });
      if (mode === "bot") a.bots.set("p2", new m.BotBrain("p2", "hard", 1234));
      if (champions.length) a.start();
      // (Roulette's rule only now: round 1 with the fighters above.)
      if (mode === "roulette") a.mutators.add("random");
      if (midFight) {
        a.phase = "playing";
        a.deadline = a.time + 1e6;
      }
      w.__seated = champions;
      // The boss stays in its first chapter (a chapter's own art is
      // another matter: the Storm Twins and Tidelotl repaint theirs).
      w.__bossHp = a.players.find((p: any) => p.raidBoss)?.hp;
      w.__arena = a;
      w.__pack = () => m.packSnapshot(a.snapshot());
      w.__snap = w.__pack();
    },
    {
      mode,
      climb: CLIMBS[mode],
      room: ROOM[mode] ?? mode,
      court: COURT[mode],
      midFight,
      pets: PETS,
      legend: LEGEND,
      oldColors: OLD_COLORS,
      boss: RAID_BOSS,
    },
  );
  await openPlayPanel(page);
  if (mode === "practice") await startPractice(page);
  else await createRoom(page);
  await pushUntilBattle(page);
}

/**
 * A new renderer looks at every fighter's art 0.7 s and 3 s after it is
 * made, one fighter a frame, reading a 16 px copy of each layer back
 * (rig-health.ts: a fighter drawn as nothing is found and loaded again).
 * In a match both looks are over before the fight: the renderer is made
 * for the briefing, and after "I'm ready" comes a 3 s countdown. Here the
 * fight starts the moment the loading screen lets go, so after a quick
 * load the second look fell in it: 16 and 8 read-backs of 16x16 from
 * sourceLooksBlank on CI once the loading itself was quick (10 Dec), and
 * the same when a look is asked for just before the fight. So the fight
 * starts once they are over, as it does in a match.
 */
async function artLooksOver(page: Page) {
  await page.waitForFunction(
    () => {
      const scene = (window as any).__perfGame?.scene.getScene("arena");
      return (
        !!scene && scene.artChecks.length === 0 && scene.artQueue.length === 0
      );
    },
    null,
    { timeout: 30_000 },
  );
}

/**
 * A fighter's art found blank and loaded again before the fight (rig-health.ts:
 * a canvas's pixels lost, or a renderer that came up slow; CI's raid, 15 Dec,
 * made all 48 of Pyranda's layers again in the fight). Here Pyranda's
 * painted layers are blanked and the art looked at: the repair takes them
 * away, and they must be made again before the fight, as they were the first
 * time.
 */
async function repairBeforeTheFight(page: Page, repairs: string[]) {
  const keys: string[] = await page.evaluate(() => {
    const w = window as any;
    const game = w.__perfGame;
    const keys = Object.keys(game.textures.list).filter((k: string) =>
      k.startsWith("rig-pyranda-"),
    );
    // Each layer's picture swapped for a transparent one of its size: what
    // the art check reads (rig-health.ts) when a canvas's pixels are lost.
    const blanked: string[] = [];
    for (const key of keys) {
      const source = game.textures.get(key).source?.[0];
      if (!source?.image) continue;
      const blank = document.createElement("canvas");
      blank.width = source.image.width || 1;
      blank.height = source.image.height || 1;
      source.image = blank;
      blanked.push(key);
    }
    game.scene.getScene("arena").checkArtSoon("renderer");
    return blanked;
  });
  // CI's raid made all of Pyranda's layers in the fight (15 Dec): if none
  // are painted yet, say what the scene knows of her art.
  const state =
    keys.length > 20
      ? ""
      : await page.evaluate(() => {
          const w = window as any;
          const scene = w.__perfGame.scene.getScene("arena");
          const list = Object.keys(w.__perfGame.textures.list);
          const looks = [...scene.looks.keys()].filter((n: string) =>
            n.startsWith("pyranda"),
          );
          return JSON.stringify({
            base: list.filter((k) => k.startsWith("rig-pyranda-")).length,
            looks: looks.map((n: string) => ({
              name: n,
              hasArt: scene.fighters.hasArt(n),
              ready: scene.fighters.isReady(n),
              gaveUp: scene.fighters.gaveUp(n),
            })),
            phase: w.__arena.phase,
          });
        });
  expect(
    keys.length,
    `Pyranda's painted layers before the repair ${state}`,
  ).toBeGreaterThan(20);
  await expect
    .poll(() => repairs.length, { timeout: 20_000, message: "art repairs" })
    .toBeGreaterThan(0);
  await artLooksOver(page);
  // Made again before the fight: every layer back, while it hasn't started.
  await page.waitForFunction(
    (keys) => {
      const list = (window as any).__perfGame.textures.list;
      return keys.every((k: string) => k in list);
    },
    keys,
    { timeout: 30_000 },
  );
}

/** The loading screen has let go: "I'm ready" is no longer held (a
 * practice room: its cover is off). */
async function loaded(page: Page, mode: Mode) {
  await page.evaluate((hz) => {
    const w = window as any;
    w.__brief = setInterval(() => {
      w.__snap = w.__pack();
      w.__push();
    }, 1000 / hz);
  }, RULES.snapshot);
  if (mode === "practice") {
    await expect(page.locator("#arena-overlay")).not.toHaveClass(
      /is-practice-loading/,
      { timeout: 60_000 },
    );
    return;
  }
  // (The loading screen holds while things keep coming in, a minute at
  // most: arena-wait.ts.)
  await expect(page.locator(".rv-load.is-loading")).toHaveCount(0, {
    timeout: 70_000,
  });
  await expect(
    page.locator("#instructions-ready, #raid-instructions").first(),
  ).toHaveAttribute("data-ready-state", "ready", { timeout: 70_000 });
}

/** How many frames of effects were rehearsed by now (rehearsal/), and whether
 *  anyone's still wait. */
const rehearsed = (page: Page) =>
  page.evaluate(() => {
    const { rehearsal } = (window as any).__perfGame.scene.getScene("arena");
    return {
      waiting: rehearsal.waiting.length + (rehearsal.on ? 1 : 0),
      frames: rehearsal.frames as number,
    };
  });

/** The match's champions, a climb's Echoes among them. */
const champions = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const { players, raid } = (window as any).__arena;
    return [
      ...players.filter((p: any) => !p.raidBoss).map((p: any) => p.character),
      ...(raid?.spire?.roster ?? []),
    ];
  });

/** Everyone runs in circles, aims round the court and casts everything. */
async function fight(page: Page, mode: Mode) {
  await page.evaluate(
    async ({ tickHz, snapshotHz, mode, climb, veilSteps, veilFrames }) => {
      const w = window as any;
      clearInterval(w.__brief);
      const m = await import("/rooms.ts");
      const a = w.__arena;
      if (climb) {
        // The climb's own start: everyone ready, the floor's Echoes come.
        for (const p of a.heroes()) a.acknowledgeInstructions(p.id);
        for (let i = 0; i < 600 && a.phase !== "playing"; i++) a.tick(1 / 30);
      } else if (mode !== "practice") {
        a.phase = "playing";
        a.deadline = a.time + 1e6;
      }
      let tick = 0,
        drawn = 0;
      w.__perfGame.events.on("poststep", () => drawn++);
      const veil = { on: false, tick, drawn };
      const step = () => {
        tick++;
        a.players.forEach((p: any, i: number) => {
          if (p.raidBoss) {
            // (A climb's comes with its floor.)
            p.hp = w.__bossHp ??= p.hp;
            return;
          }
          // A climb's first floor falls four seconds in; the next lasts.
          if (p.echo && tick > 120 && a.raid.spire.floor === climb) {
            p.hp = 0;
            return;
          }
          p.hp = Math.max(p.hp, 60);
          // The Spire's Echoes fight on their own; so does the practice
          // target, and a bot match's bot.
          if (p.echo || p.id.startsWith("target-") || a.bots.has(p.id)) return;
          p.ult = 100;
          // Round and round, one fighter each way: every facing, soon.
          const turn = (tick / 18) * (i % 2 ? -1 : 1) + i;
          a.submit(p, {
            ...m.blankInput(),
            seq: p.ack + 1,
            dx: Math.cos(turn),
            dy: Math.sin(turn),
            aimX: p.x + Math.cos(turn) * 300,
            aimY: p.y + Math.sin(turn) * 300,
            basic: true,
            skill:
              tick % 120 === 60
                ? m.ULT_SLOT
                : (tick + i * 11) % 30 === 0
                  ? ((tick / 30 + i) | 0) % 4
                  : -1,
          });
        });
        const spire = climb ? a.raid.spire : undefined;
        // The blessing cards: everyone takes the first.
        if (spire && a.phase === "intermission")
          for (const h of a.heroes())
            if (spire.offers[h.id]?.[0])
              a.pickRite(h.id, spire.offers[h.id][0]);
        // A boss's page: everyone is ready once they have seen who stands on it.
        if (
          spire &&
          a.phase === "briefing" &&
          document.querySelector(".bf-comic.is-drawn")
        )
          for (const h of a.heroes()) a.acknowledgeInstructions(h.id);
        const cleared = spire?.clearedAt;
        a.tick();
        if (spire) {
          // Between two floors: cleared (the stairs are open) or the cards.
          // Read after the tick, before its snapshot goes out: the game
          // paints the next floor on the first frame that has a cleared
          // floor's snapshot, and this must say "between" by then. (Read
          // before the tick, it was a step behind: main went red when a
          // slow runner drew a frame right after the clearing tick, 9 Dec.)
          const between =
            a.phase !== "playing" || spire.clearedAt !== undefined;
          if (between && !w.__between) w.__stairs = { from: performance.now() };
          if (!between && w.__between) w.__stairs.to = performance.now();
          w.__between = between;
          w.__floor = spire.floor;
          if (!between && spire.floor > climb!)
            w.__fought = (w.__fought ?? 0) + 1 / tickHz;
          // The clearing tick: its snapshot gets a frame of its own, as on
          // that runner, every time (no step for 0.4 s).
          if (cleared === undefined && spire.clearedAt !== undefined)
            w.__holdUntil = performance.now() + 400;
        }
        // (After the step: whoever acts in one is out of stealth.)
        if (mode === "teams") {
          if (tick - veil.tick >= veilSteps && drawn - veil.drawn >= veilFrames)
            Object.assign(veil, { on: !veil.on, tick, drawn });
          for (const p of a.players) {
            p.statuses = p.statuses.filter((s: any) => s.kind !== "stealth");
            if (veil.on)
              p.statuses.push({ kind: "stealth", until: a.time + 1, value: 1 });
          }
        }
        if (tick % Math.round(tickHz / snapshotHz)) return;
        w.__snap = w.__pack();
        w.__push();
      };
      const from = performance.now();
      let stepped = 0;
      w.__fight = setInterval(() => {
        const due = Math.floor(((performance.now() - from) * tickHz) / 1000);
        if (due - stepped > 10) stepped = due - 10;
        while (stepped < due && performance.now() >= (w.__holdUntil ?? 0)) {
          stepped++;
          step();
        }
      }, 1000 / tickHz);
    },
    {
      tickHz: RULES.tick,
      snapshotHz: RULES.snapshot,
      mode,
      climb: CLIMBS[mode],
      veilSteps: VEIL_STEPS,
      veilFrames: VEIL_FRAMES,
    },
  );
}

/** Every fighter in the game, by id (whose art a battle may load). */
const FIGHTERS = Object.keys(CHARACTERS);
/** What was made between `fight` taking hold and `ms` later, or once `fades`
 * figures have begun to fade and a climb's second floor was fought for `upThere`
 * seconds, if that takes longer. */
async function madeDuring(page: Page, ms: number, fades = 0, upThere = 0) {
  await page.evaluate(() => {
    const w = window as any;
    // An ultimate's name is HTML over the plates (battle/ult-callout.ts),
    // no canvas label: counted as shown words too.
    w.__made.callouts = 0;
    new MutationObserver((changes) => {
      if (!w.__live) return;
      for (const c of changes)
        for (const n of c.addedNodes)
          if ((n as Element).classList?.contains("ult-callout"))
            w.__made.callouts++;
    }).observe(document.body, { childList: true, subtree: true });
    // How often a figure on the screen began to fade.
    w.__fades = 0;
    const scene = w.__perfGame.scene.getScene("arena"),
      faint = new Set<unknown>();
    w.__perfGame.events.on("poststep", () => {
      for (const o of scene.children.list) {
        if (o.type !== "Container" || o.list.length < 10) continue;
        const fades = o.visible && o.alpha > 0 && o.alpha < 1;
        if (fades && !faint.has(o)) w.__fades++;
        if (fades) faint.add(o);
        else faint.delete(o);
      }
    });
  });
  await countTextures(page);
  await page.waitForTimeout(ms);
  // (Too few by then: the test says how many.)
  await page
    .waitForFunction((fades) => (window as any).__fades >= fades, fades, {
      timeout: FADES_MS,
    })
    .catch(() => {});
  await page
    .waitForFunction((s) => ((window as any).__fought ?? 0) >= s, upThere, {
      timeout: UP_THERE_MS,
    })
    .catch(() => {});
  return page.evaluate((fighters) => {
    const w = window as any;
    w.__live = false;
    clearInterval(w.__fight);
    const game = w.__perfGame,
      keys = Object.keys(game.textures.list) as string[];
    return {
      made: w.__made as Made & {
        /** Ultimates' names shown (HTML, battle/ult-callout.ts). */
        callouts: number;
      },
      fades: w.__fades as number,
      // What the fight had ready, for the report.
      floor: w.__floor as number | undefined,
      fought: Math.round(w.__fought ?? 0),
      boss: (w.__arena.players as { raidBoss?: unknown; hp: number }[]).some(
        (p) => p.raidBoss && p.hp > 0,
      ),
      echoes: (w.__arena.players as { echo?: boolean; hp: number }[]).filter(
        (p) => p.echo && p.hp > 0,
      ).length,
      // Whose art the battle loaded, and whom this test seated (none: the
      // harness's own room).
      loaded: fighters.filter((id) =>
        keys.some((k) => k.startsWith(`rig-${id}-`)),
      ),
      seated: w.__seated as string[],
      pets: keys.filter((k) => k.startsWith("pet-")).length,
      facings: [
        ...new Set(
          (w.__arena.players as { angle: number }[]).map((p) =>
            Math.round(p.angle),
          ),
        ),
      ].length,
    };
  }, FIGHTERS);
}

for (const [mode, repaired] of [
  ["ffa"],
  ["duel"],
  ["teams"],
  ["bot"],
  ["raid"],
  ["raid", true],
  ["spire"],
  ["summit"],
  ["practice"],
] as [Mode, boolean?][])
  test(`nothing is made or fetched once the fight has started (${mode}${repaired ? ", a fighter's art repaired before the fight" : ""})`, async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      // A fighter's art found blank and loaded again (arena-scene.ts
      // runArtChecks): named when something is made in the fight.
      const repairs: string[] = [];
      // And any warning or error that names a saved Colors.
      const colorNoise: string[] = [];
      page.on("console", (m) => {
        if (m.text().startsWith("battle-art:")) repairs.push(m.text());
        if (
          (m.type() === "error" || m.type() === "warning") &&
          OLD_COLORS.some((id) => m.text().includes(id))
        )
          colorNoise.push(m.text());
      });
      await instrument(page);
      await hearSheets(page);
      if (mode === "duel") await ownStickers(page);
      const errors = await openHub(page);
      await openMatch(page, mode);
      // From launch to the room, every tap had its recording. (The boss's
      // own come in behind the loading screen.)
      const before = await sheetsHeard(page);
      const bosses = BOSS_HEARD[mode] ?? [];
      expect(before.missing.filter((name) => !bosses.includes(name))).toEqual(
        [],
      );
      await loaded(page, mode);
      // Everyone's effects have been played once, a boss's and a bot's
      // opponents and a climb's Echoes among them: five moves each, of some
      // twenty frames.
      const { waiting, frames } = await rehearsed(page);
      expect(waiting, "champions still to rehearse").toBe(0);
      expect(frames).toBeGreaterThan(75 * new Set(await champions(page)).size);
      // The loading screen has let go: all a match of this kind can play is
      // decoded, whether or not it comes up in the fight below (a court's
      // hazards, the round's end).
      expect(
        await sheetsAwaited(page, [
          "menus",
          "pitch",
          "fishing",
          "fight",
          "courts",
          "match",
          ...bosses,
          ...(await champions(page)),
        ]),
        "recordings not ready when the loading screen lets go",
      ).toEqual([]);
      const court = COURT[mode];
      if (court === POND_COURT)
        expect(
          await page.evaluate(
            (key) => (window as any).__perfGame.textures.exists(key),
            `court-water-${court}`,
          ),
          "the court's moving water, painted behind the loading screen",
        ).toBe(true);
      await artLooksOver(page);
      await sheetsHeard(page);
      await cacheAsPlayersHave(page);
      if (repaired) await repairBeforeTheFight(page, repairs);
      // In the fight, someone sends a comic sticker and you open yours.
      if (mode === "duel") await stickerSentIn(page, 2000);
      await fight(page, mode);
      // The round starts (its countdown, the camera).
      await page.waitForTimeout(1500);
      if (mode === "duel")
        await page.evaluate(() => (window as any).__whenFighting());
      const r = await madeDuring(
        page,
        CLIMBS[mode] ? CLIMB_MS : FIGHT_MS,
        mode === "teams" ? FADES : 0,
        CLIMBS[mode] ? LAST_FLOOR_S : 0,
      );
      const heard = await sheetsHeard(page);
      console.log(
        "NOTHING_LOADS",
        mode,
        JSON.stringify({
          pets: r.pets,
          ...(CLIMBS[mode]
            ? {
                floor: r.floor,
                fought: r.fought,
                echoes: r.echoes,
                boss: r.boss,
              }
            : {}),
          textures: r.made.textures.filter((k) => !label(k)),
          labels: r.made.textures.filter(label).length,
          callouts: r.made.callouts,
          reads: r.made.reads.length,
          fetched: r.made.fetched,
          drawingSheets: r.made.sheets,
          fades: r.fades,
          decodes: r.made.decodes,
          sheets: heard,
        }),
      );
      if (mode === "duel") await expectStickersReady(page);
      expect(heard.missing, "recordings not ready in the fight").toEqual([]);
      expect(heard.ready, "recordings the fight played").toEqual(
        expect.arrayContaining([
          "fight",
          ...(mode === "raid" ? [RAID_BOSS] : []),
          // (A bot casts when it likes, perhaps not in this fight.)
          ...(mode === "practice"
            ? ["pyranda"]
            : mode === "bot"
              ? ["voltkit"]
              : r.seated),
        ]),
      );
      // The room the game saw is the one seated here, from its first
      // snapshot: no other fighter's art was ever loaded. (The harness's
      // fake server once let the client's "browse" through in a briefing,
      // as the real one never does: "me" was the Lobby's Voltkit until
      // loaded() pushed the arena's own snapshot, and Pyranda only then.
      // "I'm ready" was still open from Voltkit's load, so the fight began
      // while Pyranda's art was coming in, and CI's slower renderer made
      // her 48 layers in it: main's raid, 15 Dec.)
      if (r.seated.length)
        expect(r.loaded.sort(), "fighters whose art the battle loaded").toEqual(
          [...new Set(r.seated)].sort(),
        );
      expect(r.pets, "pet textures in the game").toBeGreaterThan(4);
      // Words shown in the fight: floating labels (their own canvases), or
      // an ultimate's name (HTML; in a teams fight, often the only words).
      expect(
        r.made.textures.filter(label).length + r.made.callouts,
        "labels shown",
      ).toBeGreaterThan(0);
      // The boss floor's ground comes while the stairs are open, all of it.
      const inTheFight = (made: string[]) =>
        mode === "summit" ? made.filter((k) => !k.endsWith(BETWEEN)) : made;
      expect(
        inTheFight(r.made.textures.filter((k) => !label(k))).sort(),
        `textures made in the fight (art repairs: ${repairs.join("; ") || "none"}; made by: ${r.made.from.join(" | ") || "nothing"})`,
      ).toEqual(
        mode === "spire"
          ? // The second floor's own, painted while the stairs were open. A
            // modeled zone keeps one sky for the whole climb.
            [
              `spire-court-1-2${BETWEEN}`,
              ...(isModeledZone(1) ? [] : [`spire-sky-1-2${BETWEEN}`]),
            ]
          : [],
      );
      if (mode === "spire") {
        // It did climb: the second floor's Echoes are out, fighting.
        expect(r.floor, "the Spire floor reached").toBe(2);
        expect(r.echoes, "Echoes up on the second floor").toBeGreaterThan(0);
      }
      if (CLIMBS[mode])
        expect(
          r.fought,
          "seconds of fight on the second floor",
        ).toBeGreaterThanOrEqual(LAST_FLOOR_S);
      if (mode === "summit") {
        expect(r.floor, "the Spire floor reached").toBe(10);
        expect(r.boss, "the boss is up").toBe(true);
      }
      expect(
        inTheFight(r.made.reads),
        "canvas read-backs in the fight",
      ).toEqual([]);
      expect(r.made.sheets, "sheets to draw on made in the fight").toBe(0);
      if (mode === "teams")
        expect(r.fades, "figures that began to fade").toBeGreaterThanOrEqual(
          FADES,
        );
      expect(
        inTheFight(r.made.fetched.filter(ownFile)),
        "files fetched in the fight",
      ).toEqual([]);
      expect(r.made.decodes, "audio decoded in the fight").toBe(0);
      expect(colorNoise, "console lines about a saved Colors").toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("a duel opens only once its song is decoded, even when the decode is slow", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    // Songs "decode" to a short silent buffer (CI's Chromium can't decode
    // AAC); the duel's takes until 16 s after its room opens: longer than
    // the 8 s the loading screen used to give the music, shorter than its
    // 20 s cap.
    await page.addInitScript(() => {
      const w = window as any;
      const urls = new WeakMap<ArrayBuffer, string>();
      const read = Response.prototype.arrayBuffer;
      Response.prototype.arrayBuffer = async function (this: Response) {
        const bytes = await read.call(this);
        urls.set(bytes, this.url);
        return bytes;
      };
      for (const proto of [
        w.BaseAudioContext?.prototype,
        w.OfflineAudioContext?.prototype,
      ]) {
        if (!proto?.decodeAudioData || proto.__slowed) continue;
        proto.__slowed = true;
        proto.decodeAudioData = function (
          data: ArrayBuffer,
          ok?: (b: AudioBuffer) => void,
          fail?: (e: unknown) => void,
        ) {
          const duel = /\/pvp[^/]*\.m4a/.test(urls.get(data) ?? "");
          const result = new Promise<AudioBuffer>((done) => {
            const finish = () =>
              done(
                new AudioBuffer({
                  length: 3200,
                  numberOfChannels: 2,
                  sampleRate: 32000,
                }),
              );
            if (!duel) return void setTimeout(finish, 50);
            const wait = setInterval(() => {
              if (w.__roomAt && performance.now() - w.__roomAt > 16_000) {
                clearInterval(wait);
                finish();
              }
            }, 100);
          });
          result.then(ok, fail);
          return result;
        };
      }
    });
    await instrument(page);
    await openHub(page);
    await page.evaluate(() => {
      (window as any).__roomAt = performance.now();
    });
    await openMatch(page, "duel");
    await loaded(page, "duel");
    const { music, waited } = await page.evaluate(() => ({
      music: (window as any).__arenaMusic() as string[],
      waited: performance.now() - (window as any).__roomAt,
    }));
    expect(music, "songs decoded as the fight opens").toContain("pvp");
    expect(waited).toBeGreaterThan(16_000);
  } finally {
    await context.close();
  }
});

/** Champions none of whom open a match here (openMatch). */
const NEXT = ["voltkit", "mossloth", "tidefin", "halcyra"];
test("Roulette's next fighters have their skill sounds by the round's start", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 844, height: 390 });
  await instrument(page);
  await hearSheets(page);
  await openHub(page);
  await openMatch(page, "roulette");
  await loaded(page, "roulette");
  await fight(page, "roulette");
  await page.waitForTimeout(2000);
  // The next round, as the server starts it (simulation.ts resetRound): the
  // new fighters are drawn as its countdown begins.
  await page.evaluate(
    ({ next, ids, countdown }) => {
      const a = (window as any).__arena;
      const random = a.random;
      let i = 0;
      a.random = () =>
        (ids.indexOf(next[i++ % next.length]) + 0.5) / ids.length;
      a.round++;
      a.resetRound();
      a.random = random;
      a.phase = "countdown";
      a.deadline = a.time + countdown;
    },
    { next: NEXT, ids: [...FIGHTER_IDS], countdown: RULES.countdown },
  );
  expect(
    await page.evaluate(() =>
      (window as any).__arena.players.map((p: any) => p.character),
    ),
  ).toEqual(NEXT);
  await page.waitForFunction(() => (window as any).__arena.phase === "playing");
  expect(await sheetsAwaited(page, NEXT), "not ready at the start").toEqual([]);
  await sheetsHeard(page);
  await page.waitForTimeout(6000);
  const { ready, missing } = await sheetsHeard(page);
  expect(missing, "recordings not ready in the round").toEqual([]);
  expect(ready).toEqual(expect.arrayContaining(NEXT));
});

for (const mode of ["duel", "raid"] as const)
  test(`a ${mode} come back to mid-fight gets its recordings`, async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 844, height: 390 });
    await instrument(page);
    await hearSheets(page);
    await openHub(page);
    // (No briefing here: the first snapshot is of the fight.)
    await openMatch(page, mode, true);
    await fight(page, mode);
    // And starts at once: nothing is rehearsed in a fight.
    expect(await rehearsed(page)).toEqual({ waiting: 0, frames: 0 });
    const names = [
      ...(await champions(page)),
      ...(mode === "raid" ? [RAID_BOSS] : []),
    ];
    await expect
      .poll(() => sheetsAwaited(page, names), { timeout: 15_000 })
      .toEqual([]);
  });

test("a browser with no AAC decoder gets silence, whoever wrapped it first", async ({
  page,
}) => {
  // CI's Chromium, on any machine: nothing decodes.
  await page.addInitScript(() => {
    BaseAudioContext.prototype.decodeAudioData = () =>
      Promise.reject(new DOMException("No AAC here", "EncodingError"));
  });
  await instrument(page);
  await hearSheets(page);
  await openHub(page);
  const seconds = await page.evaluate(async () => {
    const live = new AudioContext(),
      small = new OfflineAudioContext(1, 1, 32000);
    return Promise.all(
      [live, small].map(
        async (c) => (await c.decodeAudioData(new ArrayBuffer(8))).duration,
      ),
    );
  });
  expect(seconds).toEqual([1, 1]);
});
