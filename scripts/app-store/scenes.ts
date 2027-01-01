/**
 * The staged scenes for the App Store screenshots and the README's
 * pictures (scripts/readme/readme-shots.spec.ts). App Store screenshots: the real client, staged into each scene in the
 * visual harness (tests/visual) and captured at the iPhone and iPad sizes
 * App Store Connect asks for (docs/app-store-screenshots.md). Battles are the real
 * server simulation, stepped tick by tick, so a run draws the same frames.
 *
 *   npx playwright test --config scripts/app-store/playwright.config.ts
 *
 * Raw captures go to app-store-screenshots/raw/<device>/, and the framed
 * ones, with their captions, to app-store-screenshots/<device>/: those are
 * the files to upload.
 */
import { expect, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openLobby,
  openPlaza,
  openPlayPanel,
  pushUntilBattle,
  settle,
} from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { RAID } from "./raid-choice";

/**
 * The display sizes, landscape (the game is landscape only). App Store
 * Connect requires "iPhone with Dynamic Island (medium display)", and the
 * large display keeps Pro Max screenshots sharp rather than scaled up.
 * Both are 3x screens; insets keep the game clear of the Dynamic Island
 * and the home bar, as on the phone.
 *
 * The app runs on iPad too, so App Store Connect also requires the 13" iPad
 * display. That set is the game's own iPad layout, not the phone's scaled
 * up: the browser is an iPad in the app (iPadOS's web view says it is a Mac
 * with five touch points, as tests/visual/ipad-app-screens.spec.ts does), at
 * the iPad Pro 13" (M4) size, 1376 x 1032 points at 2x. Face ID iPads have
 * no notch: only the home bar's 20 points at the bottom.
 */
export type Device = {
  name: string;
  viewport: { width: number; height: number };
  scale: 2 | 3;
  ipad?: boolean;
  inset: { left: number; right: number; bottom: number; top: number };
};
export const DEVICES: readonly Device[] = [
  // iPhone 16 / 17 Pro: 874 x 402 points, 2622 x 1206 pixels.
  {
    name: "iphone-medium",
    viewport: { width: 874, height: 402 },
    scale: 3,
    inset: { left: 62, right: 62, bottom: 20, top: 0 },
  },
  // iPhone 16 / 17 Pro Max: 956 x 440 points, 2868 x 1320 pixels.
  {
    name: "iphone-large",
    viewport: { width: 956, height: 440 },
    scale: 3,
    inset: { left: 62, right: 62, bottom: 20, top: 0 },
  },
  // iPad Pro 13" (M4 and later): 1376 x 1032 points, 2752 x 2064 pixels.
  {
    name: "ipad-13",
    viewport: { width: 1376, height: 1032 },
    scale: 2,
    ipad: true,
    inset: { left: 0, right: 0, bottom: 20, top: 0 },
  },
];
/**
 * The safe-area insets `phone()` applies: each device's own, set before its
 * scenes (the README's shots set smaller ones).
 */
export const INSET = { ...DEVICES[0].inset };
/** iPadOS's web view, as Safari on iPad: a Mac that has touch. */
export const IPAD_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
/** A time zone where it is now about midday (the Plaza lights by the clock). */
export function middayZone() {
  let offset = (12 - new Date().getUTCHours() + 24) % 24;
  if (offset > 12) offset -= 24;
  // Etc/GMT signs are inverted: Etc/GMT-9 is UTC+9.
  return offset >= 0 ? `Etc/GMT-${offset}` : `Etc/GMT+${-offset}`;
}

/**
 * The player in every shot: "Blaze", with Pyranda as their fighter (the
 * harness's account is "tester" with Voltkit). Before the page loads.
 */
export async function player(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__accountPatch = { displayName: "Blaze" };
    w.__savedFighter = "pyranda";
  });
}

export async function phone(page: Page) {
  await page.evaluate((inset) => {
    for (const [key, value] of Object.entries(inset))
      document.documentElement.style.setProperty(`--safe-${key}`, `${value}px`);
  }, INSET);
}

/**
 * A live match the page runs itself: `setup` builds the arena (in the page,
 * from /rooms.ts) and returns its fighters; then `play` steps it a tick at a
 * time with the inputs `plan` gives each fighter, drawing every other tick.
 */
