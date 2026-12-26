/**
 * The blasts marked on the ground that a filmed fighter stands in (README.md
 * here), for play.ts: nobody waits in a warning circle for its blow.
 */
import { hostileZone, markOf } from "../../../apps/server/src/bot";
import { RULES } from "../../../packages/shared/src/index";

export type Mark = { x: number; y: number; radius: number };
/** Raid attacks whose warning is one whole circle a blow falls on. */
const RAID_CIRCLES = ["falling-stars"];

/** A foe's zone that hurts whoever stays in it, and stays where it lies. */
const burns = ({ ability }: any) =>
  ability.kind === "zone" && ability.damage > 0 && !ability.follow;

/** The nearest mark over a seat that it has had `sees` seconds to notice. */
export function markOver(
  arena: any,
  seat: string,
  sees: number,
): Mark | undefined {
  const me = arena.players.find((p: any) => p.id === seat);
  if (!me || me.hp <= 0) return undefined;
  const thrown = arena.zones
    .filter((z: any) => hostileZone(arena, me, z) && (markOf(z) || burns(z)))
    .map(({ x, y, radius, born, until, ability }: any) => ({
      x,
      y,
      radius,
      // Not every zone says when it was thrown.
      from: born ?? until - ability.duration,
    }));
  const raid = (arena.raid?.warnings ?? [])
    .filter((w: any) => RAID_CIRCLES.includes(w.kind))
    .map(({ x, y, radius, startedAt }: any) => ({
      x,
      y,
      radius,
      from: startedAt,
    }));
  const off = ({ x, y }: Mark) => Math.hypot(me.x - x, me.y - y);
  const [near] = [...thrown, ...raid]
    .filter(
      (m) => arena.time - m.from >= sees && off(m) < m.radius + RULES.radius,
    )
    .sort((a, b) => off(a) - off(b));
  return near && { x: near.x, y: near.y, radius: near.radius };
}
