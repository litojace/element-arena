import { expect, type Browser, type Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openPlayPanel,
  pushUntilBattle,
} from "./helpers";
import { pauseClock } from "./paused-clock";

/**
 * A fight that goes the same way every time, on a phone's screen: seeded
 * chance, scripted fighters who circle, attack without a pause and cast each
 * skill in turn, and never fall. For setting two builds side by side
 * (scripts/perf/battle-pace) and for budgets that must not depend on luck.
 */
export interface ReplayedFight {
  mode: "duel" | "teams" | "ffa" | "raid";
  /** The raid's boss, by id (its own court; `court` is not read). */
  boss?: string;
  court: string;
  /** Your champion first; in 2v2, yours and your partner's, then theirs. */
  heroes: string[];
  level: "low" | "medium" | "high";
  /** What you wear: an aura's, a skin's and a pet skin's ids. */
  wears?: { aura?: string; skin?: string; pet?: string };
  /** Everybody wears it (a skin in their own champion's version). */
  allWear?: boolean;
  /** Nobody moves or attacks. */
  still?: boolean;
  /** How far apart the pairs start (330: all on screen). */
  apart?: number;
  /** The room says these bots are at the other end. */
  vsBot?: "easy" | "normal" | "hard";
  /** Knocked out from the start, by place in `heroes`; one a team at most. */
  down?: number[];
}

/** Four of them make a 2v2 or a free-for-all, the first two a duel. */
export const REPLAY_HEROES = {
  duel: ["pyranda", "terradon"],
  teams: ["pyranda", "mystowl", "astrabun", "pangrove"],
  ffa: ["pyranda", "mystowl", "astrabun", "pangrove"],
  raid: ["pyranda", "mystowl", "astrabun", "pangrove"],
};

/** A screen a replayed fight is shown on (CSS px), `touch`: a phone's. */
export interface ReplayScreen {
  width: number;
  height: number;
  density: number;
  touch: boolean;
}
const ANDROID_PHONE: ReplayScreen = {
  width: 965,
  height: 434,
  density: 2.81,
  touch: true,
};

/**
 * A 6.7-inch Android phone's browser (965x434 at 2.81) unless told another
 * `screen`, its chance seeded. `perf` shows the battle's own numbers over it,
 * and lets a test read them.
 */
export async function replayPage(
  browser: Browser,
  level: ReplayedFight["level"],
  { perf = false, screen = ANDROID_PHONE } = {},
) {
  const context = await browser.newContext({
    viewport: { width: screen.width, height: screen.height },
    deviceScaleFactor: screen.density,
    isMobile: screen.touch,
    hasTouch: screen.touch,
    ...(screen.touch && {
      userAgent:
        "Mozilla/5.0 (Linux; Android 15; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
    }),
  });
  await context.addInitScript(
    ({ level, perf }) => {
      const w = window as any;
      // The real clock, for timing on a page whose clock is stopped.
      w.__now ??= performance.now.bind(performance);
      let s = 0x5eed;
      Math.random = () => {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      w.__reseed = (n: number) => (s = n);
      if (perf) localStorage.setItem("ea-perf", "1");
      // Medium is only ever Auto's choice: let it have learned it.
      if (level === "medium") {
        w.__graphicsAuto = true;
        localStorage.setItem("ea-battle-learned", "2");
        localStorage.setItem("ea-battle-quality", "medium");
        localStorage.setItem(
          "ea-battle-ceiling",
          JSON.stringify({ level: "medium", at: Date.now() }),
        );
      } else localStorage.setItem("ea-graphics", level);
    },
    { level, perf },
  );
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log("[page error] " + e.message));
  await exposeBattleGame(page, "__battle");
  return page;
}

/**
 * From the Lobby into the fight; then `__tick()` plays one server tick
 * (`__next()` works one out and hands back its snapshot, unsent), and
 * `__fought` says what the fight was: the same on two builds, or they were not
 * given the same fight.
 */