async function startMatch(
  page: Page,
  room: [kind: "pvp" | "raid", options: Record<string, unknown>],
) {
  await page.evaluate((args) => (window as any).__room(...args), room);
  await openPlayPanel(page);
  // Create room lives in the Lobby's mode menu now; its drawer button stays
  // hidden and is pressed directly, as the visual tests do (helpers.ts).
  await createRoom(page);
  await pushUntilBattle(page);
}
export async function play(page: Page, ticks: number) {
  await page.evaluate(async (ticks) => {
    const w = window as any;
    const { a, m, inputs } = w.__shot;
    // The App Store set dresses some fighters (screenshots.spec.ts).
    for (const p of a.players) {
      const skin = w.__looks?.[p.character];
      if (skin) p.championLooks = { [p.character]: { skin, stage: 3 } };
    }
    for (let t = 0; t < ticks; t++) {
      w.__shot.tick++;
      for (const [i, p] of a.players.entries()) {
        let input = inputs(p, i, w.__shot.tick);
        // The App Store set's big moment: the skills it asks for, at their
        // ticks; its ultimate (slot 3) for a fighter with no slot named.
        const cast =
          input &&
          w.__shot.final &&
          (w.__casts ?? []).find(
            ([j, t]: number[]) => j === i && t === w.__shot.tick,
          );
        if (cast) {
          const skill = cast[2] ?? 3;
          if (skill === 3) p.ult = 100;
          input = { ...input, skill };
        }
        if (input) a.submit(p, { ...m.blankInput(), seq: p.ack + 1, ...input });
      }
      w.__shot.keep?.();
      // The App Store set holds its fighters where nobody covers another.
      if (w.__hold)
        for (const [i, p] of a.players.entries()) [p.x, p.y] = w.__places[i];
      a.tick();
      if (t % 2) continue;
      w.__snap = m.packSnapshot(a.snapshot());
      w.__push();
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
    }
  }, ticks);
}

type Clip = { x: number; y: number; width: number; height: number };
/** A screenshot: its file name, the caption it is framed with, and how to stage it. */
export type Scene = {
  name: string;
  caption: string;
  capture: (page: Page) => Promise<void>;
  /** The part of the screen to keep, in points; the whole screen without it. */
  crop?: (page: Page) => Promise<Clip>;
};

/** How long the Plaza gets to settle, in s: a busy machine draws it slowly. */
const CALM_WITHIN = 90;

