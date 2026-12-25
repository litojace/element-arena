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
  AFTER = Number(process.env.AFTER) || 0.9;
/** Seconds after each move, by its id (survey.py), over AFTER. */
const AFTERS: Record<string, number> = JSON.parse(process.env.AFTERS ?? "{}");
const LONGEST = 9;
/** Seconds between placing the two and the film's first frame of the move. */
const SETTLE = Number(process.env.SETTLE ?? 1);
/** What a skill leaves on its caster while it lasts. */
const HOLDS = new Set<Fighter["statuses"][number]["kind"]>([
  ...(["brace", "stealth", "counter", "shield"] as const),
  ...(["empower", "shell", "giant"] as const),
]);
/**
 * The court, and where the player and the rival stand on it (px): a lane
 * between its walls, so every skill flies its whole way.
 */
const COURT = process.env.COURT ?? "classic";
const [hereX, hereY] = (process.env.HERE ?? "370,350").split(",").map(Number);
const HERE = { x: hereX, y: hereY },
  THERE = { x: hereX + 300, y: hereY };
/**
 * How each move is filmed, by its id: `at` where the caster stands, the rival
 * `gap` away at `aim` degrees (0 right, 90 down), and the frame's centre from
 * the caster and width (court px), or a `path` of them, each with its second
 * after the press. `short`: aims this much short of the rival. `stride`: how
 * far the giant walks.
 */
const FRAMES: Record<string, { x?: number; y?: number; w?: number; path?: number[][]; at?: [number, number]; gap?: number; aim?: number; short?: number; stride?: number }> = JSON.parse(process.env.FRAMES ?? "{}");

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
/** The point `far` px from the caster, the way this move is filmed. */
const toward = (id: string, far: number) => {
  const turn = ((FRAMES[id]?.aim ?? 0) * Math.PI) / 180;
  return { x: HERE.x + Math.cos(turn) * far, y: HERE.y + Math.sin(turn) * far };
};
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
      casterFrom: { x: HERE.x + 110, y: HERE.y - 150, for: a.rewind.seconds + 0.1 },
    };
  // In reach, and in time out of it: the wire snaps back.
  const stands = toward(a.id, Math.min(300, FRAMES[a.id]?.gap ?? gapFor(a)));
  if (a.tether?.yank)
    return { stands, moves: [{ at: 1.6, walkTo: { x: HERE.x + 390, y: HERE.y } }] };
  // Off its own double, so both are seen.
  if (a.kind === "clone")
    return { stands, moves: [], casterTo: { x: HERE.x + 108, y: HERE.y - 70 } };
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

// A kit that links an ally plays a 2v2: a rival far off the picture keeps the
// round going while the other fighter is on the player's side.
const withAlly = kit.skills.some((a) => a.tether?.ally);
const arena = new Arena(`KIT-${champion}`, withAlly ? "teams" : "duel");
arena.arenaId = COURT;
// Event ids well above anything the harness's client has seen.
arena.serial = 100_000;
const me = arena.add("me", "me", champion),
  rival = arena.add("p2", "p2", champion === "voltkit" ? "pyranda" : "voltkit");
const far = withAlly ? arena.add("p3", "p3", "voltkit") : undefined;
arena.start();
if (far) {
  me.team = 0;
  rival.team = far.team = 1;
}
arena.phase = "playing";
arena.nextOrb = Infinity;
// The court's own hazards wait (their clock reads "before the round"): a pond
// lighting up during a move would pass for part of it.
arena.hazardClock = 1e6;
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
  if (far) put(far, { x: 1400, y: 760 });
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

for (const slot of [ULT_SLOT] as (number | "basic")[]) {
  const ability = slot === "basic" ? kit.basic : kit.skills[slot];
  // A move that needs a longer lane has a place of its own.
  const [atX, atY] = FRAMES[ability.id]?.at ?? [hereX, hereY];
  Object.assign(HERE, { x: atX, y: atY });
  // Aimed `short` of the rival: a leap lands beside them, both seen.
  Object.assign(THERE, toward(ability.id, (FRAMES[ability.id]?.gap ?? 300) - (FRAMES[ability.id]?.short ?? 0)));
  const { stands = { ...THERE }, moves, casterTo, casterFrom } = movesFor(ability);
  put(me, casterFrom ?? HERE);
  put(rival, stands);
  me.statuses = [];
  rival.statuses = [];
  if (slot === ULT_SLOT) me.ult = RULES.ultMax;
  // The camera comes to rest on them first, unseen.
  wait(SETTLE);
  const links = !!ability.tether?.ally;
  // Sunlink links an ally: for it the other fighter is one.
  if (links) rival.team = me.team;
  const from = seconds();
  wait(casterFrom?.for ?? BEFORE, () => casterFrom && stepTo(me, HERE));
  const pressed = seconds();
  tick(slot);
  let linkedTo = "";
  let walk: { x: number; y: number } | undefined;
  const left = [...moves];
  let strikes = (ability.strikes?.length ?? 1) - 1;
  while (seconds() - pressed < LONGEST) {
    const due =
      left[0] && seconds() - pressed >= left[0].at ? left.shift() : undefined;
    walk = due?.walkTo ?? walk;
    if (walk) stepTo(rival, walk);
    linkedTo ||= me.tether?.target ?? "";
    // The mountain strides into the rival, back, and into them again.
    const back = ability.giant && seconds() - pressed > 1.7 && seconds() - pressed < 2.6;
    if (casterTo) stepTo(me, ability.giant ? { x: HERE.x + (back ? 40 : (FRAMES[ability.id]?.stride ?? 240)), y: HERE.y } : casterTo);
    const again =
      strikes > 0 &&
      seconds() - pressed >= CHAIN * (ability.strikes!.length - strikes);
    if (again) strikes--;
    tick(again ? slot : undefined, due?.shoots);
    if (!left.length && !strikes && !underWay()) break;
  }
  if (links) console.log("linked to", linkedTo);
  wait(AFTERS[ability.id] ?? AFTER);
  skills.push({
    id: ability.id,
    name: ability.name,
    from,
    pressed,
    to: seconds(),
    ...(() => { const f = FRAMES[ability.id] ?? {}, path = f.path ?? [[0, f.x ?? 130, f.y ?? -25, f.w ?? 660]]; return { frame: { path: path.map(([t, x, y, w]) => [t, HERE.x + x, HERE.y + y, w]) } }; })(),
  } as FilmedSkill);
}
writeFileSync(
  out,
  JSON.stringify({
    round: {
      seed: 1,
      match: 0,
      mode: arena.mode,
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