export async function startFight(page: Page, fight: ReplayedFight) {
  await page.evaluate(
    (c) =>
      c.mode === "raid"
        ? (window as any).__room("raid", { boss: c.boss })
        : (window as any).__room("pvp", {
            mode: c.mode,
            phase: "playing",
            arena: c.court,
          }),
    fight,
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate(
    async (c) => {
      const w = window as any,
        m = await import("/rooms.ts" as string);
      /** Runs a part of the server with its chance seeded, crypto's too. */
      const seeded = <T>(seed: number, run: () => T): T => {
        const visual = Math.random,
          bytes = crypto.getRandomValues;
        let s = seed;
        const roll = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0);
        Math.random = () => roll() / 4294967296;
        crypto.getRandomValues = ((into: any) => {
          for (let i = 0; i < into.length; i++) into[i] = roll();
          return into;
        }) as typeof crypto.getRandomValues;
        try {
          return run();
        } finally {
          Math.random = visual;
          crypto.getRandomValues = bytes;
        }
      };
      const raid = c.mode === "raid",
        a = seeded(0x51a7, () => {
          const a = raid
            ? m.createRaidArena("RAID42", c.boss)
            : new m.Arena("PVP123", c.mode);
          a.serial = w.__arena?.serial ?? w.__raidArena?.serial ?? 0;
          c.heroes.forEach((h: string, i: number) =>
            a.add(i ? `p${i + 1}` : "me", `Player ${i + 1}`, h),
          );
          if (raid) a.configure(1);
          a.start();
          if (!raid) a.arenaId = c.court;
          return a;
        }),
        people = a.players.filter((p: any) => !p.raidBoss);
      // A match's countdown, until its effects are rehearsed (rehearsed).
      a.phase = "countdown";
      a.deadline = a.time + 1e6;
      w.__wear = (p: any, { aura, skin, pet }: any) => {
        p.raidLook = aura && { aura };
        p.championLooks = skin && {
          [p.character]: {
            skin: p.character + skin.slice(skin.indexOf("-")),
            stage: 3,
          },
        };
        p.pet = pet && { species: pet.split("-")[1], skin: pet, power: false };
      };
      // A raid's fighters start round the boss's feet, so it is on the screen.
      const lair = a.players.find((p: any) => p.raidBoss),
        from = lair
          ? { x: lair.x - c.apart / 2, y: lair.y + 90 }
          : { x: 700, y: 420 };
      people.forEach((p: any, i: number) => {
        p.x = from.x + (i % 2) * c.apart;
        p.y = from.y + Math.floor(i / 2) * 170;
        if (c.mode === "teams") p.team = i < 2 ? 0 : 1;
        if (!i || c.allWear) w.__wear(p, c.wears);
      });
      w.__arena = a;
      w.__pack = () => m.packSnapshot(a.snapshot());
      let tick = 0,
        seen = a.serial;
      const fought = (w.__fought = {
        ticks: 0,
        /** One number for where everybody was and what happened, every tick. */
        print: 0x811c9dc5,
        /** How many of each event: casts, hits... */
        events: {} as Record<string, number>,
      });
      const note = (words: string) => {
        for (let i = 0; i < words.length; i++)
          fought.print =
            Math.imul(fought.print ^ words.charCodeAt(i), 0x01000193) >>> 0;
      };
      const orders = () => {
        const boss = a.players.find((p: any) => p.raidBoss);
        if (boss) boss.hp = Math.max(boss.hp, 1000);
        people.forEach((p: any, i: number) => {
          if (c.down.includes(i)) return void (p.hp = 0);
          p.hp = Math.max(p.hp, 500);
          p.ult = 100;
          if (p.lives) p.lives = 9;
          const n = people.length,
            foe = boss ?? people[(i + (n === 2 ? 1 : 2)) % n];
          a.submit(p, {
            ...m.blankInput(),
            seq: p.ack + 1,
            dx: c.still ? 0 : Math.cos(tick / 20 + i),
            dy: c.still ? 0 : Math.sin(tick / 20 + i),
            aimX: foe.x,
            aimY: foe.y,
            basic: !c.still,
            skill:
              !c.still && (tick + i * 11) % 60 === 0
                ? ((tick / 60 + i) | 0) % 4
                : -1,
          });
        });
      };
      w.__next = () => {
        tick++;
        seeded(0x51a7 + tick * 7919, () => {
          orders();
          a.tick();
        });
        const snap = a.snapshot();
        fought.ticks = tick;
        for (const p of snap.players)
          note(`${p.id} ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${p.hp | 0};`);
        for (const e of snap.events)
          if (e.id > seen) {
            seen = e.id;
            fought.events[e.kind] = (fought.events[e.kind] ?? 0) + 1;
            note(e.kind);
          }
        return structuredClone(
          m.packSnapshot({ ...snap, vsBot: c.vsBot ?? null }),
        );
      };
      w.__tick = () => {
        w.__snap = w.__next();
        w.__push();
      };
    },
    {
      ...fight,
      apart: fight.apart ?? 330,
      wears: fight.wears ?? {},
      down: fight.down ?? [],
      boss: fight.boss ?? "emberwing",
    },
  );
  await rehearsed(page);
  await page.evaluate(() => {
    (window as any).__arena.phase = "playing";
  });
}

