/** The Plaza's darker rim, over the whole screen. */
export function drawVignette(
  g: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  const x = width / 2,
    y = height / 2,
    rim = g.createRadialGradient(x, y, height * 0.45, x, y, height * 0.95);
  rim.addColorStop(0, "rgba(0,0,0,0)");
  rim.addColorStop(1, "rgba(5,10,25,.35)");
  g.fillStyle = rim;
  g.fillRect(0, 0, width, height);
}
