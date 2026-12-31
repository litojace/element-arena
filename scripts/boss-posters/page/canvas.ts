export function blank(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  return canvas;
}
export const context = (canvas: HTMLCanvasElement) => canvas.getContext("2d")!;
