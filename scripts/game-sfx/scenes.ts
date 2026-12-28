/**
 * The scenes the game's other sounds are judged by, as dumps the recorder
 * films (scripts/pvp-video/record.spec.ts) and offline-game.ts plays the
 * sound of: the real simulation, one moment at a time.
 *
 *   npx tsx scripts/game-sfx/scenes.ts <scene> <out.json>
 *
 * Scenes: fight, teams, kitchen, busy, raid, raid-ultimate (whole fights) and
 * boss-scenes.ts's bosses, scenes-courts.ts's hazards and scenes-match.ts's rounds,
 * pick-ups and Spire floor.
 * `skills` in the dump names each scene with its start and end (s), as
 * kit-dump.ts does, so kit-clip.ts cuts and captions them. The warnings
 * (`warnings`) also say when each one starts and lands (warning-row.ts).
 */
import { writeFileSync } from "node:fs";
import {
  RULES,
  packSnapshot,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index";
import { BotBrain } from "../../apps/server/src/bot";
import { Arena } from "../../apps/server/src/simulation";
import { buildBattle, type Battle } from "../app-store/preview/battle-sim";
import { BOSS_SCENES } from "./boss-scenes";
import { COURT_SCENES } from "./scenes-courts";
import { MATCH_SCENES } from "./scenes-match";
import { RARE_SCENES } from "./scenes-rare";
import { DT, Stage, add, put, seeded } from "./stage";

function fight() {
  const arena = new Arena("SOUND-FIGHT", "duel") as any;
  arena.arenaId = "frostbite-lake";
  arena.serial = 100_000;
  const stage = new Stage(arena);
  const me = add(stage, "me", "pyranda"),
    rival = add(stage, "p2", "voltkit");
  const here = { x: 370, y: 400 },
    there = { x: 640, y: 400 };
  const stand = () => {
    put(me, here);
    put(rival, there);
  };
  arena.start();
  arena.nextOrb = Infinity;
  arena.acknowledgeInstructions("me");
  arena.acknowledgeInstructions("p2");
  stage.scene("go", "Countdown and Fight", () =>
    stage.until(() => arena.phase === "playing", 20),
  );
  const full = [me.hp, rival.hp];
  const hold = () => {
    stage.held.set(me, full[0]);
    stage.held.set(rival, full[1]);
    arena.deadline = arena.time + 90;
    stand();
  };
  const each = (n: number, seconds: number, act: () => void) => {
    for (let i = 0; i < n; i++) {
      act();
      stage.wait(seconds);
    }
  };
  hold();
  stage.scene("land", "Your hits land", () =>
    each(4, 0.75, () => stage.presses.set(me, { basic: true, aim: rival })),
  );
  hold();
  stage.scene("taken", "You are hit", () =>
    each(4, 0.75, () => stage.presses.set(rival, { basic: true, aim: me })),
  );
  hold();
  put(rival, { x: 1200, y: 700 });
  stage.scene("dash", "Dash", () =>
    each(3, 1.6, () => {
      (me as any).dashAt = 0;
      stage.presses.set(me, { dash: true, moveX: 1 });
    }),
  );
  hold();
  put(rival, { x: 1200, y: 700 });
  stage.scene("jump", "Jump and land", () =>
    each(3, 1.3, () => {
      (me as any).jumpAt = 0;
      stage.presses.set(me, { jump: true });
    }),
  );
  hold();
  me.ult = 0;
  stage.tick();
  stage.scene("ult", "Ultimate ready", () => {
    me.ult = RULES.ultMax;
    stage.wait(0.8);
  });
  const fall = (id: string, name: string, loser: Fighter, by: Fighter) => {
    hold();
    stage.held.delete(loser);
    stage.scene(id, name, () => {
      loser.hp = 1;
      stage.presses.set(by, { basic: true, aim: loser });
      stage.until(() => loser.hp <= 0, 3);
      stage.wait(0.8);
    });
  };
  fall("ko-yours", "You knock them out", rival, me);
  // The next round, not filmed: the break and its countdown.
  stage.held.clear();
  const kept = stage.snaps.length;
  for (let i = 0; i < 60 * RULES.tick && arena.phase !== "playing"; i++) {
    for (const p of [me, rival] as any[])
      if (p.riteOffer) arena.pickRite(p.id, arena.botRite(p, p.riteOffer));
    stage.tick();
  }
  stage.snaps.length = kept;
  fall("ko-you", "You are knocked out", me, rival);
  return {
    snaps: stage.snaps,
    skills: stage.scenes,
    meta: { mode: "duel", arena: arena.arenaId },
  };
}

/**
 * A stretch of a whole fight played by the game's own bots, everyone's
 * skills recorded: what the mix is judged by.
 */
function whole(
  battle: Battle,
  seed: number,
  seconds: number,
  /** Whether "me" uses their ultimate on this tick, charged or not. */
  ultimate: (arena: any) => boolean = () => false,
) {
  const { arena, tick } = buildBattle(battle, seed, 100_000);
  if (battle.kind === "raid") {
    // The boss as skilled players meet it, and "me" as a new player: a Hard
    // bot dodges every blow, and a hit on you is what is listened for.
    arena.configure(PERIL);
    arena.bots.set("me", new BotBrain("me", "easy", seed));
  }
  const snaps: unknown[] = [];
  // A long one is for counting sounds: nobody falls, so it never ends early,
  // and "me" stays by the boss, where the blows land.
  const long = seconds > SECONDS;
  const full = arena.players.map((p: Fighter) => p.hp);
  const me = arena.players.find((p: Fighter) => p.id === "me");
  while (snaps.length < seconds * RULES.tick) {
    if (long) {
      arena.players.forEach((p: Fighter, i: number) => (p.hp = full[i]));
      const { x, y } = arena.boss();
      Object.assign(me, { x: x - 170, y: y + 90, jumpUntil: 0, dashUntil: 0 });
    }
    tick(ultimate(arena) ? ["me"] : []);
    // The quiet after a round is not the fight's mix.
    if (arena.phase !== "playing") break;
    snaps.push(JSON.parse(JSON.stringify(packSnapshot(arena.snapshot()))));
  }
  return { snaps, arena };
}
const FIGHTERS: [string, CharacterId][] = [
  ["me", "pyranda"],
  ["p2", "voltkit"],
  ["p3", "mossloth"],
  ["p4", "voltkit"],
];
const SECONDS = 32;
const PERIL = 4;
function teams() {
  const { snaps, arena } = whole(
    {
      kind: "pvp",
      mode: "teams",
      arena: "frostbite-lake",
      fighters: FIGHTERS,
      floors: [0, 0, 0, 0],
    },
    SEED,
    SECONDS,
  );
  return { snaps, meta: { mode: "teams", arena: arena.arenaId } };
}
/** A duel on the court whose hazards go off most: do their sounds crowd it? */
function kitchen() {
  const { snaps, arena } = whole(
    {
      kind: "pvp",
      mode: "duel",
      arena: "ember-forge",
      fighters: FIGHTERS.slice(0, 2),
      floors: [0, 0],
    },
    SEED,
    KITCHEN_SECONDS,
  );
  const to = snaps.length / RULES.tick;
  return {
    snaps,
    skills: [{ id: "kitchen", name: "A duel in Sweet Kitchen", from: 0, to }],
    meta: { mode: "duel", arena: arena.arenaId },
  };
}
const KITCHEN_SECONDS = 20;
/** BOSS=<id> (raid-roster.ts) for another boss than Cragmuff. */
const BOSS = process.env.BOSS ?? "grumblecrag";
function raid(seconds = SECONDS) {
  const { snaps } = whole(
    { kind: "raid", boss: BOSS, fighters: FIGHTERS },
    SEED,
    seconds,
  );
  return { snaps, meta: { mode: "raid", boss: BOSS } };
}
/** Lumiwick's raid while orbs come, feathers charge and braziers light. */
function busy() {
  const boss = "emberwing",
    [from, to] = [13.5, 27.5];
  const { snaps } = whole(
    { kind: "raid", boss, fighters: FIGHTERS },
    BUSY_SEED,
    SECONDS,
  );
  const name = "A busy raid: orbs, feathers, braziers";
  return {
    snaps: snaps.slice(from * RULES.tick, to * RULES.tick),
    skills: [{ id: "busy", name, from: 0, to: to - from }],
    meta: { mode: "raid", boss },
  };
}
/** The fight that has the most of them in so short a time. */
const BUSY_SEED = 3;
/**
 * The hardest moment to hear a boss in: your own ultimate goes off just as a
 * warning starts, over and over. CHAMPION=<id> is you.
 */
function raidUltimate() {
  const champion = (process.env.CHAMPION ?? "voltkit") as CharacterId;
  const [, ...others] = FIGHTERS;
  const warned = new Set<number>();
  let last = -Infinity;
  const { snaps } = whole(
    {
      kind: "raid",
      boss: BOSS,
      fighters: [["me", champion], ...others],
    },
    SEED,
    40,
    (arena) => {
      const fresh = arena.raid.warnings.filter(
        (w: { id: number }) => !warned.has(w.id),
      );
      for (const w of fresh) warned.add(w.id);
      if (!fresh.length || arena.time - last < ULTIMATE_EVERY) return false;
      last = arena.time;
      return true;
    },
  );
  return { snaps, meta: { mode: "raid", boss: BOSS } };
}
const ULTIMATE_EVERY = 7;

const [which, out] = process.argv.slice(2);
const SEED = Number(process.env.SEED) || 1;
const scenes = {
  fight,
  teams,
  raid: () => raid(),
  // Not filmed: enough hits on you to judge them by (moments.ts). One of a
  // few SEEDs: a browser can't take a much longer one at once.
  "raid-long": () => raid(50),
  "raid-ultimate": raidUltimate,
  kitchen,
  busy,
  ...BOSS_SCENES,
  ...COURT_SCENES,
  ...MATCH_SCENES,
  ...RARE_SCENES,
};
const make = scenes[which as keyof typeof scenes];
if (!make || !out)
  throw new Error(`scenes.ts <${Object.keys(scenes).join("|")}> <out.json>`);
const { meta, ...made } = seeded<ReturnType<typeof make>>(make);
const round = {
  seed: 1,
  match: 0,
  picks: FIGHTERS.map(([, champion]) => champion),
  winner: 0,
  ...meta,
};
writeFileSync(
  out,
  JSON.stringify({ round, before: 0, tick: RULES.tick, ...made }),
);
const heard = new Map<string, number>();
for (const { events = [] } of made.snaps as any[])
  for (const e of events) heard.set(e.kind, (heard.get(e.kind) ?? 0) + 1);
console.log(which, made.snaps.length * DT, "s", Object.fromEntries(heard));
for (const s of "skills" in made ? made.skills : [])
  console.log(` ${s.from.toFixed(1)}-${s.to.toFixed(1)} ${s.name}`);
