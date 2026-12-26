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
 * into the curtain or at a guard, runs until the wire snaps back.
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
/** What a skill leaves on its caster while it lasts. */
const HOLDS = new Set<Fighter["statuses"][number]["kind"]>([
  ...(["brace", "stealth", "counter", "shield"] as const),
  ...(["empower", "shell", "giant"] as const),
]);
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
  /** When it is pressed. */
  pressed: number;
  to: number;
}
interface RivalMove {
  /** Seconds after the press. */
  at: number;
  walkTo?: { x: number; y: number };
  shoots?: boolean;
}
/** Seconds between a chain's strikes (Mochi Pound), as a player presses. */
const CHAIN = 0.5;
/** What the two do during a skill, by the skill's own data. */
function movesFor(a: Ability): {
  stands?: { x: number; y: number };
  moves: RivalMove[];
  /** Where the caster walks to once it has cast. */
  casterTo?: { x: number; y: number };
  /** Where the caster walks from, and for how long (s), before it presses. */
  casterFrom?: { x: number; y: number; for: number };
} {
  if (a.seed)
    return {
      stands: { x: THERE.x + 160, y: THERE.y },
      moves: [{ at: 3.5, walkTo: THERE }],
    };
  // Shots for a curtain to burn, or a guard, wings and a shell to take.
  if (a.screen || ["counter", "barrier", "rest"].includes(a.kind))
    return { moves: [0.5, 1.1, 1.7].map((at) => ({ at, shoots: true })) };
  if (a.rewind)
    return {
      moves: [],
      casterFrom: { x: HERE.x, y: HERE.y + 240, for: a.rewind.seconds + 0.1 },
    };
  // In reach, and in time out of it: the wire snaps back.
  const stands = { x: HERE.x + Math.min(300, gapFor(a)), y: HERE.y };
  if (a.tether?.yank)
    return { stands, moves: [{ at: 1.6, walkTo: { x: 760, y: HERE.y } }] };
  // Off its own double, so both are seen.
  if (a.kind === "clone")
    return { stands, moves: [], casterTo: { x: HERE.x - 90, y: HERE.y + 90 } };
  // Into the rival: the mountain walks over them, the tunnel comes up there.
  if (a.giant || a.kind === "tunnel")
    return { stands, moves: [], casterTo: { x: THERE.x + 60, y: THERE.y } };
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
/** One tick at a walk, so it is seen stepping there. */
const stepTo = (p: Fighter, to: { x: number; y: number }) => {
  const far = Math.hypot(to.x - p.x, to.y - p.y),
    step = Math.min(1, 9 / (far || 1));
  p.x += (to.x - p.x) * step;
  p.y += (to.y - p.y) * step;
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
const wait = (s: number, first?: () => void) => {
  for (let i = 0; i < Math.round(s * RULES.tick); i++) {
    first?.();
    tick();
  }
};
const underWay = () =>
  arena.zones.length > 0 ||
  arena.projectiles.length > 0 ||
  !!(me.charge || me.channel || me.tether || me.clone || me.grab) ||
  !!(me.burrow || me.cyclone) ||
  me.statuses.some((s) => HOLDS.has(s.kind)) ||
  rival.statuses.some((s) => s.kind === "clamp") ||
  Math.max(me.jumpUntil, me.dashUntil) > arena.time;

for (const slot of ["basic", 0, 1, 2, ULT_SLOT] as const) {
  const ability = slot === "basic" ? kit.basic : kit.skills[slot];
  const { stands = THERE, moves, casterTo, casterFrom } = movesFor(ability);
  put(me, casterFrom ?? HERE);
  put(rival, stands);
  me.statuses = [];
  rival.statuses = [];
  if (slot === ULT_SLOT) me.ult = RULES.ultMax;
  const from = seconds();
  wait(casterFrom?.for ?? BEFORE, () => casterFrom && stepTo(me, HERE));
  const pressed = seconds();
  tick(slot);
  let walk: { x: number; y: number } | undefined;
  const left = [...moves];
  let strikes = (ability.strikes?.length ?? 1) - 1;
  while (seconds() - pressed < LONGEST) {
    const due =
      left[0] && seconds() - pressed >= left[0].at ? left.shift() : undefined;
    walk = due?.walkTo ?? walk;
    if (walk) stepTo(rival, walk);
    if (casterTo) stepTo(me, casterTo);
    const again =
      strikes > 0 &&
      seconds() - pressed >= CHAIN * (ability.strikes!.length - strikes);
    if (again) strikes--;
    tick(again ? slot : undefined, due?.shoots);
    if (!left.length && !strikes && !underWay()) break;
  }
  wait(AFTER);
  skills.push({
    id: ability.id,
    name: ability.name,
    from,
    pressed,
    to: seconds(),
  });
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