export const SCENES: Scene[] = [
  {
    // A four-player raid on Emberwing in the air, its warnings on the floor.
    name: "raid",
    caption: "Battle giant raid bosses together",
    async capture(page) {
      await openHub(page);
      await phone(page);
      await startMatch(page, ["raid", { boss: RAID.boss }]);
      await page.evaluate(async (boss) => {
        const w = window as any;
        const m = await import("/rooms.ts");
        // The App Store set can swap the cast (screenshots.spec.ts).
        const pick = (id: string): string => (w.__cast ?? {})[id] ?? id;
        const a: any = m.createRaidArena("RAID42", boss);
        a.serial = (w.__arena?.serial ?? 0) + 5000;
        a.add("me", "Blaze", pick("pyranda"));
        a.add("p2", "Frost", pick("glacelle"));
        a.add("p3", "Moss", pick("pangrove"));
        a.add("p4", "Hoot", pick("mystowl"));
        a.configure(1);
        a.start();
        a.phase = "playing";
        a.raid.gilded = false;
        a.nextAttack = 1e6;
        if (boss === "emberwing") a.takeoff();
        // Some way into the fight, still in its first phase.
        a.boss().hp *= 0.72;
        a.raid.elapsed = 64;
        const heroes = a.heroes();
        const spots = [
          [620, 560],
          [980, 560],
          [560, 330],
          [1040, 330],
        ];
        for (const [i, h] of heroes.entries()) [h.x, h.y] = spots[i];
        // The App Store set: spots round the boss (offsets from it), clear
        // of it, so no name sits on it; keep() holds them there.
        if (w.__spots) {
          const b = a.boss();
          for (const [i, h] of heroes.entries())
            [h.x, h.y] = [b.x + w.__spots[i][0], b.y + w.__spots[i][1]];
        }
        const full = heroes.map((h: any) => h.hp);
        w.__arena = a;
        w.__shot = {
          a,
          m,
          tick: 0,
          pin: null as number[] | null,
          keep() {
            for (const [i, h] of heroes.entries())
              h.hp = Math.max(h.hp, full[i] * (0.55 + 0.1 * i));
            // The App Store set: the boss holds its spot, clear of the squad.
            if (w.__spots) {
              const b = a.boss();
              this.pin ??= [b.x, b.y];
              [b.x, b.y] = this.pin;
              for (const [i, h] of heroes.entries())
                [h.x, h.y] = [b.x + w.__spots[i][0], b.y + w.__spots[i][1]];
            }
          },
          inputs(p: any, i: number, tick: number) {
            const boss = a.boss();
            if (p === boss) return null;
            return {
              aimX: boss.x,
              aimY: boss.y,
              basic: true,
              skill: tick === 3 + i * 3 ? 0 : -1,
            };
          },
        };
      }, RAID.boss);
      await play(page, 90);
      await page.evaluate((attack) => {
        const w = window as any;
        w.__shot.tick = 0;
        w.__shot.final = true;
        w.__shot.a.startAttack(attack, w.__shot.a.heroes()[0]);
      }, RAID.attack);
      await play(page, RAID.ticks);
    },
  },
  {
    // Fire against ice, as on the app icon: Pyranda and Glacelle in Lily Marsh.
    name: "duel",
    caption: "Real-time creature duels",
    async capture(page) {
      await openHub(page);
      await phone(page);
      await startMatch(page, ["pvp", { mode: "duel", phase: "playing" }]);
      await page.evaluate(async () => {
        const w = window as any;
        const m = await import("/rooms.ts");
        // The App Store set can swap the cast (screenshots.spec.ts).
        const pick = (id: string): string => (w.__cast ?? {})[id] ?? id;
        const a = new m.Arena("PVP123", "duel");
        // Carry on the event numbering, or the client skips the casts.
        a.serial = (w.__arena?.serial ?? 0) + 5000;
        // The App Store set picks its court (screenshots.spec.ts).
        a.arenaId = w.__court ?? "tide-pools";
        a.add("me", "Blaze", pick("pyranda"));
        a.add("p2", "Frost", pick("glacelle"));
        a.start();
        a.phase = "playing";
        const [me, foe] = a.players;
        [[me.x, me.y], [foe.x, foe.y]] = w.__places ?? [
          [640, 480],
          [880, 440],
        ];
        const full = [me.hp, foe.hp];
        w.__arena = a;
        w.__shot = {
          a,
          m,
          tick: 0,
          keep() {
            a.deadline = a.time + 84; // the round clock reads 1:24
            me.hp = Math.max(me.hp, full[0] * 0.62);
            foe.hp = Math.max(foe.hp, full[1] * 0.38);
            me.ult = Math.max(me.ult, 72);
          },
          inputs(p: any, i: number, tick: number) {
            const other = a.players[1 - i];
            const skill =
              i === 0
                ? tick === 1
                  ? 1
                  : -1
                : tick === 5
                  ? 0
                  : tick === 8
                    ? 1
                    : -1;
            return { aimX: other.x, aimY: other.y, skill };
          },
        };
      });
      await play(page, 90); // the fighters' art settles
      await page.evaluate(() => {
        const shot = (window as any).__shot;
        shot.tick = 0;
        shot.final = true;
      });
      await play(page, 9);
    },
  },
  {
    // The roster: every creature, by element.
    name: "roster",
    caption: "18 creatures, 9 elements",
    async capture(page) {
      await openLobby(page);
      await phone(page);
      await page.click('.lobby-rail [data-lobby-action="fighters"]');
      await expect(page.locator("[data-roster-card]").first()).toBeVisible();
      await page.click('[data-roster-card="glacelle"]');
      // Picking scrolls the grid; show it from its first row.
      await page.evaluate(() => {
        let el = document.querySelector("[data-roster-card]")?.parentElement;
        while (el && el.scrollHeight <= el.clientHeight) el = el.parentElement;
        if (el) el.scrollTop = 0;
      });
      await page.waitForTimeout(1500);
    },
  },
  {
    // 2v2: four fighters, two teams.
    name: "teams",
    caption: "2v2 team battles",
    async capture(page) {
      await openHub(page);
      await phone(page);
      await startMatch(page, ["pvp", { mode: "teams", phase: "playing" }]);
      await page.evaluate(async () => {
        const w = window as any;
        const m = await import("/rooms.ts");
        // The App Store set can swap the cast (screenshots.spec.ts).
        const pick = (id: string): string => (w.__cast ?? {})[id] ?? id;
        const a = new m.Arena("PVP123", "teams");
        a.serial = (w.__arena?.serial ?? 0) + 5000;
        // The App Store set picks its court (screenshots.spec.ts).
        a.arenaId = w.__court ?? "shifting-ruins";
        a.add("me", "Blaze", pick("pyranda"));
        a.add("p2", "Moss", pick("pangrove"));
        a.add("p3", "Frost", pick("glacelle"));
        a.add("p4", "Hoot", pick("mystowl"));
        a.start();
        a.phase = "playing";
        const ps = a.players;
        // The README stands them clear of the HUD and each other.
        const spots = w.__places ?? [
          [640, 560],
          [680, 440],
          [860, 550],
          [900, 430],
        ];
        for (const [i, p] of ps.entries()) [p.x, p.y] = spots[i];
        const full = ps.map((p: any) => p.hp);
        w.__arena = a;
        w.__shot = {
          a,
          m,
          tick: 0,
          keep() {
            a.deadline = a.time + 71;
            const share = [0.7, 0.5, 0.45, 0.8];
            for (const [i, p] of ps.entries())
              p.hp = Math.max(p.hp, full[i] * share[i]);
          },
          inputs(p: any, i: number, tick: number) {
            const foe = ps.find((o: any) => o.team !== p.team)!;
            // Blaze's ultimate (skill slot 3, on a full meter); the others cast.
            if (i === 0 && tick === 1) p.ult = 100;
            const skill =
              i === 0 ? (tick === 1 ? 3 : -1) : tick === 1 + i ? i % 2 : -1;
            return { aimX: foe.x, aimY: foe.y, skill };
          },
        };
      });
      await play(page, 90);
      await page.evaluate(() => {
        const shot = (window as any).__shot;
        shot.tick = 0;
        shot.final = true;
      });
      // Until the first burr splits open.
      await play(page, 24);
    },
  },
  {
    // Free-for-all: four fighters, everyone against everyone.
    name: "ffa",
    caption: "Four-way free-for-all",
    async capture(page) {
      await openHub(page);
      await phone(page);
      await startMatch(page, ["pvp", { mode: "ffa", phase: "playing" }]);
      await page.evaluate(async () => {
        const w = window as any;
        const m = await import("/rooms.ts");
        // The App Store set can swap the cast (screenshots.spec.ts).
        const pick = (id: string): string => (w.__cast ?? {})[id] ?? id;
        const a = new m.Arena("PVP123", "ffa");
        a.serial = (w.__arena?.serial ?? 0) + 5000;
        a.arenaId = "ember-forge";
        a.add("me", "Blaze", pick("pyranda"));
        a.add("p2", "Zap", pick("coilemur"));
        a.add("p3", "Ink", pick("shadopus"));
        a.add("p4", "Sunny", pick("sunbara"));
        a.start();
        a.phase = "playing";
        const ps = a.players;
        // The README stands them clear of the HUD and each other.
        const spots = w.__places ?? [
          [620, 540],
          [880, 560],
          [660, 400],
          [900, 420],
        ];
        for (const [i, p] of ps.entries()) [p.x, p.y] = spots[i];
        const full = ps.map((p: any) => p.hp);
        w.__arena = a;
        w.__shot = {
          a,
          m,
          tick: 0,
          keep() {
            a.deadline = a.time + 58;
            const share = [0.75, 0.4, 0.55, 0.65];
            for (const [i, p] of ps.entries())
              p.hp = Math.max(p.hp, full[i] * share[i]);
          },
          inputs(p: any, i: number, tick: number) {
            // Each fighter aims at the next one round the ring.
            const foe = ps[(i + 1) % ps.length];
            const skill = tick === 1 + 2 * i ? (i % 2) + 1 : -1;
            return { aimX: foe.x, aimY: foe.y, skill };
          },
        };
      });
      await play(page, 90);
      await page.evaluate(() => {
        const shot = (window as any).__shot;
        shot.tick = 0;
        shot.final = true;
      });
      await play(page, 12);
    },
  },
  {
    // The Plaza at midday.
    name: "plaza",
    caption: "Hang out in the Plaza",
    async capture(page) {
      await openPlaza(page);
      await phone(page);
      // The App Store set places townsfolk by name, at [dx, dy] world units
      // from the player, so every run frames the same Plaza and nobody
      // stands under the game's own banner or a sticker
      // (screenshots.spec.ts MOMENTS); everyone else stands still where
      // they are.
      // The player moved [dx, dy] world units from where it arrived, on
      // the devices the shot names (MOMENTS.plaza.__standAt), so the
      // camera frames the Plaza round the shot's words.
      const moved = await page.evaluate(() => {
        const w = window as any;
        const by: [number, number] | undefined = w.__standAt?.[w.__device];
        if (!by) return false;
        const me = w.__plazaWorld.bodyOf("local");
        me.x += by[0];
        me.y += by[1];
        w.__plaza.place({ x: me.x, y: me.y });
        return true;
      });
      if (moved) await page.waitForTimeout(1500);
      await page.evaluate(() => {
        const w = window as any;
        if (!w.__folkSpots) return;
        // This device's own spots over the shared ones (its camera frames a
        // different patch of the Plaza: __standAt).
        const spots: Record<string, [number, number]> = (w.__folkSpots = {
          ...w.__folkSpots,
          ...w.__folkSpotsOn?.[w.__device],
        });
        const me = w.__plazaWorld.bodyOf("local");
        for (const o of w.__plazaWorld.copies.get(1)?.folk ?? []) {
          const at = spots[o.profile?.name];
          if (at) {
            o.body.x = me.x + at[0];
            o.body.y = me.y + at[1];
          }
          o.tx = null;
          o.wait = 600;
        }
        // The corgi goes to its spot on the devices that give one
        // (MOMENTS.plaza.__petSpot) and stays there: it can wedge itself
        // against a townsperson, or sit under a HUD button.
        const pet: [number, number] | undefined = w.__petSpot?.[w.__device];
        if (pet) {
          w.__petAt = [me.x + pet[0], me.y + pet[1]];
          w.__plaza.sendPet(...w.__petAt, ...w.__petAt);
        }
        // The pitch bots stand still too: their goals flash on the pitch
        // and post to the feed.
        w.__plazaWorld.botStick = () => ({ x: 0, y: 0 });
      });
      // The browser walks a townsperson over to a new spot it hears of,
      // rather than jumping: wait until it draws each one where it stands.
      await page.waitForFunction(
        () => {
          const w = window as any;
          const spots = w.__folkSpots;
          if (!spots) return true;
          const drawn = [...(w.__plaza?.others?.values() ?? [])];
          return (
            (w.__plazaWorld.copies.get(1)?.folk ?? [])
              // (A spot past the server's view, PLAZA.view, is never drawn.)
              .filter((o: any) => spots[o.profile?.name]?.[1] > -580)
              .every((o: any) =>
                drawn.some(
                  (b: any) =>
                    b.name === o.profile.name &&
                    Math.hypot(b.x - o.body.x, b.y - o.body.y) < 3,
                ),
              )
          );
        },
        undefined,
        { timeout: 20_000, polling: 250 },
      );
      // Then a calm moment: every pigeon on the ground and clear of the
      // people (one walks or flutters over a head otherwise), the corgi
      // clear of them too, and no
      // emote bubble halfway in or out (plaza-scene.ts, the bubble's fade).
      let blockers: string[] = [];
      for (const until = Date.now() + CALM_WITHIN * 1000; Date.now() < until;) {
        blockers = await page.evaluate(() => {
          const w = window as any;
          const d = w.__plaza;
          // The corgi kept on its spot (it trots off again otherwise).
          if (w.__petAt) d.sendPet(...w.__petAt, ...w.__petAt);
          const people = [d.P, ...d.others.values()];
          const out: string[] = [];
          const animals = d.animals();
          animals.pigeons.forEach((b: any, i: number) => {
            if (b.fly) out.push(`pigeon ${i} flying`);
            // Clear of each person, from the feet up past the name tag.
            for (const o of people)
              if (
                Math.abs(b.x - o.x) <= 70 &&
                b.y > o.y - 130 &&
                b.y < o.y + 50
              )
                out.push(`pigeon ${i} by ${o.name}`);
          });
          // The corgi too: it trots round the square on its own.
          for (const o of people)
            if (Math.hypot(animals.pet.x - o.x, animals.pet.y - o.y) <= 70)
              out.push(`the corgi by ${o.name}`);
          for (const o of people)
            // (The bubble fades in over its first 0.15 s and out over its
            // last 0.3 s; at or under 0 it is gone.)
            if (o.emoteT > 0 && (o.emoteT < 0.35 || o.emoteT > 2.4))
              out.push(`${o.name}'s emote fading`);
          // The feed (a goal, a lap) and the event banner come and go.
          if (document.querySelector("#pz-feed > *")) out.push("a feed line");
          if (document.querySelector("#pz-banner.on")) out.push("the banner");
          return out;
        });
        if (!blockers.length) break;
        await page.waitForTimeout(100);
      }
      if (blockers.length)
        throw new Error(
          `plaza: no calm moment in ${CALM_WITHIN} s (${blockers.join(", ")})`,
        );
    },
  },
];