/**
 * Holds the countdown until the match has played its moves once, unseen, as
 * its loading screen does (docs/match-preload.md, "Effects are rehearsed").
 * Without it the fight pays for each move's first time as it is counted.
 */
async function rehearsed(page: Page) {
  const show = () =>
    page.evaluate(() => {
      const w = window as any,
        { rehearsal } = w.__battle.scene.getScene("arena");
      w.__snap = w.__pack();
      w.__push();
      // An older build has none.
      return !rehearsal || (!rehearsal.waiting.length && !rehearsal.on);
    });
  await show();
  // Its frames ask who is still to play; the art comes in meanwhile.
  await page.waitForTimeout(1500);
  await expect
    .poll(show, { message: "the match's effects rehearsed", timeout: 90_000 })
    .toBe(true);
}

/** On a page with `page.clock.install()`: plays `ticks` ticks, two frames each. */
export async function stepFight(page: Page, ticks: number) {
  for (let k = 0; k < ticks; k++) {
    await page.evaluate(() => (window as any).__tick());
    await page.clock.runFor(34);
  }
}
/**
 * The same on a machine that draws one frame in `perFrame` ticks (30 a
 * second). Sparks sent out frame by frame thin out there and drawn shapes do
 * not, so two builds can compare one way at 60 frames a second and another at 8.
 */
export async function stepSlowly(page: Page, ticks: number, perFrame: number) {
  for (let k = 0; k < ticks; k += perFrame) {
    await page.evaluate((n) => {
      for (let i = 0; i < n; i++) (window as any).__tick();
    }, perFrame);
    await page.clock.fastForward((perFrame * 1000) / 30);
  }
}

/**
 * Stops the clock, then plays the first moments while the looks' art loads.
 * In that order: a step on a clock still running beside real time overlaps the
 * clock's own, and with slow frames (CI's headless shell) that set the time
 * back by seconds, 16 s once, with the game's next frame left booked ahead.
 */
export async function settleFight(page: Page) {
  await pauseClock(page);
  const drawn = () =>
    page.evaluate(() => (window as any).__battle.loop.frame as number);
  const before = await drawn();
  for (let i = 0; i < 4; i++) {
    await stepFight(page, 6);
    await page.waitForTimeout(700);
  }
  if ((await drawn()) === before)
    throw new Error("settleFight: the game draws nothing on the paused clock");
  // Whatever loading took, the picture's chance starts from the same place.
  await page.evaluate(() => (window as any).__reseed(77));
}
