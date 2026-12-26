export type Pt = { x: number; y: number };
/** A layer that keeps each shape filled on it in one tone, and its colour. */
export function paper() {
  const shapes: { color: number; points: Pt[] }[] = [];
  let color = 0,
    oneTone = true;
  const g: any = {
    fillStyle: (c: number) => ((color = c), (oneTone = true), g),
    fillGradientStyle: () => ((oneTone = false), g),
    fillPoints: (points: Pt[]) => {
      if (oneTone) shapes.push({ color, points });
      return g;
    },
    save: () => g,
    restore: () => g,
    translateCanvas: () => g,
    scaleCanvas: () => g,
  };
  return { g, shapes };
}
/** How much floor a shape covers. */
export const area = (points: Pt[]) =>
  Math.abs(
    points.reduce((sum, p, i) => {
      const q = points[(i + 1) % points.length];
      return sum + p.x * q.y - q.x * p.y;
    }, 0) / 2,
  );
