import { expect, test, type Page } from "@playwright/test";
import { CHARACTERS, RULES } from "../../packages/shared/src/index";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import {
  openHub,
  openPlayPanel,
  pushUntilBattle,
  createRoom,
  startPractice,
  exposeBattleGame,
} from "./helpers";

/**
 * Nothing a match needs is made or fetched once its fight has started
 * (owner, 8 Dec: "preload everything a match needs, in every mode, so
 * nothing loads mid-match and stutters"). A match in its real order: the
 * room's first snapshot in its briefing, the loading screen (arenaLoading),
 * then a fight in which everyone runs in circles (every facing), casts every
 * skill and their ultimate, with what the loading screen used to leave for
 * the fight:
 *
 * - all-fighter Skins (a raid clear's colours) and no Shop skin: each
 *   layer's restyled copy was made the first time it was drawn, so a
 *   fighter's first turn to each side made a dozen in that frame (on main,
 *   8 Dec: 36 textures and 36 canvas read-backs in twelve seconds of each
 *   of these fights);
 * - pets: their pictures and parts are painted and added off the frame loop.
 *
 * Counted while the fight runs, and all must be none: textures added to the
 * game (but a floating label's own canvas), canvas read-backs
 * (getImageData, but the one pixel Phaser reads from each new canvas
 * texture), files fetched, and audio decoded.
 *
 * The Spire is a climb: its first floor is fought, cleared, and the second
 * fought. The next floor's sky and court are painted once a floor is
 * cleared, while its stairs are open and no fight is on (main.ts,
 * updateBlocks: every floor of a climb at once would be a hundred MB of
 * textures). Those two are the only things made, and only then.
 */
const FIGHT_MS = 12_000;
/** The Spire: a floor, the stairs, the cards and some of the next floor. */
const CLIMB_MS = 24_000;
const SKINS = LOOK_ITEMS.filter((i) => i.slot === "skin").map((i) => i.id);
/**
 * MNL_LEGEND=<collection> (e.g. hon-viet): every fighter also wears its
 * Legendary of that collection, so a Legendary's own effects in a fight are
 * held to the same rule (docs/fashion-collections.md, "Legendary signature
 * effects"). None by default.
 */
const LEGEND = process.env.MNL_LEGEND ?? null;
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

async function instrument(page: Page) {
  await exposeBattleGame(page, "__perfGame");
  await page.addInitScript(() => {
    const w = window as any;
    w.__made = {
      textures: [] as string[],
      reads: [] as string[],
      fetched: [] as string[],
      decodes: 0,
    };
    const read = CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData = function (
      ...args: Parameters<typeof read>
    ) {
      // (Not the one pixel Phaser reads from every new canvas texture, a
      // floating label's own among them: CanvasTexture's constructor.)
      const [, , width, height] = args;
      // A device slow to restyle (SLOW below): a Skin layer's read-back
      // (cosmeticLayer) takes this much longer.
      const slow = w.__slowRestyle;
      if (
        slow?.left > 0 &&
        width * height > 4 &&
        /cosmetics/.test(new Error().stack ?? "")
      ) {
        if (slow.skip > 0) slow.skip--;
        else {
          slow.left--;
          const from = performance.now();
          while (performance.now() - from < slow.ms);
        }
      }
      if (w.__live && width * height > 4)
        w.__made.reads.push(
          `${width}x${height} ` +
            (new Error().stack ?? "").split("\n").slice(2, 5).join(" < "),
        );
      return read.apply(this, args);
    };
    for (const proto of [
      (window as any).BaseAudioContext?.prototype,
      (window as any).OfflineAudioContext?.prototype,
    ]) {
      if (!proto?.decodeAudioData) continue;
      const decode = proto.decodeAudioData;
      proto.decodeAudioData = function (...args: unknown[]) {
        if (w.__live) w.__made.decodes++;
        return decode.apply(this, args);
      };
    }
    new PerformanceObserver((list) => {
      if (!w.__live) return;
      for (const e of list.getEntries()) w.__made.fetched.push(e.name);
    }).observe({ type: "resource" });
  });
}

