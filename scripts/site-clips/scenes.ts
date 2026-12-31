/**
 * The combat scenes, shared by the website's stills (scenes.spec.ts, the
 * court only) and Instagram's (scripts/instagram/battles.spec.ts, the whole
 * phone screen with its HUD and touch controls): the real client drawing
 * the real server simulation, stepped tick by tick, with every fighter
 * firing its ultimate within a few ticks of the others.
 */
import type { Page } from "@playwright/test";

/** Ticks captured after the first cast, one frame each. */
export const TICKS = 36;
/** The court only: no HUD, buttons or banners over the fight. */
export const CLEAN = `
  #hud, #mobile-controls, #abilities, .battle-footer, #arena-overlay,
  .map-label, .topbar, #practice-controls, #spectate, #toast,
  .stadium-crowd { display: none !important; }
`;

export type Fighter = [name: string, id: string, x: number, y: number];
type Spot = [x: number, y: number];
export type Scene = {
  name: string;
  room: [kind: "pvp" | "raid" | "spire", options: Record<string, unknown>];
  mode: "duel" | "teams" | "ffa" | "raid" | "spire";
  arena?: string;
  boss?: string;
  fighters: Fighter[];
  /** The raid boss fights back from the capture's start (the climbers then
   * only use basics, so nothing covers it). */
  bossAttack?: "any";
  /** Where the boss is kept: a spot for each of its bodies. */
  bossSpots?: Spot[];
  /** Frames to capture, and ticks between them (default TICKS, 1). */
  frames?: number;
  every?: number;
};

export const SCENES: Scene[] = [
  {
    name: "duels",
    room: ["pvp", { mode: "duel", phase: "playing" }],
    mode: "duel",
    arena: "classic",
    fighters: [
      ["Blaze", "halcyra", 640, 600],
      ["Frost", "coilemur", 860, 580],
    ],
  },
  {
    name: "teams",
    room: ["pvp", { mode: "teams", phase: "playing" }],
    mode: "teams",
    arena: "shifting-ruins",
    fighters: [
      ["Blaze", "voltkit", 620, 560],
      ["Moss", "cindrake", 660, 440],
      ["Frost", "tidefin", 880, 550],
      ["Hoot", "glacelle", 920, 430],
    ],
  },
  {
    name: "ffa",
    room: ["pvp", { mode: "ffa", phase: "playing" }],
    mode: "ffa",
    arena: "ember-forge",
    fighters: [
      ["Blaze", "pyranda", 620, 540],
      ["Zap", "lumoth", 880, 560],
      ["Ink", "shadopus", 660, 400],
      ["Sunny", "halcyra", 900, 420],
    ],
  },
  {
    name: "raids",
    room: ["raid", { boss: "emberwing" }],
    mode: "raid",
    boss: "emberwing",
    fighters: [
      ["Blaze", "voltkit", 620, 560],
      ["Frost", "glacelle", 980, 560],
      ["Moss", "cindrake", 560, 330],
      ["Hoot", "halcyra", 1040, 330],
    ],
  },
  {
    // A real Spire floor (the harness's SpireArena): two climbers and the
    // floor's Echoes, the Echoes moved in close.
    name: "spire",
    room: ["spire", { stage: "playing", floor: 9, seats: 2 }],
    mode: "spire",
    fighters: [
      ["Blaze", "voltkit", 380, 420],
      ["Kai", "cindrake", 420, 680],
    ],
  },
];

/**
 * The website's modes: SCENES, with the duel's player on open floor. From
 * where Instagram's scenes stand it, a planter hides it. (SCENES itself stays:
 * Instagram's and the PvP video's framings are measured on it.)
 */
export const WEBSITE_SCENES: Scene[] = SCENES.map((s) =>
  s.name === "duels"
    ? {
        ...s,
        fighters: [
          ["Blaze", "halcyra", 660, 490],
          ["Frost", "coilemur", 860, 580],
        ],
      }
    : s,
);

/**
 * One raid per boss, for the website's raid stage (owner, 4 Dec: "real,
 * higher-resolution pictures for the raids"), in the Raid Hub's order. Four
 * climbers round the boss, every ultimate going off. Kept apart from SCENES,
 * which Instagram's specs walk too.
 */
