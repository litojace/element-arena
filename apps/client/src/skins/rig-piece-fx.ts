import type { FxParticle } from "./skin-fx";

/**
 * The collection piece a match's rig draws itself rather than
 * collection-fx.ts: Mountainborn's pebble burst (an entrance). Places with
 * no rig (the item thumbnails, the Plaza) draw this stand-in. `x`,
 * `ground`: where the feet meet the ground; `sc`: the drawing's scale (a
 * rig unit).
 */
export function rigEntrance(
  emit: (p: FxParticle) => void,
  id: string,
  x: number,
  ground: number,
  sc = 1,
) {
  if (id !== "mountainborn") return false;
  for (let i = 0; i < 22; i++) {
    const a = -Math.PI * (0.1 + Math.random() * 0.8);
    const speed = 90 + Math.random() * 150;
    emit({
      x: x + (Math.random() - 0.5) * 30 * sc,
      y: ground,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 60,
      life: 0.8 + Math.random() * 0.4,
      size: (2.5 + Math.random() * 2.5) * sc,
      color: [0x8a7a68, 0xa99782, 0x6f6152, 0xffc46b][i % 4],
      shape: "pebble",
    });
  }
  return true;
}
