import { dot, line } from "../../../../champion-redesign/kit";

/**
 * A small round sun with short points, round (0, 0). Its points stop close to
 * the disc: rays that ran on to an edge would read as a wartime flag.
 */
export const smallSun = (size: number, ink: string, edge = 2) => {
  const POINTS = 10;
  const d = `M${Array.from({ length: POINTS * 2 }, (_, i) => {
    const a = (Math.PI * i) / POINTS - Math.PI / 2,
      r = size * (i % 2 ? 0.72 : 1);
    return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join("L")}Z`;
  return (
    `<path d="${d}" fill="#ffc62e" stroke="${ink}" stroke-width="${edge}" stroke-linejoin="round"/>` +
    dot(0, 0, size * 0.6, size * 0.6, "#fff2a8") +
    line(
      `M${-size * 0.32} ${-size * 0.12}Q${-size * 0.24} ${-size * 0.34} 0 ${-size * 0.38}`,
      "#ffffff",
      1.2,
    )
  );
};
