// Shadopus's arms grow out of its skin: where an arm's root has closed over the
// torso it is as light as the torso is there, or the light on the chest ends in
// a straight edge (1 Jan 2027, seen on its portrait at 6x).
import { describe, expect, it } from "vitest";
import { creatureSvg } from "../../apps/client/src/creature-design";

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255);
};
const art = creatureSvg("shadopus");
interface Stop {
  at: number;
  luma: number;
  alpha: number;
}
/** The stops of the picture's gradient whose id ends so. */
function stopsOf(name: string): Stop[] {
  const body = art.match(
    new RegExp(`<(\\w+Gradient) id="[^"]*-${name}"[^>]*>(.*?)</\\1>`),
  )?.[2];
  if (!body) throw new Error(`Shadopus's picture has no gradient "${name}"`);
  return [...body.matchAll(/<stop [^>]*>/g)].map(([stop]) => {
    const of = (key: string) =>
      stop.match(new RegExp(` ${key}="([^"]+)"`))?.[1];
    return {
      at: Number(of("offset")),
      luma: luma(of("stop-color")!),
      alpha: Number(of("stop-opacity") ?? 1),
    };
  });
}
/** A gradient's stops, read at a place along it. */
function readAt(stops: Stop[], at: number): Omit<Stop, "at"> {
  const next = Math.max(
      1,
      stops.findIndex((s) => s.at >= at),
    ),
    [a, b] = [stops[next - 1]!, stops[next]!],
    u = (at - a.at) / (b.at - a.at);
  return {
    luma: a.luma + (b.luma - a.luma) * u,
    alpha: a.alpha + (b.alpha - a.alpha) * u,
  };
}
/** The torso's own light at a place: its coat (soft.ts, bodyCoat) under the
 *  head's shade (underHead). */
function torsoAt(x: number, y: number) {
  const coat = readAt(stopsOf("body"), Math.hypot(x - 90.88, y - 133) / 61.56),
    shade = readAt(stopsOf("underHead"), (y - 112) / 24);
  return coat.luma + (shade.luma - coat.luma) * shade.alpha;
}

describe("the root of Shadopus's arm", () => {
  it.each([
    // The light lands on this side.
    ["armL", 81.5],
    ["armR", 118.5],
  ])("%s is as light as the torso it covers", (arm, x) => {
    const heights = [118, 121, 124, 127, 130],
      torso =
        heights.reduce((sum, y) => sum + torsoAt(x, y), 0) / heights.length,
      closed = stopsOf(`${arm}Root`).find(({ alpha }) => alpha === 1)!;
    expect(Math.abs(closed.luma - torso)).toBeLessThan(10);
  });
});
