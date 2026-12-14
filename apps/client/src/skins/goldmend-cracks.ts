import { GLAZE } from "./goldmend-look";

/**
 * The Goldmend's cracks mended in gold (the `kintsugi` pattern, masked to
 * the champion's own head, body and limbs by the rig). The owner's choice
 * (14 Dec, variant B, "làm đường nứt vàng đậm hơn"): the champion keeps its
 * own colours under a light glaze, and bold gold lines run across it, each
 * an ink edge round a wide gold line round a bright core, so they read at battle
 * size on any body. More cracks are mended at each Awakening stage (5, 8,
 * 11), the earlier ones staying where they were; at Stage III the gold
 * glows softly (a pulsing `lume`, which the rig lights).
 */
const CRACKS_AT = [0, 5, 8, 11] as const;
const r1 = (v: number) => +v.toFixed(1);

export function kintsugiCracks(
  random: () => number,
  gold: string,
  core: string,
  stage: number,
): string {
  const lines: string[] = [];
  // Every crack is drawn from the stream, so the first ones are the same at
  // every stage.
  for (let i = 0; i < CRACKS_AT[3]; i++) {
    let x = 10 + random() * 180,
      y = -4 + random() * 186;
    let d = `M${r1(x)} ${r1(y)}`;
    for (let k = 0; k < 4; k++) {
      x += (random() - 0.5) * 20;
      y += 4 + random() * 9;
      d += `L${r1(x)} ${r1(y)}`;
      if (random() < 0.3)
        d += `M${r1(x)} ${r1(y)}l${r1((random() - 0.5) * 10)} ${r1(3 + random() * 4)}M${r1(x)} ${r1(y)}`;
    }
    lines.push(d);
  }
  const shown = lines.slice(0, CRACKS_AT[Math.max(1, Math.min(3, stage))]);
  const stroke = (d: string, color: string, width: number, extra = "") =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none"${extra}/>`;
  const edges = shown.map((d) => stroke(d, GLAZE.ink, 4.4)).join("");
  const gilt = shown.map((d) => stroke(d, gold, 3)).join("");
  const cores = shown
    .map((d) => stroke(d, core, 0.9, ' opacity=".9"'))
    .join("");
  const glow =
    stage >= 3
      ? `<g class="lume" data-lume="pulse" data-i="4" data-color="${gold}">${gilt}</g>`
      : gilt;
  return edges + glow + cores;
}
