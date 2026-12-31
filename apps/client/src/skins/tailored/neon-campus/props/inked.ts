/** Outlines for shapes sewn on inside a garment, where none are inherited. */
export const inked = (art: string, color: string, width = 1.8) =>
  `<g stroke="${color}" stroke-width="${width}" stroke-linejoin="round">${art}</g>`;
