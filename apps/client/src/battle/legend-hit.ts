import type { Fx } from "../fx-engine";
import { legendTouchOf } from "../skins/legend-touch";

/**
 * PROTOTYPE (docs/skins/legendary-fx-proposal): a Legendary's hit throws a
 * few motes in its collection's two colours on top of the skill's own hit
 * effect (skins/legend-touch.ts). Through the effects engine, and only when
 * it is lavish (High and Medium, not Reduce motion), so Low keeps the
 * skill's own hit alone. Motes are Graphics dots: no glow sprite, so no
 * glow cover; five particles a hit.
 */
export function legendHit(
  fx: Fx,
  owner:
    | {
        character: string;
        championLooks?: Partial<Record<string, { skin: string }>>;
      }
    | undefined,
  x: number,
  y: number,
  skillColor: number | undefined,
) {
  if (!owner || !fx.lavish) return;
  const touch = legendTouchOf(owner.championLooks?.[owner.character]?.skin);
  if (!touch) return;
  const colors = touch.hit ?? [skillColor ?? 0xffffff, 0xffffff];
  fx.burst({
    x,
    y,
    z: 16,
    count: 5,
    kind: "mote",
    color: colors,
    speed: [50, 130],
    up: [60, 150],
    life: [0.35, 0.6],
    size: [1.4, 2.2],
    grav: 320,
    drag: 1.8,
  });
}
