import {
  RULES,
  rushGoals,
  type ArenaId,
  type Fighter,
} from "../../packages/shared/src/index";
import { SPIRE_FLOORS } from "../../packages/shared/src/spire";
import { Arena } from "../../apps/server/src/simulation";
import { createSpireArena } from "../../apps/server/src/spire";
import { BossStage } from "./boss-stage";
import { Stage, add, put, type Point } from "./stage";

/** What a match says besides its blows: pick-ups, rounds, a Spire climb. */

/** A duel, and how it gets back to a fight with everyone in their place. */
function duel() {
  const id: ArenaId = "frostbite-lake";
  const arena = new Arena("SOUND-MATCH", "duel") as any;
  arena.arenaId = id;
  arena.serial = 100_000;
  const stage = new Stage(arena);
  const me = add(stage, "me", "pyranda"),
    rival = add(stage, "p2", "voltkit");
  arena.start();
  for (const p of [me, rival]) arena.acknowledgeInstructions(p.id);
  const live = () => {
    for (let i = 0; i < 60 * RULES.tick && arena.phase !== "playing"; i++) {
      for (const p of [me, rival] as any[])
        if (p.riteOffer) arena.pickRite(p.id, arena.botRite(p, p.riteOffer));
      stage.tick();
    }
    // No orb but a scene's own.
    arena.nextOrb = Infinity;
    arena.deadline = arena.time + 90;
    put(me, { x: 500, y: 450 });
    put(rival, { x: 1300, y: 700 });
    // "Fight!" has rung out.
    stage.wait(1.2);
  };
  live();
  const made = () => ({
    snaps: stage.snaps,
    skills: stage.scenes,
    meta: { mode: "duel", arena: id },
  });
  return { stage, arena, me, rival, live, made };
}
/** A healing and an energy orb, taken in turn. */
function pickups() {
  const { stage, arena, me, made } = duel();
  const full = me.hp;
  const orb = (id: string, name: string, from: Point) => {
    put(me, from);
    me.hp = full * 0.5;
    me.ult = 0;
    stage.scene(id, name, () => {
      arena.nextOrb = arena.time;
      stage.wait(0.2);
      const at = arena.orbs[0] as Point;
      arena.nextOrb = Infinity;
      stage.wait(0.7);
      walk(stage, me, at, () => !arena.orbs.length);
      stage.wait(0.3);
    });
  };
  orb("orb-heal", "A healing orb: it appears, you take it", {
    x: 500,
    y: 450,
  });
  // From below it, clear of the clip's caption.
  orb("orb-energy", "An energy orb: it appears, you take it", {
    x: 500,
    y: 780,
  });
  return made();
}
/** A round won, and one lost. */
function rounds() {
  const { stage, me, rival, live, made } = duel();
  const round = (id: string, name: string, loser: Fighter, by: Fighter) => {
    put(me, { x: 500, y: 450 });
    put(rival, { x: 760, y: 450 });
    stage.scene(id, name, () => {
      loser.hp = 1;
      stage.presses.set(by, { basic: true, aim: loser });
      stage.until(() => loser.hp <= 0, 3);
      stage.wait(0.9);
    });
  };
  round("round-won", "You win the round", rival, me);
  live();
  round("round-lost", "You lose the round", me, rival);
  return made();
}
/** Both of you fall at once: nobody's round. */
function drawn() {
  const { stage, me, rival, made } = duel();
  put(me, { x: 500, y: 450 });
  put(rival, { x: 760, y: 450 });
  stage.scene("round-drawn", "Nobody wins: a drawn round", () => {
    for (const [by, at] of [
      [me, rival],
      [rival, me],
    ])
      stage.presses.set(by, { basic: true, aim: at });
    stage.wait(0.2);
    // Whichever shot is quicker, they land together.
    me.hp = rival.hp = 0;
    stage.wait(1.1);
  });
  return made();
}
/** Orb Rush: a gem comes, you take it, you bank it. */
function rush() {
  const { stage, arena, me, made } = duel();
  arena.mutators.add("rush");
  arena.nextGem = Infinity;
  const random = arena.random;
  stage.scene("gems", "Orb Rush: a gem comes, you take it, you bank it", () => {
    // In the open, up and right of you.
    const spot = [0.42, 0.2];
    arena.random = () => spot.shift() ?? 0.5;
    arena.nextGem = arena.time;
    stage.wait(0.1);
    arena.random = random;
    arena.nextGem = Infinity;
    stage.wait(0.7);
    walk(stage, me, arena.gems[0], () => !arena.gems.length);
    stage.wait(0.3);
    walk(stage, me, rushGoals("duel")[0], () => !me.gems);
    stage.wait(0.4);
  });
  return made();
}
/** A raid's own signals: a teammate's ping, a puzzle's step, the boss furious. */
function signals() {
  const stage = new BossStage("emberwing", 3);
  const { arena, me, mate } = stage;
  stage.hold();
  stage.scene("ping", "A teammate pings: stack on me", () => {
    arena.ping(mate.id, "stack");
    stage.wait(1);
  });
  const { elapsed } = arena.raid;
  stage.scene("enrage", "Out of patience: the boss grows furious", () => {
    arena.raid.elapsed = arena.tier().enrageAt;
    stage.wait(1.4);
  });
  arena.raid.elapsed = elapsed;
  arena.takeoff();
  stage.wait(2);
  stage.scene(
    "step",
    "A step of the boss's puzzle: you light a brazier",
    () => {
      arena.light(0, me);
      stage.wait(1);
    },
  );
  return stage.made();
}
/** Straight to `to` at a walk, until `done`. */
function walk(stage: Stage, who: Fighter, to: Point, done: () => boolean) {
  const step = 9;
  stage.until(() => {
    const far = Math.hypot(to.x - who.x, to.y - who.y);
    if (far > 1)
      put(who, {
        x: who.x + ((to.x - who.x) / far) * Math.min(step, far),
        y: who.y + ((to.y - who.y) / far) * Math.min(step, far),
      });
    return done();
  }, 6);
}

