import { RULES, type Fighter, type Snapshot } from "@arena/shared";

/**
 * Skills that hold on to something in a fighter's state, or in the air,
 * instead of leaving a zone: where each is now, and until when (the match's
 * clock).
 */
export type HeldBy =
  /** The caster's breath (Crest Flare, Frost Breath). */
  | "breath"
  /** The caster's link to somebody (Gill Siphon, Live Wire, Sunlink). */
  | "link"
  /** The caster's double (Tide Double). */
  | "double"
  /** A charge clamped on somebody (Static Clamp). */
  | "clamp"
  /** Somebody the caster holds, about to be thrown (Kraken Grasp). */
  | "grab"
  /** The caster stands braced (Grudge Thump). */
  | "brace"
  /** The caster is hidden (Ink Cloud): a bed for its own player only. */
  | "stealth"
  /** A shot that comes back to its thrower (Bush Boomerang). */
  | "boomerang";

export interface Hold {
  x: number;
  y: number;
  until: number;
  /** On its way back: it sounds again as it turns. */
  back?: boolean;
}

const at = ({ x, y }: { x: number; y: number }, until: number): Hold => ({
  x,
  y,
  until,
});
/** A status the caster has on itself, while it stands. */
const status =
  (kind: Fighter["statuses"][number]["kind"]): Finder =>
  (caster) => {
    // A knocked-out fighter keeps its statuses until they run out.
    if (caster.hp <= 0 || caster.out) return undefined;
    const own = caster.statuses.find((s) => s.kind === kind);
    return own && at(caster, own.until);
  };
/** A boomerang this near its thrower is caught (simulation.ts, px). */
const CAUGHT = RULES.radius + 6;

type Finder = (
  caster: Fighter,
  slot: number,
  now: Snapshot,
) => Hold | undefined;

const HOLDS: Record<HeldBy, Finder> = {
  breath: (caster, slot) =>
    caster.channel?.skill === slot
      ? at(caster, caster.channel.until)
      : undefined,
  link: (caster, slot) =>
    caster.tether?.skill === slot ? at(caster, caster.tether.until) : undefined,
  double: ({ clone }) => clone && at(clone, clone.until),
  clamp: (caster, _slot, { players }) => {
    for (const p of players) {
      const clamp = p.statuses.find(
        (s) => s.kind === "clamp" && s.by === caster.id,
      );
      if (!clamp) continue;
      // Hidden, with the charge still on it: its place is nobody's to hear.
      return at(isHidden(p) ? caster : p, clamp.until);
    }
    return undefined;
  },
  grab: (caster, slot) =>
    caster.grab?.skill === slot ? at(caster, caster.grab.at) : undefined,
  brace: status("brace"),
  stealth: status("stealth"),
  boomerang: (caster, _slot, { projectiles, time }) => {
    const shot = projectiles.find(
      (s) => s.owner === caster.id && s.ability.boomerang,
    );
    if (!shot) return undefined;
    // Out for what is left of its range, then home to where they stand now.
    const speed = Math.hypot(shot.vx, shot.vy) || shot.ability.speed,
      out = shot.back ? 0 : Math.max(0, shot.remaining) / speed;
    const home =
      Math.hypot(
        shot.x + shot.vx * out - caster.x,
        shot.y + shot.vy * out - caster.y,
      ) - CAUGHT;
    return {
      ...at(shot, time + out + Math.max(0, home) / speed),
      back: !!shot.back,
    };
  },
};

/** In stealth: the screen shows their foes nothing of them. */
export const isHidden = (p: Fighter) =>
  p.statuses.some((s) => s.kind === "stealth");

/** What the caster's skill in this slot holds now, if anything. */
export const heldNow = (
  by: HeldBy,
  caster: Fighter,
  slot: number,
  now: Snapshot,
) => HOLDS[by](caster, slot, now);

/**
 * Held things whose end is something that happens, however early: a link
 * lets go, a double bursts. A breath cut short only stops.
 */
export const LETS_GO: ReadonlySet<HeldBy> = new Set(["link", "double"]);

export const isHeldBy = (held: string | undefined): held is HeldBy =>
  !!held && held in HOLDS;

/** Skills that move their caster, by when the move they started is over. */
export const MOVES = {
  /** In the air (Static Glide). */
  glide: (p: Fighter) => p.jumpUntil,
  /** Charging along the floor (Burrow Rush, Landslide). */
  rush: (p: Fighter) => p.dashUntil,
} as const;
export type MovedBy = keyof typeof MOVES;
export const isMovedBy = (held: string | undefined): held is MovedBy =>
  !!held && held in MOVES;