export const RAID_SCENES: Scene[] = [
  "grumblecrag",
  "tidewyrm",
  "gloomshade",
  "somnara",
  "prismatail",
  "emberwing",
  "storm-twins",
].map((boss) => ({
  name: `raid-${boss}`,
  room: ["raid", { boss }],
  mode: "raid",
  boss,
  fighters: [
    ["Blaze", "voltkit", 620, 560],
    ["Frost", "glacelle", 980, 560],
    ["Moss", "cindrake", 560, 330],
    ["Hoot", "halcyra", 1040, 330],
  ],
}));

/**
 * Where a boss is kept, for the picture. Snoozaku, a crescent, is itself from
 * in front and thin from the side: it stands above the court's middle, and
 * whoever it aims at is before it (BOSS_CLIMBERS). Lumiwick hovers high: it
 * stands above its climbers too, so its face and its marshmallow show. Prismell stands
 * between the upper two: no name lies over its sunglasses, and whoever it
 * aims at is beside or below it, so it never turns its back. The Storm Twins
 * chase the same climber, one over the other: kept side by side, both show.
 */
const BOSS_SPOTS: Record<string, Spot[]> = {
  gloomshade: [[800, 430]],
  somnara: [[800, 400]],
  emberwing: [[800, 410]],
  prismatail: [[810, 310]],
  "storm-twins": [
    [722, 420],
    [882, 420],
  ],
};

/**
 * Where the climbers stand, for a boss that has to look a certain way: all of
 * them before it, so it faces us whoever it aims at.
 */
const BOSS_CLIMBERS: Record<string, Scene["fighters"]> = {
  somnara: [
    ["Blaze", "voltkit", 600, 540],
    ["Frost", "glacelle", 1000, 540],
    ["Moss", "cindrake", 700, 650],
    ["Hoot", "halcyra", 900, 650],
  ],
  // It turns to whoever it aims at: all before it, so its face and its pot show.
  gloomshade: [
    ["Blaze", "voltkit", 590, 560],
    ["Frost", "glacelle", 1010, 560],
    ["Moss", "cindrake", 700, 670],
    ["Hoot", "halcyra", 900, 670],
  ],
  "storm-twins": [
    ["Blaze", "voltkit", 580, 510],
    ["Frost", "glacelle", 1020, 510],
    ["Moss", "cindrake", 690, 680],
    ["Hoot", "halcyra", 910, 680],
  ],
  // Clear of the braziers, whose fires hid them.
  emberwing: [
    ["Blaze", "voltkit", 545, 500],
    ["Frost", "glacelle", 1055, 500],
    ["Moss", "cindrake", 706, 655],
    ["Hoot", "halcyra", 894, 655],
  ],
  // The crab king's face is a small part of it beside its castle: all before it.
  tidewyrm: [
    ["Blaze", "voltkit", 580, 630],
    ["Frost", "glacelle", 1020, 630],
    ["Moss", "cindrake", 690, 730],
    ["Hoot", "halcyra", 910, 730],
  ],
};

/**
 * The raid bosses fighting back, for picking the raid stage's pictures
 * (owner, 4 Dec: "pictures where the boss shows clearly, using a big
 * skill"): the boss attacks on its own rhythm while the climbers use only
 * basics, followed for 12 seconds.
 */
export const BOSS_SKILL_SCENES: Scene[] = RAID_SCENES.map((r) => ({
  ...r,
  name: `boss-${r.boss}`,
  fighters: BOSS_CLIMBERS[r.boss!] ?? r.fighters,
  bossSpots: BOSS_SPOTS[r.boss!],
  bossAttack: "any",
  frames: 80,
  every: 3,
}));

