// A raid whose boss casts every attack it has, one after another, at raiders
// who stand still: what is drawn is the boss's own, and nothing of theirs.
import {
  RULES,
  blankInput,
  packSnapshot,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index";
import {
  raidAttacksOf,
  type RaidAttack,
  type RaidBossId,
} from "../../packages/shared/src/raid";
import type { RaidVariant } from "../../packages/shared/src/raid-ascendant";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { repeatDice } from "../../scripts/repeatable-dice";
import type { Recording } from "../../scripts/boss-skills/raid-player";

const TICK = 1 / RULES.tick,
  SEED = 7;
/** Before an attack, and after its last warning has struck (s). */
const LEAD_IN = 0.3,
  AFTER = 1.6,
  LONGEST = 12;
const TEAM: CharacterId[] = ["terradon", "cindrake", "lumoth", "pyranda"];
/** Where they stand, seen from the boss. */
const PLACES = [
  { x: -330, y: 170 },
  { x: 330, y: 170 },
  { x: -200, y: 240 },
  { x: 200, y: 240 },
];
/** How an attack that isn't cast like the others begins. */
const BEGIN: Partial<Record<RaidAttack, (arena: any) => void>> = {
  "dream-sequence": (arena) => arena.beginDream(),
  // Its shield opening, which is all that is drawn of it, without the walk.
  "light-relay": (arena) => (arena.raid.exposedUntil = arena.time + 1.5),
};

/** Is the attack still coming, or on its way across the court? */
const busy = ({ raid, charging }: any) =>
  charging ||
  [raid.warnings, raid.waves, raid.dreamRings, raid.flameRings].some(
    (x) => x?.length,
  );

/** The same fight every run: where a paw or a block comes down is chance. */
export function bossFight(...asked: Parameters<typeof play>): Recording {
  const chance = repeatDice(SEED);
  try {
    return play(...asked);
  } finally {
    chance();
  }
}
function play(
  boss: RaidBossId,
  {
    variant,
    size,
    chapter,
  }: { variant?: RaidVariant; size: number; chapter: 1 | 3 },
): Recording {
  const arena = createRaidArena("BUDGET", boss, { variant }) as any,
    snaps: unknown[] = [],
    skills: Recording["skills"] = [],
    warnings: Recording["warnings"] = [];
  // The client plays as "me" (harness/).
  for (let i = 0; i < size; i++)
    arena.add(i ? `p${i + 1}` : "me", `P${i + 1}`, TEAM[i]);
  arena.configure(3);
  arena.start();
  arena.phase = "playing";
  // What a raid rolls at random changes sizes and times from run to run.
  arena.raid.trait = "none";
  arena.raid.gilded = false;
  arena.raid.phase = chapter;
  const home = { x: arena.boss().x, y: arena.boss().y },
    raiders = arena.heroes() as Fighter[],
    full = raiders.map((p) => p.hp);
  const now = () => snaps.length * TICK;
  const tick = () => {
    raiders.forEach((p, i) => {
      p.hp = full[i];
      arena.submit(p, {
        ...blankInput(),
        seq: p.ack + 1,
        aimX: p.x,
        aimY: p.y - 100,
      });
    });
    // It attacks only when it is told to.
    arena.nextAttack = Infinity;
    arena.deadline = arena.time + 600;
    arena.tick(TICK);
    snaps.push(JSON.parse(JSON.stringify(packSnapshot(arena.snapshot()))));
  };
  const wait = (seconds: number) => {
    for (let i = 0; i < seconds / TICK; i++) tick();
  };
  for (const kind of raidAttacksOf(boss, variant)) {
    raiders.forEach((p, i) =>
      Object.assign(p, {
        x: home.x + PLACES[i].x,
        y: home.y + PLACES[i].y,
        vx: 0,
        vy: 0,
      }),
    );
    Object.assign(arena.boss(), home);
    if ("relayAt" in arena) arena.relayAt = Infinity;
    // A dream still going holds back the next attack that is one.
    arena.raid.dream = undefined;
    wait(LEAD_IN);
    const cast = now(),
      before = skills.at(-1);
    // What is still seen of the attack before counts as that one's.
    if (before) before.to = cast;
    (BEGIN[kind] ?? ((a) => a.startAttack(kind, raiders[0])))(arena);
    const struck = arena.raid.warnings.map((w: { at: number }) => w.at);
    if (struck.length)
      warnings.push({
        attack: kind,
        from: cast,
        at: cast + Math.min(...struck) - arena.time,
      });
    while (busy(arena) && now() - cast < LONGEST) tick();
    wait(AFTER);
    skills.push({ id: kind, name: kind, from: cast, to: now() });
  }
  return { snaps, skills, warnings, meta: { boss } };
}
