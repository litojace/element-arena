/**
 * v9's shadows on the stage: one soft shape per lamp, in the floor's own
 * violet. A figure's silhouette is rounded first, so fins, spikes and ears
 * don't stretch into streaks across the floor; it is darkest where it joins
 * the feet and fades as it falls away.
 */
import { px } from "../v7/kit";
import type { ThrowShadows } from "../v8/cast";

/** How far aside a shadow leans at most (tangent): further, a head is a smear. */
const MOST_LEAN = 1.5;
/** How dark a shadow is beside version 8's: its violet is lighter than their black. */
const LIGHTER = 1.05;

/** The silhouette closed over its gaps and rounded, all in one color. */
const rounded = (id: string, h: number, color: string) => {
  const f = (share: number) => (h * share).toFixed(1);
  return (
    `<svg width="0" height="0" style="position:absolute"><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur in="SourceAlpha" stdDeviation="${f(0.055)}"/>` +
    `<feComponentTransfer result="round"><feFuncA type="linear" slope="6" intercept="-2.2"/></feComponentTransfer>` +
    `<feFlood flood-color="${color}"/><feComposite in2="round" operator="in"/></filter></svg>`
  );
};

let count = 0;
/** ThrowShadows (v8/cast.ts), softly. */
export const softShadows =
  (color: string): ThrowShadows =>
  (draw, feet, h, casts, z) => {
    const id = `soft-shadow-${++count}`;
    const w = h * 1.9;
    const top = h * 1.2;
    const box = h * 1.3;
    const below = box - top;
    const figure = `<div style="position:absolute;inset:0;filter:url(#${id})">${draw(w / 2, top)}</div>`;
    const layers = casts.map(({ lean, length, dark }) => {
      const aside = Math.max(-MOST_LEAN, Math.min(MOST_LEAN, lean));
      const angle = (Math.atan(aside) * 180) / Math.PI;
      const mask = `linear-gradient(to top, #000 ${px(below + h * 0.1)}, rgba(0,0,0,.8) ${px(below + h * 0.55)}, rgba(0,0,0,.4) ${px(below + h)})`;
      return `<div style="position:absolute;left:${px(feet.x - w / 2)};top:${px(feet.y - top)};width:${px(w)};height:${px(box)};transform-origin:50% ${px(top)};transform:skewX(${angle.toFixed(1)}deg) scaleY(${length});filter:blur(${px(h * 0.012)}) opacity(${(dark * LIGHTER).toFixed(2)});mask-image:${mask};-webkit-mask-image:${mask};z-index:${z};pointer-events:none">${figure}</div>`;
    });
    // Under the soles, where no light reaches: it ties the shadows to the feet.
    const contact = `<div style="position:absolute;left:${px(feet.x - h * 0.27)};top:${px(feet.y - h * 0.035)};width:${px(h * 0.54)};height:${px(h * 0.065)};border-radius:50%;background:${color};filter:blur(${px(h * 0.012)});opacity:.6;z-index:${z};pointer-events:none"></div>`;
    return rounded(id, h, color) + layers.join("") + contact;
  };