/*
 * Scenes beyond SCENES, shared by the App Store set and the README
 * (scripts/readme/readme-shots.spec.ts).
 */
/**
 * The Spire: floor 50, the Ascendant Prismell at the top of zone 5 (the Sun
 * Atrium), a real Spire room run on the page (harness/rooms.ts), a few
 * seconds into the fight with a teammate.
 */
export const spire: Scene = {
  name: "spire",
  caption: "",
  async capture(page) {
    await openLobby(page);
    await phone(page);
    await page.evaluate(
      (floor) =>
        (window as any).__room("spire", { stage: "playing", floor, seats: 2 }),
      Number(process.env.SPIRE_FLOOR ?? 50),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate(() => {
      const w = window as any;
      // The player in every shot (the harness's climber is "tester").
      w.__spireArena.players.find((p: any) => p.id === "me").name = "Blaze";
      // The App Store set: who climbs, and what they wear.
      for (const [i, id] of (w.__climbers ?? []).entries()) {
        const p = w.__spireArena.heroes()[i];
        p.character = id;
        p.championLooks = { [id]: { skin: w.__looks[id], stage: 3 } };
      }
      // The App Store set: a fight under way, not its first seconds.
      if (w.__underWay) {
        w.__spireArena.boss().hp *= w.__underWay.bossHp;
        w.__spireArena.raid.elapsed = w.__underWay.seconds;
      }
    });
    for (let i = 0; i < 4; i++)
      await page.evaluate(() => (window as any).__spireStep(0.4));
    // The App Store set: every climber's ultimate at the boss.
    if (await page.evaluate(() => !!(window as any).__spireUlts))
      await spireUltimates(page);
    await page.waitForTimeout(800);
  },
};
/**
 * Every climber in the Spire casts its ultimate at the boss; `step` then
 * runs the room that many seconds (the App Store screenshot lets it land).
 */
export async function spireUltimates(page: Page, step = 0.1) {
  await page.evaluate(async (step) => {
    const w = window as any;
    const m = await import("/rooms.ts");
    const a = w.__spireArena;
    const boss = a.players.find((p: any) => p.raidBoss);
    for (const p of a.heroes()) {
      p.ult = 100;
      a.submit(p, {
        ...m.blankInput(),
        seq: p.ack + 1,
        aimX: boss?.x ?? p.x,
        aimY: boss?.y ?? p.y,
        skill: 3,
      });
    }
    if (step) w.__spireStep(step);
  }, step);
}
/** The Shop: Pyranda's Legendary Cinder Medic on the stage, in a gold halo. */
export const shop: Scene = {
  name: "shop",
  caption: "",
  async capture(page) {
    await shopServer(page, { balance: 6240, cost: 500 });
    await openLobby(page);
    await phone(page);
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await expect(page.locator(".fit-room")).toBeVisible();
    await page.click('[data-ui-section="skins"]');
    const tile = page.locator(
      '.fit-room [data-ui-item="pyranda-nova-vanguard"]',
    );
    await tile.click();
    // The chosen tile's row at the top of the grid, whole: a click scrolls
    // it only just into view, where the action bar covers its foot (and
    // the catalogue's order moves it as skins are added).
    await tile.evaluate((e) => e.scrollIntoView({ block: "start" }));
    await expect(page.locator(".fit-stage .shop-live-stage")).toHaveClass(
      /is-ready/,
    );
    await settle(page);
    await page.waitForTimeout(1500);
  },
};
/** The Shop's Pets tab: the crowned Quillpup on the stage, its power awake. */
export const pets: Scene = {
  name: "pets",
  caption: "",
  async capture(page) {
    await shopServer(page, {
      balance: 6240,
      pets: {
        pets: {
          quillpup: {
            adopted: true,
            trialUsed: true,
            powerUntil: new Date(Date.now() + 6 * 86_400_000).toISOString(),
          },
        },
        skins: ["pet-quillpup-cometking"],
        active: "quillpup",
        wearing: { quillpup: "pet-quillpup-cometking" },
      },
    });
    await openLobby(page);
    await phone(page);
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await expect(page.locator(".fit-room")).toBeVisible();
    await page.click('[data-ui-section="pets"]');
    await page.click('[data-pet-species="quillpup"]');
    await page.click('.pet-grid [data-pet-skin="pet-quillpup-cometking"]');
    await settle(page);
    await page.waitForTimeout(1500);
  },
};
