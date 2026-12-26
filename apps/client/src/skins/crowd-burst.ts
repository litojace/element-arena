import { EPIC_SIGNATURES } from "./epic-signature-fx";
import { legendMoments } from "./legend-moments";
import type { SkinArt } from "./skin-art";
import type { FxContext, FxShape } from "./skin-fx";

/**
 * What a skin with a scene of its own shows in the Plaza's crowd, where the
 * scene stays out (own-scene.ts): a few large motes in its colours and its own
 * shape, thrown up round the head from behind, whole for half a second. The
 * Plaza draws a fighter a third the size a match does, so they are bigger
 * than a match's motes, which were single pixels there.
 */
const MOTES = 9,
  LIFE_S = 1.1,
  SIZE = 8.2,
  SPEED = 135;

export function crowdBurst(ctx: FxContext, art: SkinArt) {
  if (ctx.sceneOut !== "crowd") return;
  const look = burstOf(art, ctx.celebrating);
  if (!look || !(ctx.greeting || ctx.celebrating)) return;
  for (let i = 0; i < MOTES; i++) {
    // A fan over the head, from one shoulder to the other.
    const a = Math.PI * (1.04 + (0.92 * i) / (MOTES - 1)),
      far = i % 2 ? 1 : 0.78;
    ctx.emit({
      x: ctx.x,
      y: ctx.headY + 14 * ctx.sc,
      vx: Math.cos(a) * SPEED * far * ctx.sc,
      vy: Math.sin(a) * SPEED * far * ctx.sc,
      life: LIFE_S,
      size: SIZE * ctx.sc,
      color: look.colors[i % look.colors.length],
      shape: look.shape,
      spin: i % 2 ? 3 : -3,
      behind: true,
      drag: 2.2,
      fadeIn: 0.08,
      hold: 0.5,
      grow: 0.8,
    });
  }
}

/** Its shape and colours; none for a skin whose scene isn't what stays out
 *  (a Legendary's landing plays in a crowd too). */
function burstOf(
  art: SkinArt,
  winning: boolean,
): { shape: FxShape; colors: number[] } | undefined {
  if ((art.mythic || art.goldmend) && art.skill !== undefined)
    return { shape: "star", colors: [art.skill, 0xffffff] };
  const sig = art.signature ? EPIC_SIGNATURES[art.signature] : undefined;
  if (!winning || !sig || !legendMoments(art.signature!)) return undefined;
  // Its trail's bright colours: dark and tan motes looked like dust.
  const own = art.trail?.colors ?? [sig.c, sig.h],
    bright = [...new Set(own)].filter(isBright);
  return {
    shape: sig.burst,
    colors: bright.length > 1 ? bright : [...bright, 0xffffff],
  };
}

/** Whether its strongest channel is near full: not a black, brown or navy. */
function isBright(color: number) {
  return Math.max(color >> 16, (color >> 8) & 255, color & 255) >= 180;
}