type Mode = "ffa" | "duel" | "teams" | "raid" | "spire" | "practice";
/**
 * A room of the real Arena in its briefing (a PvP mode, a raid on Cragmuff,
 * the Spire's first floor with two climbers) or a practice room, every
 * fighter in an all-fighter Skin with a pet, and no Shop skin.
 */
async function openMatch(page: Page, mode: Mode) {
  await page.evaluate(
    async ({ mode, skins, pets, legend }) => {
      const w = window as any;
      const m = await import("/rooms.ts");
      let a: any;
      if (mode === "spire" || mode === "practice") {
        // The harness's own room (a real SpireArena in its briefing; the
        // practice room with its target): its arena is the one whose
        // snapshot the harness takes last.
        const proto = m.Arena.prototype,
          snapshot = proto.snapshot;
        proto.snapshot = function (this: unknown, ...args: unknown[]) {
          a = this;
          return snapshot.apply(this, args);
        };
        if (mode === "spire")
          w.__room("spire", { floor: 1, stage: "briefing", seats: 2 });
        else w.__room("practice", { character: "pyranda" });
        proto.snapshot = snapshot;
        if (!a) throw new Error("the harness's arena wasn't found");
      } else if (mode === "raid") {
        w.__room("raid", { boss: "grumblecrag" });
        a = m.createRaidArena("RAID42", "grumblecrag");
      } else {
        w.__room("pvp", { mode, phase: "briefing" });
        a = new m.Arena("PVP123", mode);
      }
      const champions =
        mode === "spire" || mode === "practice"
          ? []
          : mode === "duel"
            ? ["voltkit", "cindrake"]
            : ["pyranda", "sunbara", "mystowl", "coilemur"];
      champions.forEach((c, i) =>
        a.add(i ? `p${i + 1}` : "me", `Player ${i + 1}`, c),
      );
      a.players.forEach((p: any, i: number) => {
        p.championLooks = legend
          ? { [p.character]: { skin: `${p.character}-${legend}`, stage: 3 } }
          : {};
        p.raidLook = { skin: skins[(i * 2 + 1) % skins.length] };
        p.pet = pets[i % pets.length];
      });
      if (champions.length) a.start();
      w.__seated = champions;
      // The boss stays in its first chapter (a chapter's own art is
      // another matter: the Storm Twins and Tidelotl repaint theirs).
      w.__bossHp = a.players.find((p: any) => p.raidBoss)?.hp;
      w.__arena = a;
      w.__pack = () => m.packSnapshot(a.snapshot());
      w.__snap = w.__pack();
    },
    { mode, skins: SKINS, pets: PETS, legend: LEGEND },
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
 * made all 48 of Pyranda's Skin layers again in the fight). Here Pyranda's
 * Skin layers are blanked and the art looked at: the repair takes them away,
 * and they must be made again before the fight, as they were the first time.
 */
async function repairBeforeTheFight(page: Page, repairs: string[]) {
  const keys: string[] = await page.evaluate(() => {
    const w = window as any;
    const game = w.__perfGame;
    const keys = Object.keys(game.textures.list).filter((k: string) =>
      /-colours:rig-pyranda-/.test(k),
    );
    for (const key of keys) {
      const source = game.textures.get(key).getSourceImage() as
        HTMLCanvasElement | undefined;
      source?.getContext?.("2d")?.clearRect(0, 0, source.width, source.height);
    }
    game.scene.getScene("arena").checkArtSoon("renderer");
    return keys;
  });
  // CI's raid made all of Pyranda's Skin layers in the fight (15 Dec): if
  // none are made yet, say what the scene knows of her art.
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
            styled: list.filter((k) => /-colours:rig-/.test(k)).length,
            looks: looks.map((n: string) => ({
              name: n,
              hasArt: scene.fighters.hasArt(n),
              ready: scene.fighters.isReady(n),
              gaveUp: scene.fighters.gaveUp(n),
            })),
            restyled: [...scene.restyled],
            skins: (w.__arena.players as any[]).map(
              (p) => `${p.character}:${p.raidLook?.skin}`,
            ),
            phase: w.__arena.phase,
          });
        });
  expect(
    keys.length,
    `Pyranda's Skin layers before the repair ${state}`,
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
  ).toBeEnabled({ timeout: 70_000 });
}

