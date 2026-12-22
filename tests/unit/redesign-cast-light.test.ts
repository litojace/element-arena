import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { fakeRig, type Drawn } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));
const IDS = Object.keys(CHARACTERS) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

const START = 50_000;
/** Every frame of a basic attack, from just before it to well after. */
function basic(id: CharacterId) {
  const { frame, start } = fakeRig(id);
  frame(START - 16);
  start("basic", START);
  return Array.from({ length: 40 }, (_, at) => frame(START + at * 16));
}
/** Today's pale ring where a move leaves. */
const rings = (frame: Drawn[]) =>
  frame.filter(([name]) => name === "strokeCircle").length;
/**
 * How bright the light at its hand is: the white heart of a stack of fills
 * round one point, the outermost in the champion's own color.
 */
function light(frame: Drawn[], color: number) {
  const fills = frame.flatMap(([name, args], i) =>
    name === "fillStyle" && frame[i + 1]?.[0] === "fillCircle"
      ? [{ color: args[0], alpha: args[1], at: frame[i + 1][1].join() }]
      : [],
  );
  const where = (at: string) => at.split(",").slice(0, 2).join();
  return fills.reduce(
    (most, fill) =>
      fill.color === 0xffffff &&
      fills.some((f) => f.color === color && where(f.at) === where(fill.at))
        ? Math.max(most, fill.alpha)
        : most,
    0,
  );
}

describe("a redesigned champion's cast", () => {
  it.each(IDS)("%s: has a light at the hand in place of the ring", (id) => {
    const today = basic(id);
    useRedesign(id, POLISHED[id]!);
    const now = basic(id);
    expect(Math.max(...today.map(rings))).toBeGreaterThan(
      Math.max(...now.map(rings)),
    );
    const { color } = CHARACTERS[id],
      lit = now.map((frame) => light(frame, color));
    expect(Math.max(...lit)).toBeGreaterThan(0.3);
    // It swells and fades, and is gone after.
    for (let i = 1; i < lit.length; i++)
      expect(Math.abs(lit[i] - lit[i - 1])).toBeLessThan(0.25);
    expect(lit.at(-1)).toBe(0);
  });
});
