import { expect, test, type Page } from "@playwright/test";
import { RULES } from "../../packages/shared/src/index";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { PET_SKINS } from "../../packages/shared/src/pets";
import { openHub, openPlayPanel, pushUntilBattle, createRoom } from "./helpers";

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
 */
const FIGHT_MS = 12_000;
const SKINS = LOOK_ITEMS.filter((i) => i.slot === "skin").map((i) => i.id);
const PETS = [0, 13, 27, 44].map((i) => ({
  species: PET_SKINS[i].species,
  skin: PET_SKINS[i].id,
  power: false,
}));

async function instrument(page: Page) {
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch(),
      body = await response.text();
    const marker =
      "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);";
    expect(body).toContain(marker);
    await route.fulfill({
      response,
      body: body.replace(marker, "window.__perfGame=gameInstance;" + marker),
    });
  });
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

type Mode = "ffa" | "duel" | "teams" | "raid";
/**
 * A room of the real Arena in its briefing (a PvP mode, or a raid on
 * Cragmuff), every fighter in an all-fighter Skin with a pet, and no Shop
 * skin.
 */
async function openMatch(page: Page, mode: Mode) {
  await page.evaluate(
    async ({ mode, skins, pets }) => {
      const w = window as any;
      const m = await import("/rooms.ts");
      let a: any;
      if (mode === "raid") {
        w.__room("raid", { boss: "grumblecrag" });
        a = m.createRaidArena("RAID42", "grumblecrag");
      } else {
        w.__room("pvp", { mode, phase: "briefing" });
        a = new m.Arena("PVP123", mode);
      }
      const champions =
        mode === "duel"
          ? ["voltkit", "cindrake"]
          : ["pyranda", "sunbara", "mystowl", "coilemur"];
      champions.forEach((c, i) =>
        a.add(i ? `p${i + 1}` : "me", `Player ${i + 1}`, c),
      );
      a.players.forEach((p: any, i: number) => {
        p.championLooks = {};
        p.raidLook = { skin: skins[(i * 2 + 1) % skins.length] };
        p.pet = pets[i % pets.length];
      });
      a.start();
      // The boss stays in its first chapter (a chapter's own art is
      // another matter: the Storm Twins and Tidelotl repaint theirs).
      w.__bossHp = a.players.find((p: any) => p.raidBoss)?.hp;
      w.__arena = a;
      w.__pack = () => m.packSnapshot(a.snapshot());
      w.__snap = w.__pack();
    },
    { mode, skins: SKINS, pets: PETS },
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
}

/** The loading screen has let go: "I'm ready" is no longer held. */
async function loaded(page: Page) {
  await page.evaluate((hz) => {
    const w = window as any;
    w.__brief = setInterval(() => {
      w.__snap = w.__pack();
      w.__push();
    }, 1000 / hz);
  }, RULES.snapshot);
  await expect(page.locator(".rv-load.is-loading")).toHaveCount(0, {
    timeout: 60_000,
  });
  await expect(
    page.locator("#instructions-ready, #raid-instructions").first(),
  ).toBeEnabled({ timeout: 30_000 });
}

/** Everyone runs in circles, aims round the court and casts everything. */
async function fight(page: Page) {
  await page.evaluate(
    async ({ tickHz, snapshotHz }) => {
      const w = window as any;
      clearInterval(w.__brief);
      const m = await import("/rooms.ts");
      const a = w.__arena;
      a.phase = "playing";
      a.deadline = a.time + 1e6;
      let tick = 0;
      const step = () => {
        tick++;
        a.players.forEach((p: any, i: number) => {
          if (p.raidBoss) {
            p.hp = w.__bossHp;
            return;
          }
          p.hp = Math.max(p.hp, 60);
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
        a.tick();
        if (tick % Math.round(tickHz / snapshotHz)) return;
        w.__snap = w.__pack();
        w.__push();
      };
      const from = performance.now();
      let stepped = 0;
      w.__fight = setInterval(() => {
        const due = Math.floor(((performance.now() - from) * tickHz) / 1000);
        if (due - stepped > 10) stepped = due - 10;
        while (stepped < due) {
          stepped++;
          step();
        }
      }, 1000 / tickHz);
    },
    { tickHz: RULES.tick, snapshotHz: RULES.snapshot },
  );
}

/** What was made between `fight` taking hold and `ms` later. */
async function madeDuring(page: Page, ms: number) {
  await page.evaluate(() => {
    const w = window as any;
    w.__perfGame.textures.on("addtexture", (key: string) => {
      if (w.__live) w.__made.textures.push(key);
    });
    w.__live = true;
  });
  await page.waitForTimeout(ms);
  return page.evaluate(() => {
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
      },
      // What the fight had ready, for the report.
      restyled: keys.filter((k) => /-colours:/.test(k)).length,
      pets: keys.filter((k) => k.startsWith("pet-")).length,
      facings: [
        ...new Set(
          (w.__arena.players as { angle: number }[]).map((p) =>
            Math.round(p.angle),
          ),
        ),
      ].length,
    };
  });
}
/** A floating label's own canvas (Phaser names it with a UUID). */
const label = (key: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(key);

for (const mode of ["ffa", "duel", "teams", "raid"] as const)
  test(`nothing is made or fetched once the fight has started (${mode})`, async ({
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
      await instrument(page);
      const errors = await openHub(page);
      await openMatch(page, mode);
      await loaded(page);
      await fight(page);
      // The round starts (its countdown, the camera).
      await page.waitForTimeout(1500);
      const r = await madeDuring(page, FIGHT_MS);
      console.log(
        "NOTHING_LOADS",
        mode,
        JSON.stringify({
          restyled: r.restyled,
          pets: r.pets,
          textures: r.made.textures.filter((k) => !label(k)),
          labels: r.made.textures.filter(label).length,
          reads: r.made.reads.length,
          fetched: r.made.fetched,
          decodes: r.made.decodes,
        }),
      );
      // The scenario is what it says: Skins restyled and pets in the game.
      expect(r.restyled, "restyled layers in the game").toBeGreaterThan(20);
      expect(r.pets, "pet textures in the game").toBeGreaterThan(4);
      expect(
        r.made.textures.filter(label).length,
        "labels shown",
      ).toBeGreaterThan(0);
      expect(
        r.made.textures.filter((k) => !label(k)),
        "textures made in the fight",
      ).toEqual([]);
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
