import { CHAMPION_SKIN_BY_ID } from "../../../../packages/shared/src/shop";
import type { FxContext, FxShape } from "./skin-fx";

/**
 * PROTOTYPE (docs/skins/legendary-fx-proposal): a Legendary's touch on what
 * the fighter does in a fight, so its price shows in play and not only on
 * the costume and at its feet.
 *
 *  - Cast: when a skill (1–3) or a basic attack goes off, a small burst of
 *    the collection's own shape leaves the fighter's front (doubloons,
 *    petals, stars, papel picado...), drawn by the rig like every skin
 *    effect (skin-fx.ts particles, on its two Graphics layers).
 *  - Hit: its hits throw a few motes in the collection's two colours on top
 *    of the skill's own hit effect, through the effects engine
 *    (battle/legend-hit.ts), so Low's budget and the effect budget see them.
 *
 * An Epic only recolours its skills (SkinArt.skill); a Mythical keeps its
 * Awakening and its signature strike. This sits between: a few particles,
 * never a new shape for the skill itself, nothing on Low or Reduce motion.
 * One table, by collection; Nova Vanguard takes each suit's own two colours.
 */
export interface LegendTouch {
  /** The rig particle a cast throws. */
  shape: FxShape;
  /** Its colours; null: the suit's own (Nova Vanguard). */
  colors: number[] | null;
  /** The two colours of the motes a hit throws; null: the suit's own. */
  hit: [number, number] | null;
}

export const LEGEND_TOUCH: Record<string, LegendTouch> = {
  // Hex light off the suit.
  "nova-vanguard": { shape: "spark", colors: null, hit: null },
  // Doubloons, and gold glints.
  "sky-pirates": {
    shape: "coin",
    colors: [0xffd36b, 0xe0a23a],
    hit: [0xffd36b, 0xfff3c4],
  },
  // Mai and đào petals.
  "hon-viet": {
    shape: "leaf",
    colors: [0xffd84a, 0xff6a5a],
    hit: [0xffd84a, 0xff6a5a],
  },
  // Red and blue stars.
  "stars-stripes": {
    shape: "star",
    colors: [0xe8434b, 0x5b8cff, 0xffffff],
    hit: [0xe8434b, 0x5b8cff],
  },
  // Gold sand and lapis.
  "sun-dynasty": {
    shape: "dot",
    colors: [0xf2c14e, 0x3a6ad0],
    hit: [0xf2c14e, 0x3a6ad0],
  },
  // Sakura petals.
  "wa-no-kokoro": {
    shape: "leaf",
    colors: [0xffb7c8, 0xffffff],
    hit: [0xffb7c8, 0xf2c14e],
  },
  // Obang ribbons.
  arirang: {
    shape: "confetti",
    colors: [0x2f5fb8, 0xd8323a, 0xffd23a, 0xf7f4ee],
    hit: [0x2f5fb8, 0xd8323a],
  },
  // Firecracker paper, red and gold.
  "hua-yun": {
    shape: "confetti",
    colors: [0xd8323a, 0xf2c14e],
    hit: [0xd8323a, 0xf2c14e],
  },
  // Papel picado.
  "alma-mexicana": {
    shape: "confetti",
    colors: [0xff3a8a, 0xff9a1a, 0x1ab0a8, 0x8a3ad8],
    hit: [0xff3a8a, 0xff9a1a],
  },
};

/** The touch of the Legendary a fighter wears, if it wears one. */
export function legendTouchOf(
  skin: string | undefined,
): LegendTouch | undefined {
  const item = skin ? CHAMPION_SKIN_BY_ID[skin] : undefined;
  if (!item || item.rarity !== "legendary" || !item.collection)
    return undefined;
  return LEGEND_TOUCH[item.collection];
}

/**
 * A cast's burst: a fan of the collection's particles out of the fighter's
 * front, toward its aim. 6 with the ambient budget, 3 without (no Graphics
 * calls of its own: the rig draws its particles).
 */
export function castFlourish(
  ctx: FxContext,
  touch: LegendTouch,
  suit: [number, number],
) {
  const colors = touch.colors ?? suit;
  const n = ctx.ambient ? 6 : 3;
  const { sc } = ctx;
  for (let i = 0; i < n; i++) {
    const a =
      ctx.angle + (i / (n - 1) - 0.5) * 1.6 + (Math.random() - 0.5) * 0.2;
    const v = 130 + Math.random() * 80;
    ctx.emit({
      x: ctx.x + Math.cos(ctx.angle) * 10 * sc,
      y: ctx.y - 22 * sc + Math.sin(ctx.angle) * 4 * sc,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v * 0.6 - 50,
      life: 0.85,
      size: 3.4 * sc,
      color: colors[i % colors.length],
      to: touch.colors ? undefined : 0xffffff,
      shape: touch.shape,
      spin: (Math.random() - 0.5) * 10,
      drag: 2.5,
      fadeIn: 0.05,
      grow: 0.7,
    });
  }
}
