/**
 * What each skill really does over time, measured on the real simulation
 * (apps/server/src/simulation.ts), not read from characters.ts: a champion
 * presses a skill once in a 2v2 and every event and piece of state it leaves
 * behind is logged each tick until all of it is gone. skill-timing-table.ts
 * writes the table (docs/audio/skill-timing.md) and
 * tests/unit/skill-timing.test.ts fails when a skill no longer matches it.
 */
import {
  CHARACTERS,
  RULES,
  ULT_SLOT,
  blankInput,
  packSnapshot,
  seedStage,
  unpackSnapshot,
  type Ability,
  type CharacterId,
  type Fighter,
  type GameEvent,
  type Snapshot,
} from "../../packages/shared/src/index";
import { Arena } from "../../apps/server/src/simulation";

export const DT = 1 / RULES.tick;
/** The slot pressed: the basic attack, or a skill's index (3: the ultimate). */
export type Press = "basic" | 0 | 1 | 2 | 3;
/**
 * Where the skill is used:
 * - "hits": an enemy stands where the skill reaches it;
 * - "alone": nobody is in reach, so it runs its whole course;
 * - "trap": as "alone", then an enemy walks in after TRAP_AFTER seconds.
 */
export type Scene = "hits" | "alone" | "trap";
/** What may end it early: the caster is knocked out, or stunned. */
export type Cut = "death" | "stun";
export const TRAP_AFTER = 4;
/** Seconds after the press a skill still going is cut short. */
export const CUT_AT = 0.75;
/** The longest any skill is followed (a seedling waits 15 s). */
const LONGEST = 17;

/** One stretch in which a piece of the skill's state was there. */
export interface Span {
  what: string;
  from: number;
  to: number;
}
/** One thing that happened, in seconds after the press. */
export interface Mark {
  at: number;
  what: string;
}
export interface SkillRun {
  ability: Ability;
  character: CharacterId;
  /** The game's events for this skill, as sent to every client. */
  events: (GameEvent & { at: number })[];
  /** Pulses that send no event: a zone's `nextTick` moving on. */
  ticks: Mark[];
  spans: Span[];
}

const round = (s: number) => Math.round(s * 100) / 100;

/** How far in front the enemy stands in the "hits" scene (px). */
export function gapFor(a: Ability) {
  if (["melee", "clamp", "throw", "pound"].includes(a.kind)) return 100;
  if (a.kind === "cone" || a.kind === "taunt") return 150;
  // Live Wire yanks an enemy past `yank.at` back at once: stand inside it.
  if (a.tether?.yank) return a.tether.yank.at - 50;
  if (a.screen) return a.screen.distance;
  if (a.kind === "nova" || a.kind === "gaze" || a.follow) return 100;
  // A walking mountain hurts whoever it touches.
  if (a.giant) return 70;
  if (["cage", "cyclone", "buff", "rest"].includes(a.kind)) return 110;
  return 300;
}
/** A court without walls or hazards, so a skill's own reach decides. */
class OpenCourt extends Arena {
  override courtWalls() {
    return [];
  }
}
const overTheWire = (arena: Arena): Snapshot =>
  unpackSnapshot(JSON.parse(JSON.stringify(packSnapshot(arena.snapshot()))));
const step = (arena: Arena, everyone: Fighter[]) => {
  // Nobody is knocked out by the skill itself: its whole course is wanted.
  for (const p of everyone) if (p.hp > 0) p.hp = Math.max(p.hp, 400);
  arena.tick(DT);
};

/**
 * Press a skill once and log what it does until it is over. `watch` also
 * sees every snapshot, as a player's game gets it over the wire.
 */
