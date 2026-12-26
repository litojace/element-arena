/** A plain five-pointed star, its middle at (0, 0). */
export const star = (r: number, inner = 0.45) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI * i) / 5,
      far = i % 2 ? r * inner : r;
    return `${(Math.sin(a) * far).toFixed(2)} ${(-Math.cos(a) * far).toFixed(2)}`;
  }).join("L")}Z`;
