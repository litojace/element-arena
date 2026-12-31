// In the running client's page: a raid's real server arena, held still for a
// picture. Two climbers stand in front of the boss and nothing is cast.
import {
  createRaidArena,
  packSnapshot,
} from "../../../tests/visual/harness/rooms";
import type { DreamRune } from "../../../packages/shared/src/raid-somnara";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import type { BossForm } from "../boss-form";
import { sameRaid } from "./even";

/** Where the boss stands (arena px); each of the twins stands a step to its side. */
const BOSS_SPOT = [800, 400];
/** Clear of its arena's pillars. */
const SPOTS_OF_THEIR_OWN: Partial<Record<RaidBossId, number[]>> = {
  grumblecrag: [930, 520],
  // Clear of the mirrors, so no light is handed on.
  prismatail: [1090, 440],
};
const TWIN_STEP = 95;
/** With copies out it stands in a lantern's light, a copy beside it there. */
const IN_LIGHT = [1170, 640];
const COPIES = [
  [200, 0],
  [-230, -20],
  [70, -210],
  [-160, -230],
  [-330, 120],
];
/** Copies nobody asked for (its later chapters bring their own) stand this much farther off. */
const ASIDE = 1.7;
/** From the boss: the climbers, and the point it looks at, three-quarters on. */
const CLIMBERS = [
  [-75, 215],
  [95, 200],
];
const LOOKS_AT = [130, 130];
/** Of its full health, in each chapter. */
const HEALTH = { 1: 1, 2: 0.55, 3: 0.28 };
/** Until the camera has arrived, and a new chapter's roar is over. */
const TICKS = 90;

/** A dream on, and each climber's rune in a tile over its head. */
function callRunes(arena: any, runes: DreamRune[]) {
  arena.beginDream();
  arena.raid.runeCalls = arena.heroes().map((hero: any, i: number) => ({
    id: ++arena.serial,
    playerId: hero.id,
    rune: runes[i % runes.length],
    step: 0,
    until: arena.time + 3.5,
  }));
}

export async function stageRaid(cast: BossForm) {
  const { boss, phase, form, copies, places, trait, turn } = cast;
  const page = window as any;
  const arena: any = createRaidArena("RAID42", boss, {
    variant: form === "ascendant" ? form : undefined,
  });
  // Carry on the event numbering, or the client skips what happens.
  arena.serial = (page.__arena?.serial ?? 0) + 5000;
  arena.add("me", "Blaze", "voltkit");
  arena.add("p2", "Frost", "glacelle");
  arena.configure(1);
  arena.start();
  sameRaid(arena);
  arena.phase = "playing";
  arena.raid.gilded = form === "gilded";
  if (trait) arena.raid.trait = trait;
  arena.nextAttack = 1e6;
  const [x, y] =
    places?.boss ??
    (copies ? IN_LIGHT : (SPOTS_OF_THEIR_OWN[boss] ?? BOSS_SPOT));
  for (let t = 0; t < TICKS; t++) {
    arena.deadline = arena.time + 80;
    arena.raid.submerged = false;
    arena.raid.warnings = [];
    // Awake: in a dream Snoozaku's face is asleep whatever its temper.
    arena.raid.dream = undefined;
    // The boss is held in its place, so its copies are too: left to drift,
    // one could stand in it.
    const out = copies ?? arena.raid.decoys?.length ?? 0,
      far = copies ? 1 : ASIDE,
      spots =
        places?.copies ??
        COPIES.slice(0, out).map(([dx, dy]) => [x + dx * far, y + dy * far]);
    if (spots.length)
      arena.raid.decoys = spots.map(([x, y], i) => ({ id: i + 1, x, y }));
    arena.heroes().forEach((hero: any, i: number) => {
      hero.x = x + CLIMBERS[i][0];
      hero.y = y + CLIMBERS[i][1];
      hero.hp = Math.max(hero.hp, 80);
    });
    arena.tick();
    const bosses = arena.players.filter((p: any) => p.raidBoss);
    bosses.forEach((b: any, i: number) => {
      b.hp = (HEALTH[phase] * arena.raid.maxHp) / bosses.length;
      b.x = x + (bosses.length > 1 ? (i * 2 - 1) * TWIN_STEP : 0);
      b.y = y;
      b.angle =
        turn === undefined
          ? Math.atan2(y + LOOKS_AT[1] - b.y, x + LOOKS_AT[0] - b.x)
          : ((90 - turn) * Math.PI) / 180;
      // Held there: left alone, the room shows it turning to its target.
      arena.facings[b.id] = b.angle;
    });
    if (cast.calls && t === TICKS - 1) callRunes(arena, cast.calls);
    page.__snap = packSnapshot(arena.snapshot());
    page.__push();
    await new Promise((r) => requestAnimationFrame(r));
  }
}