export function runSkill(
  character: CharacterId,
  press: Press,
  scene: Scene,
  cut?: Cut,
  watch?: (snapshot: Snapshot, at: number) => void,
): SkillRun {
  const arena = new OpenCourt("TIMING", "teams");
  // A 2v2, so one knockout doesn't end the round.
  const me = arena.add("me", "Me", character);
  const ally = arena.add("ally", "Ally", "sunbara");
  const foe = arena.add("foe", "Foe", "terradon");
  const far = arena.add("far", "Far", "terradon");
  me.team = ally.team = 0;
  foe.team = far.team = 1;
  arena.random = () => 0.5;
  arena.start();
  arena.phase = "playing";
  arena.deadline = arena.time + 180;
  arena.nextOrb = Infinity;
  const c = CHARACTERS[character],
    ability = press === "basic" ? c.basic : c.skills[press];
  const place = (p: Fighter, x: number, y: number) => {
    p.x = x;
    p.y = y;
    p.vx = p.vy = 0;
  };
  place(me, 300, 450);
  place(far, 1560, 860);
  const helps = !!ability.tether?.ally;
  place(ally, helps && scene === "hits" ? 500 : 40, helps ? 450 : 860);
  const target = { x: me.x + gapFor(ability), y: me.y };
  if (scene === "hits") place(foe, target.x, target.y);
  else place(foe, 1560, 40);
  // Moves of its own start the clock clean: past any opening immunity.
  for (let i = 0; i < 10; i++) step(arena, arena.players);
  me.ult = RULES.ultMax;

  // Zero is the tick that acts on the press.
  const start = arena.time + DT;
  const now = () => round(arena.time - start);
  const events: SkillRun["events"] = [];
  const ticks: Mark[] = [];
  const spans = new Map<string, Span>();
  const seen = new Set(arena.events.map((e) => e.id));
  const zoneTick = new Map<number, number>();
  /** Zones that have struck. */
  const strikes = new Set<number>();
  const stage = new Map<number, number>();
  // (A combo mark only primes the next skill: it is no part of this one.)
  const had = new Set<string>(["mark", "stun"]);
  const live = (key: string, what: string) => {
    // A piece seen on this tick is gone on the next one at the earliest.
    const to = round(arena.time + DT - start);
    const span = spans.get(key);
    if (span) span.to = to;
    else spans.set(key, { what, from: now(), to });
  };
  const slot = press === "basic" ? -1 : press;
  let pressed = 0;
  const presses = ability.strikes?.length ?? 1;
  const mine = (id: string | undefined) =>
    id === ability.id || id === `${ability.id}-shot`;

  watch?.(overTheWire(arena), now());
  let quiet = 0;
  while (arena.time - start < LONGEST && quiet < 8) {
    const due =
      pressed < presses && pressed * 0.4 <= arena.time + DT - start + 1e-6;
    arena.submit(me, {
      ...blankInput(),
      seq: me.ack + 1,
      aimX: target.x,
      aimY: target.y,
      basic: due && press === "basic",
      skill: due ? slot : -1,
    });
    if (due) pressed++;
    if (scene === "trap" && arena.time - start >= TRAP_AFTER)
      place(foe, target.x, target.y);
    if (cut && arena.time - start >= CUT_AT) {
      if (cut === "death") me.hp = 0;
      else if (!me.statuses.some((s) => s.kind === "stun"))
        me.statuses.push({
          kind: "stun",
          until: arena.time + 1,
          nextTick: Infinity,
        });
    }
    step(arena, arena.players);
    watch?.(overTheWire(arena), now());

    let busy = pressed < presses;
    const note = (key: string, what: string) => {
      live(key, what);
      busy = true;
    };
    for (const e of arena.events) {
      if (seen.has(e.id)) continue;
      seen.add(e.id);
      if (mine(e.abilityId) || (e.kind === "land" && e.owner === "me"))
        events.push({ ...e, at: now() });
    }
    for (const z of arena.zones) {
      if (!mine(z.ability.id)) continue;
      // Thunderstorm's own zone strikes nothing: its bolts are zones too.
      const caller = z.ability.kind === "storm";
      note(`zone${z.id}`, caller ? "storm" : "zone");
      const before = zoneTick.get(z.id);
      if (before !== undefined && z.nextTick > before + 1e-6 && !caller) {
        ticks.push({ at: now(), what: "pulse" });
        strikes.add(z.id);
      }
      zoneTick.set(z.id, z.nextTick);
      if (z.ability.seed) {
        const grown = seedStage(z, arena.time);
        if (grown > (stage.get(z.id) ?? 0))
          ticks.push({ at: now(), what: "grows" });
        stage.set(z.id, grown);
      }
    }
    for (const [id, nextTick] of zoneTick) {
      if (arena.zones.some((z) => z.id === id)) continue;
      zoneTick.delete(id);
      // One that strikes again and again can on the step that ends it
      // (Aftershock's sixth shock).
      if (strikes.has(id) && nextTick <= arena.time + 1e-6)
        ticks.push({ at: now(), what: "pulse" });
    }
    for (const pr of arena.projectiles)
      if (mine(pr.ability.id)) note(`shot${pr.id}`, "shot");
    if (me.charge) note("charge", "wind-up");
    if (me.channel) note("channel", "breath");
    if (me.burrow) note("burrow", "underground");
    if (me.cyclone) note("cyclone", "blades");
    if (me.tether) note("tether", "link");
    if (me.grab) note("grab", "hold");
    if (me.clone) note("clone", "decoy");
    if (me.dashUntil > arena.time && ability.kind !== "projectile")
      note("dash", "dash");
    if (me.jumpUntil > arena.time) note("air", "airborne");
    for (const s of me.statuses) if (!had.has(s.kind)) note(s.kind, s.kind);
    for (const s of foe.statuses)
      if (s.kind === "clamp") note("clamp", "clamp");
    quiet = busy ? 0 : quiet + 1;
  }
  return {
    ability,
    character,
    events: events.sort((a, b) => a.at - b.at || a.id - b.id),
    ticks,
    spans: [...spans.values()],
  };
}
