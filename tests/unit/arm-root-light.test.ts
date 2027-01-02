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
/** The picture's gradient whose id ends so: its tag and its stops. */
function gradient(name: string) {
  const [, , attributes, body] =
    art.match(
      new RegExp(`<(\\w+Gradient) id="[^"]*-${name}"([^>]*)>(.*?)</\\1>`),
    ) ?? [];
  if (!body) throw new Error(`Shadopus's picture has no gradient "${name}"`);
  const stops = [...body.matchAll(/<stop [^>]*>/g)].map(([stop]): Stop => {
    const of = (key: string) =>
      stop.match(new RegExp(` ${key}="([^"]+)"`))?.[1];
    return {
      at: Number(of("offset")),
      luma: luma(of("stop-color")!),
      alpha: Number(of("stop-opacity") ?? 1),
    };
  });
  return { attributes, stops };
}
const stopsOf = (name: string) => gradient(name).stops;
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

/** Where the skin of an arm's root has closed over the torso, at a height. */
function closesAt(arm: string, y: number) {
  const { attributes, stops } = gradient(`${arm}Root`),
    of = (key: string) =>
      Number(attributes!.match(new RegExp(` ${key}="([^"]+)"`))![1]),
    [x1, y1, x2, y2] = ["x1", "y1", "x2", "y2"].map(of) as [
      number,
      number,
      number,
      number,
    ],
    closed = stops.find(({ alpha }) => alpha === 1)!,
    [dx, dy] = [x2 - x1, y2 - y1];
  return {
    x: x1 + (closed.at * (dx ** 2 + dy ** 2) - (y - y1) * dy) / dx,
    luma: closed.luma,
  };
}

describe("the root of Shadopus's arm", () => {
  // The light lands on the left one's side.
  it.each(["armL", "armR"])("%s is as light as the torso it covers", (arm) => {
    const steps = [118, 121, 124, 127, 130].map((y) => {
      const { x, luma } = closesAt(arm, y);
      return Math.abs(luma - torsoAt(x, y));
    });
    expect(Math.max(...steps)).toBeLessThan(25);
  });
});
