import { describe, expect, it } from "vitest";
import type { Frame } from "../../apps/client/src/skins/epic-signature-fx";
import { commandFlagsMotif } from "../../apps/client/src/skins/ultimate-motifs/command-flags";
import { goldenBambooMotif } from "../../apps/client/src/skins/ultimate-motifs/golden-bamboo";
import { palmHatMotif } from "../../apps/client/src/skins/ultimate-motifs/palm-hat";

const MOTIFS = {
  "golden bamboo": goldenBambooMotif,
  "palm hat": palmHatMotif,
  "command flags": commandFlagsMotif,
};
/** Graphics calls a frame: the costliest of the ones they replaced took 22. */
const MOST_CALLS = { full: 22, compact: 18 };

/** Every call a motif makes on the layer behind the fighter. */
function drawn(motif: (f: Frame) => void, frame: Partial<Frame> = {}) {
  const calls: [name: string, ...args: any[]][] = [];
  const under: any = new Proxy(
    {},
    {
      get:
        (_, name: string) =>
        (...args: unknown[]) => {
          calls.push([name, ...args]);
          return under;
        },
    },
  );
  motif({
    under,
    get g() {
      throw new Error("a motif stays behind the fighter, off its face");
    },
    x: 200,
    y: 174,
    body: 158,
    chest: 154,
    ground: 174,
    headX: 200,
    headY: 120,
    headCY: 135,
    headR: 15,
    s: 1.35,
    t: 1000,
    fx: 0,
    fy: 1,
    full: true,
    boost: 1,
    ...frame,
  } as Frame);
  return calls;
}

describe("Hồn Việt's motifs drawn from the tailored costumes", () => {
  it.each(Object.entries(MOTIFS))(
    "%s: stays behind the fighter and within its drawing budget",
    (_, motif) => {
      for (const t of [0, 333, 2900])
        for (const boost of [0.6, 1, 1.7]) {
          const full = drawn(motif, { t, boost }).length;
          expect(full).toBeLessThanOrEqual(MOST_CALLS.full);
          const low = drawn(motif, { t, boost, full: false }).length;
          expect(low).toBeGreaterThan(8);
          expect(low).toBeLessThanOrEqual(MOST_CALLS.compact);
        }
    },
  );

  it("the four flags change sides from behind", () => {
    const sideOf = (fy: number, color: number) => {
      const calls = drawn(commandFlagsMotif, { fy });
      const at = calls.findIndex(([n, c]) => n === "fillStyle" && c === color);
      return Math.sign(calls[at + 1][1][0].x - 200);
    };
    for (const color of [0x2f9a55, 0xf2c230, 0x2f6fc4, 0xdc2f2f])
      expect(sideOf(-1, color)).toBe(-sideOf(1, color));
  });

  it("the bamboo stands away from the paw that holds one", () => {
    // Its cut foot: right of the fighter from in front, left of it from behind.
    const foot = (fy: number) =>
      drawn(goldenBambooMotif, { fy }).find(([n]) => n === "fillEllipse")![1];
    expect(foot(1)).toBeGreaterThan(200);
    expect(foot(-1)).toBeLessThan(200);
  });
});