export async function stage(page: Page, s: Scene) {
  await page.evaluate(async (s) => {
    const w = window as any;
    const m = await import("/rooms.ts");
    const spire = s.mode === "spire";
    const a: any = spire
      ? w.__spireArena
      : s.mode === "raid"
        ? m.createRaidArena("RAID42", s.boss)
        : new m.Arena("PVP123", s.mode);
    if (!spire) {
      // Carry on the event numbering, or the client skips the casts.
      a.serial = (w.__arena?.serial ?? 0) + 5000;
      if (s.arena) a.arenaId = s.arena;
      s.fighters.forEach(([name, id], i) =>
        a.add(i ? `p${i + 1}` : "me", name, id),
      );
      if (s.mode === "raid") a.configure(1);
      a.start();
      a.phase = "playing";
    }
    let heroes = a.players;
    const echoes = spire
      ? a.players.filter((e: any) => e.echo && e.hp > 0)
      : [];
    const echoSpots = [
      [900, 330],
      [1000, 540],
      [880, 760],
    ];
    if (spire) {
      heroes = a.heroes();
      // The harness's account is "tester": the same player name as the other scenes.
      heroes[0].name = s.fighters[0][0];
    }
    if (s.mode === "raid") {
      a.raid.gilded = false;
      a.nextAttack = 1e6;
      if (s.boss === "emberwing") a.takeoff();
      a.boss().hp *= 0.72;
      heroes = a.heroes();
    }
    heroes.forEach((h: any, i: number) => {
      h.x = s.fighters[i][2];
      h.y = s.fighters[i][3];
    });
    const full = heroes.map((h: any) => h.hp);
    const echoFull = echoes.map((e: any) => e.hp);
    w.__arena = a;
    w.__shot = {
      a,
      m,
      tick: 0,
      keep() {
        a.deadline = a.time + 80;
        // The boss's turn: it attacks on its own once the capture starts.
        if (s.bossAttack && !w.__shot.cast && w.__shot.tick >= 1) {
          w.__shot.cast = true;
          a.nextAttack = a.time + 0.2;
        }
        const bodies = a.raid.twins ? a.twins() : [a.boss()];
        s.bossSpots?.forEach(([x, y], i) => {
          if (bodies[i]) Object.assign(bodies[i], { x, y });
        });
        // Tidelotl dives as the fight warms up: keep it above the water, so
        // the picture shows the boss (the website's raid stage).
        if (s.boss === "tidewyrm") {
          a.raid.submerged = false;
          a.raid.warnings = a.raid.warnings.filter(
            (w: any) => w.kind !== "dive",
          );
        }
        heroes.forEach((h: any, i: number) => {
          h.hp = Math.max(h.hp, full[i] * 0.6);
        });
        echoes.forEach((e: any, i: number) => {
          e.hp = Math.max(e.hp, echoFull[i] * 0.5);
          if (echoSpots[i]) [e.x, e.y] = echoSpots[i];
        });
      },
      inputs(p: any, i: number, tick: number) {
        const hero = heroes.indexOf(p);
        if (hero < 0) return null; // the boss plays itself
        const foe = spire
          ? echoes[hero % echoes.length]
          : s.mode === "raid"
            ? a.boss()
            : s.mode === "teams"
              ? heroes.find((o: any) => o.team !== p.team)
              : heroes[(hero + 1) % heroes.length];
        // The boss's turn: the climbers only use basics.
        if (s.bossAttack)
          return { aimX: foe.x, aimY: foe.y, basic: tick > 0, skill: -1 };
        // Everyone's ultimate, two ticks apart, then a skill, basics between.
        if (tick === 1 + hero * 2) p.ult = 100;
        const skill =
          tick === 1 + hero * 2 ? 3 : tick === 12 + hero * 2 ? 0 : -1;
        return { aimX: foe.x, aimY: foe.y, basic: tick > 0, skill };
      },
    };
  }, s);
}

export async function step(page: Page, ticks: number, draw: boolean) {
  await page.evaluate(
    async ({ ticks, draw }) => {
      const w = window as any;
      const { a, m, inputs } = w.__shot;
      for (let t = 0; t < ticks; t++) {
        w.__shot.tick++;
        for (const [i, p] of a.players.entries()) {
          const input = inputs(p, i, w.__shot.tick);
          if (input)
            a.submit(p, { ...m.blankInput(), seq: p.ack + 1, ...input });
        }
        w.__shot.keep?.();
        a.tick();
      }
      if (!draw) return;
      w.__snap = m.packSnapshot(a.snapshot());
      w.__push();
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
    },
    { ticks, draw },
  );
}
