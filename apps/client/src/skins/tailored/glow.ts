/**
 * What gives light: the rig lays each such piece's glow over its part and
 * breathes it in play (animation/assets.ts, "Glowing pieces").
 */
export const lit = (art: string, color: string, index = 0) =>
  `<g class="lume" data-lume="pulse" data-i="${index}" data-color="${color}">${art}</g>`;
