/**
 * How a light lives: a lamp breathes, scales catch the light in turn, thread
 * and silver twinkle now and then. Each one fades in and out; the rig's hard
 * "blink" is for neon, so no garment has it.
 */
export type Glow = "pulse" | "chase" | "twinkle";
/**
 * What gives light: the rig lays each such piece's glow over its part and
 * fades it in play (animation/assets.ts, "Glowing pieces"). Even and odd
 * `index`es take turns; each kind and turn is one more texture for its part,
 * dearer to paint than the part itself, so a piece takes turns only where the
 * eye can follow them.
 */
export const lit = (
  art: string,
  color: string,
  kind: Glow = "pulse",
  index = 0,
) =>
  `<g class="lume" data-lume="${kind}" data-i="${index}" data-color="${color}">${art}</g>`;
/**
 * A Mythical's one living light: what its champion holds. A light layer laid on
 * by adding breaks the rig's batch, two more draws a fighter; this one is laid
 * on as any other picture is, so it costs one texture. All its other lights are
 * painted lit. Yours breathes at every level; another's on High alone, painted
 * lit below it (battle-quality.ts, `livingLights`).
 */
export const livingLight = (art: string, color: string) =>
  `<g class="lume" data-lume="pulse" data-i="0" data-living="1" data-color="${color}">${art}</g>`;
/** A copy of a drawing whose glowing pieces are drawn, but give no light. */
export const withoutLights = (art: string) =>
  art.replaceAll('<g class="lume" ', "<g ");