/** The middle of the Spire's court, where nothing stands. */
const OPEN = { x: 800, y: 450 };

/** Floor 2, beaten as it comes, and the captain of floor 5 calling. */
function climb() {
  const wave = spireFloor(2);
  const { stage, arena } = wave;
  const echoes = () =>
    (arena.players as Fighter[]).filter((p) => p.echo && p.hp > 0);
  const beat = () => {
    for (const p of echoes()) {
      put(p, OPEN);
      put(wave.me, { x: OPEN.x - 130, y: OPEN.y });
      stage.until(() => {
        p.hp = Math.min(p.hp, 1);
        stage.presses.set(wave.me, { basic: true, aim: p });
        return p.hp <= 0;
      }, 6);
      stage.wait(0.35);
    }
  };
  const quiet = () => {
    for (const p of echoes()) arena.bots.delete(p.id);
  };
  const spire = arena.raid.spire;
  stage.scene("wave", "A wave is beaten; the next Echoes come", () => {
    stage.until(() => echoes().length > 0 && !spire.spawns.length);
    quiet();
    stage.wait(0.5);
    beat();
    // The next ones' rings, until they step out.
    stage.until(() => !!spire.spawns.length);
    stage.until(() => !spire.spawns.length);
  });
  while (spire.wave < spire.waves) stage.tick();
  while (spire.wave === spire.waves && spire.clearedAt === undefined) {
    if (echoes().length === spire.echoesLeft && !spire.spawns.length) break;
    stage.tick();
  }
  quiet();
  stage.scene("floor", "The floor is cleared; a blessing", () => {
    beat();
    stage.until(() => !!spire.offers.me, 8);
    stage.wait(0.6);
    arena.pickRite("me", spire.offers.me[0]);
    stage.wait(0.6);
  });
  return {
    snaps: stage.snaps,
    skills: stage.scenes,
    meta: { mode: "spire", floor: 2, boss: "grumblecrag" },
  };
}
/** The captain of a zone at half its health: it calls its escorts. */
function escorts() {
  const { stage, arena } = spireFloor(5, (a) => !!a.boss());
  const captain = arena.boss() as Fighter;
  arena.bots.delete(captain.id);
  arena.nextAttack = Infinity;
  put(captain, { x: 900, y: 400 });
  stage.scene(
    "escorts",
    `${SPIRE_FLOORS[5].elite!.name} calls for help`,
    () => {
      captain.hp = Math.round(arena.raid.maxHp * 0.49);
      stage.wait(1.6);
    },
  );
  return {
    snaps: stage.snaps,
    skills: stage.scenes,
    meta: { mode: "spire", floor: 5, boss: "grumblecrag" },
  };
}
/** A floor as its fight begins (or once `ready`), nothing filmed before. */
function spireFloor(floor: number, ready?: (arena: any) => boolean) {
  const stage = new Stage(createSpireArena("SOUND1", 1));
  const { arena } = stage;
  arena.serial = 100_000;
  const me = add(stage, "me", "pyranda"),
    mate = add(stage, "p2", "voltkit");
  arena.configureSpire({ startFloor: floor, ceiling: floor + 1 });
  arena.start();
  for (const p of [me, mate]) arena.acknowledgeInstructions(p.id);
  stage.until(() => {
    for (const [id, offer] of Object.entries(arena.raid.spire.offers ?? {}))
      if ((offer as unknown[])?.[0]) arena.pickRite(id, (offer as any)[0]);
    return arena.phase === "playing" && (!ready || ready(arena));
  }, 90);
  for (const p of [me, mate]) stage.held.set(p, p.hp);
  put(me, { x: 500, y: 520 });
  put(mate, { x: 300, y: 300 });
  stage.snaps.length = 0;
  return { stage, arena, me };
}

export const MATCH_SCENES = {
  pickups,
  rounds,
  drawn,
  rush,
  signals,
  climb,
  escorts,
};