/** Everyone runs in circles, aims round the court and casts everything. */
async function fight(page: Page, mode: Mode) {
  await page.evaluate(
    async ({ tickHz, snapshotHz, mode }) => {
      const w = window as any;
      clearInterval(w.__brief);
      const m = await import("/rooms.ts");
      const a = w.__arena;
      if (mode === "spire") {
        // The climb's own start: everyone ready, the floor's Echoes come.
        for (const p of a.heroes()) a.acknowledgeInstructions(p.id);
        for (let i = 0; i < 600 && a.phase !== "playing"; i++) a.tick(1 / 30);
      } else if (mode !== "practice") {
        a.phase = "playing";
        a.deadline = a.time + 1e6;
      }
      let tick = 0;
      const step = () => {
        tick++;
        a.players.forEach((p: any, i: number) => {
          if (p.raidBoss) {
            p.hp = w.__bossHp;
            return;
          }
          // The Spire's first floor falls four seconds in; the next lasts.
          if (p.echo && tick > 120 && a.raid.spire.floor === 1) {
            p.hp = 0;
            return;
          }
          p.hp = Math.max(p.hp, 60);
          // The Spire's Echoes fight on their own; so does the practice
          // target.
          if (p.echo || p.id.startsWith("target-")) return;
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
        const spire = mode === "spire" ? a.raid.spire : undefined;
        // The blessing cards: everyone takes the first.
        if (spire && a.phase === "intermission")
          for (const h of a.heroes())
            if (spire.offers[h.id]?.[0])
              a.pickRite(h.id, spire.offers[h.id][0]);
        const cleared = spire?.clearedAt;
        a.tick();
        if (spire) {
          // Between two floors: cleared (the stairs are open) or the cards.
          // Read after the tick, before its snapshot goes out: the game
          // paints the next floor on the first frame that has a cleared
          // floor's snapshot, and this must say "between" by then. (Read
          // before the tick, it was a step behind: main went red when a
          // slow runner drew a frame right after the clearing tick, 9 Dec.)
          w.__between = a.phase !== "playing" || spire.clearedAt !== undefined;
          w.__floor = spire.floor;
          // The clearing tick: its snapshot gets a frame of its own, as on
          // that runner, every time (no step for 0.4 s).
          if (cleared === undefined && spire.clearedAt !== undefined)
            w.__holdUntil = performance.now() + 400;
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
    { tickHz: RULES.tick, snapshotHz: RULES.snapshot, mode },
  );
}

/** Every fighter in the game, by id (whose art a battle may load). */
const FIGHTERS = Object.keys(CHARACTERS);
/** What was made between `fight` taking hold and `ms` later. */
async function madeDuring(page: Page, ms: number) {
  await page.evaluate((BETWEEN) => {
    const w = window as any;
    w.__made.from = [] as string[];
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
    w.__perfGame.textures.on("addtexture", (key: string) => {
      if (!w.__live) return;
      w.__made.textures.push(key + (w.__between ? BETWEEN : ""));
      // Where the first few came from, for the failure's message.
      if (w.__made.from.length < 3)
        w.__made.from.push(
          `${key} < ` +
            (new Error().stack ?? "").split("\n").slice(3, 9).join(" < "),
        );
    });
    w.__live = true;
  }, BETWEEN);
  await page.waitForTimeout(ms);
  return page.evaluate((fighters) => {
    const w = window as any;
    w.__live = false;
    clearInterval(w.__fight);
    const game = w.__perfGame,
      keys = Object.keys(game.textures.list) as string[];
    return {
      made: w.__made as {
        textures: string[];
        reads: string[];
        fetched: string[];
        decodes: number;
        /** Ultimates' names shown (HTML, battle/ult-callout.ts). */
        callouts: number;
        /** The first few textures made, each with where it was made. */
        from: string[];
      },
      // What the fight had ready, for the report.
      floor: w.__floor as number | undefined,
      echoes: (w.__arena.players as { echo?: boolean; hp: number }[]).filter(
        (p) => p.echo && p.hp > 0,
      ).length,
      restyled: keys.filter((k) => /-colours:/.test(k)).length,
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
/** A floating label's own canvas (Phaser names it with a UUID). */
const label = (key: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(key);
/** Marks a texture made between two Spire floors (no fight on). */
const BETWEEN = " (between floors)";

/**
 * A slow device while the match loads (arena-wait.ts). The loading screen
 * once let go 20 s after it began, whatever was still coming in, and
 * restyled Skins in 4 ms of each frame, however long the frame: on CI's
 * renderer a Spire climb's hundred layers were not done in time and 27
 * were made in the fight (main red, 10 Dec). Two such devices, made the
 * same on any machine:
 *
 * - "restyle": slow at the restyling itself. Fifty layers take half a
 *   second each, 25 s in all, a frame at a time (after the thirty the
 *   fighters' first drawing makes at once): the loading screen holds while
 *   they keep coming, past the old 20 s, until every layer is made.
 * - "frames": four frames a second, and a layer takes 5 ms (so the old
 *   4 ms a frame fitted one: a hundred frames, 25 s). A frame now gives
 *   its share of the time it really takes, a dozen layers each.
 */
const SLOW = {
  restyle: { skip: 30, left: 50, ms: 500, frameMs: 0 },
  frames: { skip: 0, left: 1e6, ms: 5, frameMs: 250 },
} as const;
/** Frames from the first restyled layer to the last, on SLOW.frames. */
const RESTYLE_FRAMES_MAX = 40;

for (const [mode, slow, repaired] of [
  ["ffa"],
  ["duel"],
  ["duel", "restyle"],
  ["duel", "frames"],
  ["teams"],
  ["raid"],
  ["raid", undefined, true],
  ["spire"],
  ["practice"],
] as [Mode, (keyof typeof SLOW)?, boolean?][])
  test(`nothing is made or fetched once the fight has started (${mode}${slow ? `, loaded on a device with slow ${slow}` : ""}${repaired ? ", a fighter's art repaired before the fight" : ""})`, async ({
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
      page.on("console", (m) => {
        if (m.text().startsWith("battle-art:")) repairs.push(m.text());
      });
      await instrument(page);
      const errors = await openHub(page);
      if (slow)
        await page.evaluate((slow) => {
          const w = window as any;
          w.__slowRestyle = { skip: slow.skip, left: slow.left, ms: slow.ms };
          // Each frame: how many restyled layers the game has, and no
          // frame sooner than frameMs after the one before.
          const load = (w.__slowLoad = {
            on: true,
            frames: 0,
            first: -1,
            last: -1,
            layers: 0,
          });
          const tick = (at: number) => {
            if (!load.on) return;
            load.frames++;
            const list = w.__perfGame?.textures.list ?? {};
            let layers = 0;
            for (const key in list) if (key.includes("-colours:")) layers++;
            if (layers !== load.layers) {
              if (load.first < 0) load.first = load.frames;
              load.last = load.frames;
              load.layers = layers;
            }
            while (performance.now() - at < slow.frameMs);
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }, SLOW[slow]);
      const loadFrom = Date.now();
      let layersAtLoad = -1;
      await openMatch(page, mode);
      await loaded(page, mode);
      await artLooksOver(page);
      if (slow) {
        // The fight itself runs at the machine's own pace.
        const load = await page.evaluate(() => {
          const w = window as any;
          w.__slowLoad.on = false;
          w.__slowRestyle.left = 0;
          return w.__slowLoad as {
            frames: number;
            first: number;
            last: number;
            layers: number;
          };
        });
        const ms = Date.now() - loadFrom;
        layersAtLoad = load.layers;
        console.log("SLOW_LOAD", mode, slow, JSON.stringify({ ...load, ms }));
        // With MNL_LEGEND the champion's Legendary wins over the raid Skin,
        // so nothing is restyled: the restyle premises don't apply.
        if (slow === "restyle") {
          // The premise: longer than the loading screen once waited.
          if (!LEGEND)
            expect(ms, "ms the match took to load").toBeGreaterThan(20_000);
        } else {
          expect(ms / load.frames, "ms a frame").toBeGreaterThanOrEqual(
            SLOW.frames.frameMs - 1,
          );
          expect(
            load.last - load.first,
            "frames the restyling took",
          ).toBeLessThanOrEqual(RESTYLE_FRAMES_MAX);
        }
      }
      if (repaired) await repairBeforeTheFight(page, repairs);
      await fight(page, mode);
      // The round starts (its countdown, the camera).
      await page.waitForTimeout(1500);
      const r = await madeDuring(page, mode === "spire" ? CLIMB_MS : FIGHT_MS);
      console.log(
        "NOTHING_LOADS",
        mode,
        JSON.stringify({
          restyled: r.restyled,
          pets: r.pets,
          ...(mode === "spire" ? { floor: r.floor, echoes: r.echoes } : {}),
          textures: r.made.textures.filter((k) => !label(k)),
          labels: r.made.textures.filter(label).length,
          callouts: r.made.callouts,
          reads: r.made.reads.length,
          fetched: r.made.fetched,
          decodes: r.made.decodes,
        }),
      );
      // The scenario is what it says: Skins restyled and pets in the game
      // (not with MNL_LEGEND: a Legendary wins over the raid Skin).
      if (!LEGEND)
        expect(r.restyled, "restyled layers in the game").toBeGreaterThan(20);
      // A slow device's loading screen held until every one was made.
      if (slow)
        expect(
          layersAtLoad,
          "restyled layers when the loading screen let go",
        ).toBe(r.restyled);
      // The room the game saw is the one seated here, from its first
      // snapshot: no other fighter's art was ever loaded. (The harness's
      // fake server once let the client's "browse" through in a briefing,
      // as the real one never does: "me" was the Lobby's Voltkit until
      // loaded() pushed the arena's own snapshot, and Pyranda only then.
      // "I'm ready" was still open from Voltkit's load, so the fight began
      // while Pyranda's art was coming in, and CI's slower renderer made
      // her 48 Skin layers in it: main's raid, 15 Dec.)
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
      expect(
        r.made.textures.filter((k) => !label(k)).sort(),
        `textures made in the fight (art repairs: ${repairs.join("; ") || "none"}; made by: ${r.made.from.join(" | ") || "nothing"})`,
      ).toEqual(
        mode === "spire"
          ? // The second floor's own, painted while the stairs were open.
            [`spire-court-1-2${BETWEEN}`, `spire-sky-1-2${BETWEEN}`]
          : [],
      );
      if (mode === "spire") {
        // It did climb: the second floor's Echoes are out, fighting.
        expect(r.floor, "the Spire floor reached").toBe(2);
        expect(r.echoes, "Echoes up on the second floor").toBeGreaterThan(0);
      }
      expect(r.made.reads, "canvas read-backs in the fight").toEqual([]);
      expect(
        r.made.fetched.filter((u) => !/\/@vite\/|\/__/.test(u)),
        "files fetched in the fight",
      ).toEqual([]);
      expect(r.made.decodes, "audio decoded in the fight").toBe(0);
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
