import type { Fighter } from "@arena/shared";

/**
 * Skills that hold on to something in a fighter's state instead of leaving
 * a zone: where each is now, and until when (the match's clock).
 */
export type HeldBy =
  /** The caster's breath (Crest Flare, Frost Breath). */
  | "breath"
  /** The caster's link to somebody (Gill Siphon, Live Wire). */
  | "link"
  /** The caster's double (Tide Double). */
  | "double"
  /** A charge clamped on somebody (Static Clamp). */
  | "clamp";

export interface Hold {
  x: number;
  y: number;
  until: number;
}

const at = ({ x, y }: { x: number; y: number }, until: number): Hold => ({
  x,
  y,
  until,
});

const HOLDS: Record<
  HeldBy,
  (caster: Fighter, slot: number, players: Fighter[]) => Hold | undefined
> = {
  breath: (caster, slot) =>
    caster.channel?.skill === slot
      ? at(caster, caster.channel.until)
      : undefined,
  link: (caster, slot) =>
    caster.tether?.skill === slot ? at(caster, caster.tether.until) : undefined,
  double: ({ clone }) => clone && at(clone, clone.until),
  clamp: (caster, _slot, players) => {
    for (const p of players) {
      const clamp = p.statuses.find(
        (s) => s.kind === "clamp" && s.by === caster.id,
      );
      if (clamp) return at(p, clamp.until);
    }
    return undefined;
  },
};

/** What the caster's skill in this slot holds now, if anything. */
export const heldNow = (
  by: HeldBy,
  caster: Fighter,
  slot: number,
  players: Fighter[],
) => HOLDS[by](caster, slot, players);

/**
 * Held things whose end is something that happens, however early: a link
 * lets go, a double bursts. A breath cut short only stops.
 */
export const LETS_GO: ReadonlySet<HeldBy> = new Set(["link", "double"]);

export const isHeldBy = (held: string | undefined): held is HeldBy =>
  !!held && held in HOLDS;
