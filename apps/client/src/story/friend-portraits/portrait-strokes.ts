/**
 * The strokes the friends' portraits' props are drawn with (portrait-props.ts).
 */
export const line = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const fill = (d: string, color: string) =>
  `<path d="${d}" fill="${color}" stroke="none"/>`;
