import type { Fx } from "../fx-engine";
import { legendTouchOf } from "../skins/legend-touch";

/**
 * PROTOTYPE (docs/skins/legendary-fx-proposal): a Legendary's hit throws a
 * few streaks in its collection's two colours on top of the skill's own hit
 * effect (skins/legend-touch.ts). Through the effects engine, and only when
 * it is lavish (High and Medium, not Reduce motion), so Low keeps the
 * skill's own hit alone. Sparks are Graphics lines: no glow sprite, so no
 * glow cover; six particles a hit.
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
  // Streaks: a white core with the colour round it, so they read on a
  // light court as well as a dark one (small motes vanished on wood).
  fx.burst({
    x,
    y,
    z: 18,
    count: 6,
    kind: "spark",
    color: colors,
    speed: [120, 260],
    up: [90, 210],
    life: [0.3, 0.5],
    size: [1.6, 2.4],
    grav: 420,
    drag: 2.2,
  });
}
