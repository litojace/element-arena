/**
 * A champion's whole kit as a dump the recorder films
 * (scripts/pvp-video/record.spec.ts) and offline-game.ts plays the sound of:
 * the real simulation, each skill used once at a rival who stands there.
 *
 *   npx tsx scripts/skill-sfx/kit-dump.ts <champion> <out.json>
 *
 * `skills` in the dump says where each one starts and ends (s), for the
 * captions and cuts (kit-clip.ts). The rival does what each skill needs to be
 * heard whole: stands in reach, steps on the seed once it has grown, shoots
 * into the curtain, runs until the wire snaps back.
 */
import { writeFileSync } from "node:fs";
import {
  CHARACTERS,
  RULES,
  ULT_SLOT,
  blankInput,
  packSnapshot,
  type Ability,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index";
import { Arena } from "../../apps/server/src/simulation";
import { gapFor } from "./skill-timing";

const DT = 1 / RULES.tick;
/** Seconds before a skill is pressed, and after it is over. */
const BEFORE = 0.4,
  AFTER = 0.9;
const LONGEST = 9;
/**
 * The court, and where the player and the rival stand on it (px): a lane
 * between its walls, so every skill flies its whole way.
 */
const COURT = "frostbite-lake";
const HERE = { x: 370, y: 400 },
  THERE = { x: 670, y: 400 };

export interface FilmedSkill {
  id: string;
  name: string;
  from: number;
  to: number;
}
interface RivalMove {
  /** Seconds after the press. */
  at: number;
  walkTo?: { x: number; y: number };
  shoots?: boolean;
}
/** What the rival does during a skill, by the skill's own data. */
function rivalMoves(a: Ability): {
  stands?: { x: number; y: number };
  moves: RivalMove[];
} {
  if (a.seed)
    return {
      stands: { x: THERE.x + 160, y: THERE.y },
      moves: [{ at: 3.5, walkTo: THERE }],
    };
  if (a.screen)
    return { moves: [0.5, 1.1, 1.7].map((at) => ({ at, shoots: true })) };
  // In reach, and in time out of it: the wire snaps back.
  const stands = { x: HERE.x + Math.min(300, gapFor(a)), y: HERE.y };
  if (a.tether?.yank)
    return { stands, moves: [{ at: 1.6, walkTo: { x: 760, y: HERE.y } }] };
  return { stands, moves: [] };
}

const [champion, out] = process.argv.slice(2) as [CharacterId, string];
const kit = CHARACTERS[champion];
if (!kit || !out)
  throw new Error(
    "kit-dump.ts <champion> <out.json>: no such champion or no file",
  );

const arena = new Arena(`KIT-${champion}`, "duel");
arena.arenaId = COURT;
// Event ids well above anything the harness's client has seen.
arena.serial = 100_000;
const me = arena.add("me", "me", champion),
  rival = arena.add("p2", "p2", champion === "voltkit" ? "pyranda" : "voltkit");
arena.start();
arena.phase = "playing";
arena.nextOrb = Infinity;
const full = new Map(arena.players.map((p) => [p.id, p.hp]));
const snaps: unknown[] = [];
const skills: FilmedSkill[] = [];
const seconds = () => snaps.length * DT;
const put = (p: Fighter, at: { x: number; y: number }) => {
  p.x = at.x;
  p.y = at.y;
  p.vx = p.vy = 0;
};
const press = (
  p: Fighter,
  at: { x: number; y: number },
  slot?: "basic" | number,
) =>
  arena.submit(p, {
    ...blankInput(),
    seq: p.ack + 1,
    aimX: at.x,
    aimY: at.y,
    basic: slot === "basic",
    skill: typeof slot === "number" ? slot : -1,
  });
function tick(mine?: "basic" | number, rivalShoots = false) {
  // Nobody falls: the whole kit is wanted.
  for (const p of arena.players) p.hp = full.get(p.id)!;
  arena.deadline = arena.time + 90;
  press(me, THERE, mine);
  press(rival, me, rivalShoots ? "basic" : undefined);
  arena.tick(DT);
  snaps.push(JSON.parse(JSON.stringify(packSnapshot(arena.snapshot()))));
}
const wait = (s: number) => {
  for (let i = 0; i < Math.round(s * RULES.tick); i++) tick();
};
const underWay = () =>
  arena.zones.length > 0 ||
  arena.projectiles.length > 0 ||
  !!(me.charge || me.channel || me.tether || me.clone) ||
  rival.statuses.some((s) => s.kind === "clamp") ||
  me.jumpUntil > arena.time;

for (const slot of ["basic", 0, 1, 2, ULT_SLOT] as const) {
  const ability = slot === "basic" ? kit.basic : kit.skills[slot];
  const { stands = THERE, moves } = rivalMoves(ability);
  put(me, HERE);
  put(rival, stands);
  me.statuses = [];
  rival.statuses = [];
  if (slot === ULT_SLOT) me.ult = RULES.ultMax;
  const from = seconds();
  wait(BEFORE);
  const pressed = seconds();
  tick(slot);
  let walk: { x: number; y: number } | undefined;
  const left = [...moves];
  while (seconds() - pressed < LONGEST) {
    const due =
      left[0] && seconds() - pressed >= left[0].at ? left.shift() : undefined;
    walk = due?.walkTo ?? walk;
    // At a walk, so it is seen stepping on the seed.
    if (walk)
      rival.x +=
        Math.sign(walk.x - rival.x) * Math.min(9, Math.abs(walk.x - rival.x));
    tick(undefined, due?.shoots);
    if (!left.length && !underWay()) break;
  }
  wait(AFTER);
  skills.push({ id: ability.id, name: ability.name, from, to: seconds() });
}
writeFileSync(
  out,
  JSON.stringify({
    round: {
      seed: 1,
      match: 0,
      mode: "duel",
      arena: arena.arenaId,
      picks: [champion, rival.character],
      winner: 0,
    },
    before: 0,
    tick: RULES.tick,
    snaps,
    skills,
  }),
);
console.log(
  `${champion}: ${seconds().toFixed(1)} s -> ${out}: ${skills.map((s) => `${s.name} ${s.from.toFixed(1)}–${s.to.toFixed(1)}`).join(", ")}`,
);
