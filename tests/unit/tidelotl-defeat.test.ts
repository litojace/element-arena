/**
 * Tidelotl's defeat with Reduce motion: it lies where it is and fades. It used
 * to be gone the very frame it was beaten, as if the game had lost it.
 */
import { describe, expect, it, vi } from "vitest";
import { createRaidArena } from "../../apps/server/src/raid-bosses";

interface Cue {
  dead: boolean;
  seen?: number;
  deathSink: number;
}
const cues = vi.hoisted(() => [] as Cue[]);
vi.mock("../../apps/client/src/boss-tidelotl-rig", () => ({
  paintTidelotl: (_g: unknown, cue: Cue) => void cues.push({ ...cue }),
}));
const { drawTidewyrm } =
  await import("../../apps/client/src/raid-tidewyrm-art");

/** A graphics layer that takes every call and draws nothing. */
const layer = () => {
  const g: object = new Proxy({}, { get: () => () => g });
  return g as never;
};
/** What is asked of its body in the seconds after it is beaten. */
function beaten(reduced: boolean) {
  const a = createRaidArena("TIDE", "tidewyrm");
  a.add("p", "Player", "voltkit");
  a.configure(1);
  a.start();
  const g = layer(),
    state = a.snapshot(),
    frame = 1 / 30;
  drawTidewyrm(g, state, reduced, 0);
  const won = {
    ...state,
    phase: "finished" as const,
    raid: { ...state.raid!, result: "victory" as const },
  };
  cues.length = 0;
  for (let i = 1; i <= 90; i++) drawTidewyrm(g, won, reduced, i * frame);
  return cues.map((cue) => ({ ...cue }));
}

describe("Tidelotl beaten", () => {
  it("with Reduce motion lies whole where it is, then fades away", () => {
    const fall = beaten(true),
      seen = fall.map((cue) => cue.seen!);
    expect(fall.every((cue) => cue.dead && cue.deathSink === 0)).toBe(true);
    expect(seen[0]).toBe(1);
    expect(seen[15]).toBe(1);
    expect(seen.at(-1)).toBe(0);
    seen.slice(1).forEach((now, i) => {
      expect(now).toBeLessThanOrEqual(seen[i]);
      expect(seen[i] - now).toBeLessThan(0.05);
    });
  });
  it("sinks into the lagoon otherwise", () => {
    const fall = beaten(false);
    expect(fall[0].deathSink).toBeLessThan(0.05);
    expect(fall.at(-1)!.deathSink).toBe(1);
    expect(fall.every((cue) => cue.seen === undefined)).toBe(true);
  });
});
