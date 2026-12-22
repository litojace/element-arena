/**
 * The scenes the game's other sounds are judged by, as dumps the recorder
 * films (scripts/pvp-video/record.spec.ts) and offline-game.ts plays the
 * sound of: the real simulation, one moment at a time.
 *
 *   npx tsx scripts/game-sfx/scenes.ts <fight|cragmuff|teams|raid> <out.json>
 *
 * `skills` in the dump names each scene with its start and end (s), as
 * kit-dump.ts does, so kit-clip.ts cuts and captions them. The warnings
 * (`warnings`) also say when each one starts and lands (warning-row.ts).
 */
import { writeFileSync } from "node:fs";
import {
  RULES,
  blankInput,
  packSnapshot,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index";
import type { RaidAttack } from "../../packages/shared/src/raid";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { BotBrain } from "../../apps/server/src/bot";
import { Arena } from "../../apps/server/src/simulation";
import { buildBattle, type Battle } from "../app-store/preview/battle-sim";
import type { FilmedSkill } from "../skill-sfx/kit-dump";

const DT = 1 / RULES.tick;
const LEAD_IN = 0.5,
  TAIL = 0.9;
type Point = { x: number; y: number };
interface Press {
  aim?: Point;
  basic?: boolean;
  dash?: boolean;
  jump?: boolean;
  moveX?: number;
}

/** An arena played by hand, every tick kept. */
class Stage {
  snaps: unknown[] = [];
  scenes: FilmedSkill[] = [];
  /** Their health is held full, so nobody falls out of turn. */
  held = new Map<Fighter, number>();
  presses = new Map<Fighter, Press>();
  // The arena's own protected parts are used: a stage, not a player.
  constructor(public arena: any) {}

  tick() {
    for (const [p, hp] of this.held) p.hp = hp;
    for (const p of this.arena.players as Fighter[]) {
      if (p.raidBoss) continue;
      const press = this.presses.get(p) ?? {};
      const aim = press.aim ?? { x: p.x + 100, y: p.y };
      this.arena.submit(p, {
        ...blankInput(),
        seq: p.ack + 1,
        aimX: aim.x,
        aimY: aim.y,
        ...(({ aim: _, ...rest }) => rest)(press),
      });
    }
    this.presses.clear();
    this.arena.tick(DT);
    this.snaps.push(
      JSON.parse(JSON.stringify(packSnapshot(this.arena.snapshot()))),
    );
  }
  get now() {
    return this.snaps.length * DT;
  }
  wait(seconds: number) {
    for (let i = 0; i < Math.round(seconds * RULES.tick); i++) this.tick();
  }
  until(done: () => boolean, longest = 10) {
    const from = this.now;
    while (!done()) {
      if (this.now - from > longest)
        throw new Error(`scenes.ts: a scene never ended (${longest} s)`);
      this.tick();
    }
  }
  scene(id: string, name: string, act: () => void) {
    const from = this.now;
    this.wait(LEAD_IN);
    act();
    this.wait(TAIL);
    this.scenes.push({ id, name, from, to: this.now });
  }
}
const put = (p: Fighter, at: Point) => {
  Object.assign(p, { x: at.x, y: at.y, vx: 0, vy: 0 });
};
const add = (stage: Stage, id: string, champion: CharacterId): Fighter =>
  stage.arena.add(id, id, champion);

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

function cragmuff() {
  const arena = createRaidArena("SOUND1", "grumblecrag") as any;
  arena.serial = 100_000;
  const stage = new Stage(arena);
  const me = add(stage, "me", "pyranda"),
    mate = add(stage, "p2", "voltkit");
  arena.configure(1);
  arena.start();
  arena.phase = "playing";
  arena.raid.gilded = false;
  arena.nextAttack = Infinity;
  const boss: Fighter = arena.boss();
  const home = { x: boss.x, y: boss.y };
  const full = [me.hp, mate.hp];
  const warnings: { attack: RaidAttack; from: number; at: number }[] = [];
  const hold = () => {
    stage.held.set(me, full[0]);
    stage.held.set(mate, full[1]);
    arena.nextAttack = Infinity;
    arena.raid.stagger = 0;
    arena.raid.staggerUntil = arena.raid.exposedUntil = 0;
    put(boss, home);
    put(me, { x: home.x - 330, y: home.y + 170 });
    put(mate, { x: home.x + 330, y: home.y + 170 });
  };
  const attack = (kind: RaidAttack) => {
    arena.startAttack(kind, me);
    const lands = Math.min(...arena.raid.warnings.map((w: any) => w.at));
    warnings.push({
      attack: kind,
      from: stage.now,
      at: stage.now + lands - arena.time,
    });
    stage.until(() => !arena.raid.warnings.length && !arena.charging);
  };
  const blow = (kind: RaidAttack, name: string, place?: () => void) => {
    hold();
    place?.();
    stage.scene(kind, name, () => attack(kind));
  };
  blow("charge", "Charge, into a pillar", () => {
    const pillar = arena.raid.pillars[0];
    const far = Math.hypot(pillar.x - home.x, pillar.y - home.y);
    put(me, {
      x: pillar.x + ((pillar.x - home.x) / far) * 110,
      y: pillar.y + ((pillar.y - home.y) / far) * 110,
    });
  });
  blow("slam", "Slam: jump");
  blow("volley", "Rock volley");
  blow("debris", "Falling rocks");
  blow("eruption", "Eruptions");
  blow("share", "Share it");
  hold();
  stage.scene("chapter", "The next chapter", () => {
    boss.hp = Math.round(boss.maxHp! * 0.6);
    stage.wait(1.4);
  });
  hold();
  stage.scene("down", "You are down, and helped up", () => {
    stage.held.delete(me);
    me.hp = 1;
    put(me, { x: home.x - 60, y: home.y + 90 });
    arena.startAttack("slam", me);
    stage.until(() => !!arena.raid.downed.me, 4);
    stage.wait(0.6);
    stage.until(() => {
      put(mate, { x: me.x + 45, y: me.y + 10 });
      return !arena.raid.downed.me;
    }, 9);
  });
  hold();
  stage.scene("beaten", "Boss beaten", () => {
    boss.hp = 1;
    put(me, { x: home.x - 200, y: home.y + 40 });
    for (let i = 0; i < 60 && !arena.raid.result; i++) {
      boss.hp = Math.min(boss.hp, 1);
      stage.presses.set(me, { basic: i % 20 === 0, aim: boss });
      stage.tick();
    }
    stage.wait(1.5);
  });
  return {
    snaps: stage.snaps,
    skills: stage.scenes,
    warnings,
    meta: { mode: "raid", boss: "grumblecrag" },
  };
}

/**
 * A stretch of a whole fight played by the game's own bots, everyone's
 * skills recorded: what the mix is judged by.
 */
function whole(battle: Battle, seed: number, seconds: number) {
  const { arena, tick } = buildBattle(battle, seed, 100_000);
  if (battle.kind === "raid") {
    // The boss as skilled players meet it, and "me" as a new player: a Hard
    // bot dodges every blow, and a hit on you is what is listened for.
    arena.configure(PERIL);
    arena.bots.set("me", new BotBrain("me", "easy", seed));
  }
  const snaps: unknown[] = [];
  while (snaps.length < seconds * RULES.tick) {
    tick();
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
function raid() {
  const { snaps } = whole(
    { kind: "raid", boss: "grumblecrag", fighters: FIGHTERS },
    SEED,
    SECONDS,
  );
  return { snaps, meta: { mode: "raid", boss: "grumblecrag" } };
}

const [which, out] = process.argv.slice(2);
const SEED = Number(process.env.SEED) || 1;
const make = ({ fight, cragmuff, teams, raid } as const)[which as "fight"];
if (!make || !out)
  throw new Error("scenes.ts <fight|cragmuff|teams|raid> <out.json>");
const { meta, ...made } = make();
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
