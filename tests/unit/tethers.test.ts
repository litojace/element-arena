import { CHARACTERS, type CharacterId, type Fighter } from "@arena/shared";
import { beforeEach, describe, expect, it, vi } from "vitest";

type Ends = { tx: number; ty: number };

/** Every line drawn: which one, and where it ends. */
const drawn: { line: string; to: number[]; strain?: number }[] = [];
const note =
  (line: string) =>
  (_scene: unknown, ...a: number[]) =>
    drawn.push({ line, to: [a[2], a[3]], strain: a[6] });
vi.mock("../../apps/client/src/phaser-runtime", () => ({
  kit: {
    holdSunlink: (_scene: unknown, _id: string, to: Ends) =>
      drawn.push({ line: "sunlink", to: [to.tx, to.ty] }),
    drawLiveWire: note("live-wire"),
    drawSiphon: note("gill-siphon"),
  },
}));
const { drawTether } = await import("../../apps/client/src/battle/tethers");
const { setState } = await import("../../apps/client/src/app/app-state");

const fighter = (id: string, stealth: boolean, more: Partial<Fighter> = {}) =>
  ({
    id,
    hp: 100,
    statuses: stealth ? [{ kind: "stealth", until: 9 }] : [],
    ...more,
  }) as unknown as Fighter;

/** What `me` sees of a line from `caster` to `target`, 200 px away. */
function lineTo(champion: CharacterId, target: Fighter) {
  const skill = CHARACTERS[champion].skills.findIndex((s) => s.tether),
    caster = fighter("caster", false, {
      character: champion,
      tether: { target: target.id, until: 9, nextTick: 0, skill },
    });
  setState({ players: [caster, target] } as never);
  drawTether(
    { positions: new Map([[target.id, { x: 300, y: 100 }]]) } as never,
    {
      viewer: { id: "caster", allied: (p) => p.id !== "foe" },
      caster,
      at: { x: 100, y: 100 },
      lift: 30,
      now: 0,
    },
  );
  return drawn;
}

describe("the line from a caster to who it holds", () => {
  beforeEach(() => void (drawn.length = 0));

  it.each([
    ["tidefin", "gill-siphon"],
    ["coilemur", "live-wire"],
  ] as const)(
    "%s's %s ends at its target, and nowhere once it hides",
    (id, line) => {
      expect(lineTo(id, fighter("foe", false))).toMatchObject([
        { line, to: [300, 100] },
      ]);
      drawn.length = 0;
      expect(lineTo(id, fighter("foe", true))).toEqual([]);
    },
  );

  it("still ties Sunlink to a partner in stealth", () => {
    expect(lineTo("sunbara", fighter("ally", true))).toMatchObject([
      { line: "sunlink", to: [300, 100] },
    ]);
  });

  it("strains Live Wire by how far they stand apart, jump or not", () => {
    const { yank } = CHARACTERS.coilemur.skills.find((s) => s.tether)!.tether!;
    expect(lineTo("coilemur", fighter("foe", false))[0].strain).toBeCloseTo(
      200 / yank!.at,
    );
  });
});
