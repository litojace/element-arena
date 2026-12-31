import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId, type Snapshot } from "@arena/shared";
import type { HeldBy } from "../../apps/client/src/skill-audio/held";
import type { SkillKit } from "../../apps/client/src/skill-audio/kit";
import {
  SkillTracker,
  type SkillBed,
  type SkillCue,
} from "../../apps/client/src/skill-audio/skill-tracker";
import {
  CUT_AT,
  runSkill,
  type Cut,
  type Press,
  type Scene,
} from "../../scripts/skill-sfx/skill-timing";

/**
 * Skills that hold on to something in a fighter's state (held.ts), read from
 * the real simulation: the bed is there exactly as long as the hold, where it
 * is, and closes only when the skill lets go.
 */
const TICK = 1 / 30;
const part = { clips: ["any"], db: -20 };
const holding = (by: HeldBy): SkillKit => ({
  cast: part,
  shots: { hit: part },
  bed: { clip: "any", db: -25, while: by, rise: 0.1, fall: 0.1 },
  end: part,
});

function follow(
  [id, press, by]: [CharacterId, Press, HeldBy],
  scene: Scene,
  cut?: Cut,
  change: (s: Snapshot, at: number) => Snapshot = (s) => s,
) {
  const kit = holding(by),
    skill = CHARACTERS[id].skills[press as number].id;
  const tracker = new SkillTracker((a) => (a === skill ? kit : undefined));
  const beds: (SkillBed & { at: number; left: number; s: Snapshot })[] = [];
  const cues: (SkillCue & { at: number })[] = [];
  runSkill(id, press, scene, cut, (snapshot, at) => {
    const s = change(snapshot, at);
    const moment = tracker.observe(s);
    for (const b of moment.beds)
      if (b.owner === "me") beds.push({ ...b, at, left: b.until - s.time, s });
    for (const c of moment.cues) if (c.owner === "me") cues.push({ ...c, at });
  });
  const ends = cues.filter((c) => c.part === "end").map((c) => c.at);
  return { beds, cues, ends, from: beds[0]?.at, to: beds.at(-1)?.at };
}
const BREATH: [CharacterId, Press, HeldBy] = ["glacelle", 2, "breath"];
const LINK: [CharacterId, Press, HeldBy] = ["tidefin", 0, "link"];
const DOUBLE: [CharacterId, Press, HeldBy] = ["tidefin", 2, "double"];
const CLAMP: [CharacterId, Press, HeldBy] = ["coilemur", 1, "clamp"];
const GRAB: [CharacterId, Press, HeldBy] = ["shadopus", 3, "grab"];
const BRACE: [CharacterId, Press, HeldBy] = ["wombolder", 2, "brace"];
const STEALTH: [CharacterId, Press, HeldBy] = ["shadopus", 2, "stealth"];
const COUNTER: [CharacterId, Press, HeldBy] = ["auralynx", 2, "counter"];
const SHIELD: [CharacterId, Press, HeldBy] = ["mystowl", 2, "shield"];
const EMPOWER: [CharacterId, Press, HeldBy] = ["lumoth", 2, "empower"];
const SHELL: [CharacterId, Press, HeldBy] = ["terradon", 1, "shell"];
const GIANT: [CharacterId, Press, HeldBy] = ["terradon", 3, "giant"];
const BURROW: [CharacterId, Press, HeldBy] = ["pangrove", 2, "burrow"];
const CYCLONE: [CharacterId, Press, HeldBy] = ["pangrove", 3, "cyclone"];
const BOOMERANG: [CharacterId, Press, HeldBy] = ["wombolder", 1, "boomerang"];

describe("a skill held in a fighter's state", () => {
  it.each([
    ["breath", BREATH],
    ["link", LINK],
    ["double", DOUBLE],
    ["clamp", CLAMP],
    ["brace", BRACE],
    ["stealth", STEALTH],
    ["counter", COUNTER],
    ["shield", SHIELD],
    ["empower", EMPOWER],
    ["shell", SHELL],
    ["giant", GIANT],
    ["burrow", BURROW],
    ["cyclone", CYCLONE],
  ] as const)("%s: one bed to its real end, then its close", (_, skill) => {
    const { beds, ends, from, to } = follow(skill, "hits");
    expect(from).toBe(0);
    // Every snapshot from the first to the last, always for the same end.
    expect(beds).toHaveLength(Math.round((to! - from!) / TICK) + 1);
    for (const bed of beds)
      expect(bed.at + bed.left).toBeCloseTo(beds[0].left, 1);
    expect(Math.abs(to! - beds[0].left)).toBeLessThanOrEqual(2 * TICK);
    expect(ends).toHaveLength(1);
    expect(ends[0]).toBeCloseTo(to! + TICK, 1);
  });
  it("a link with nobody to hold on to has no bed and no close", () => {
    const { beds, ends } = follow(LINK, "alone");
    expect([beds, ends]).toEqual([[], []]);
  });
  it("a link's drains are counted from its first", () => {
    const hits = follow(LINK, "hits").cues.filter((c) => c.part === "hit");
    expect(hits.map((c) => c.nth)).toEqual([0, 1, 2, 3, 4, 5]);
  });
  it("a breath broken by a stun stops, without its close", () => {
    const { to, ends } = follow(BREATH, "alone", "stun");
    expect(Math.abs(to! - CUT_AT)).toBeLessThanOrEqual(2 * TICK);
    expect(ends).toEqual([]);
  });
  it("a link broken by a stun lets go then; by a knockout, in silence", () => {
    const stunned = follow(LINK, "hits", "stun");
    expect(stunned.ends).toHaveLength(1);
    expect(Math.abs(stunned.ends[0] - CUT_AT)).toBeLessThanOrEqual(2 * TICK);
    const down = follow(LINK, "hits", "death");
    expect(down.to).toBeLessThan(CUT_AT + 2 * TICK);
    expect(down.ends).toEqual([]);
  });
  it("a double shot down early bursts then, not at its time", () => {
    const { to, ends } = follow(DOUBLE, "alone", undefined, (s, at) => ({
      ...s,
      players: s.players.map((p) => (at >= 1 ? { ...p, clone: undefined } : p)),
    }));
    expect(to).toBeLessThan(1);
    expect(ends).toHaveLength(1);
    expect(ends[0]).toBeCloseTo(1, 1);
  });
  it("a grab holds from the seizing to the throw", () => {
    const { beds, from, to } = follow(GRAB, "hits");
    const hold = CHARACTERS.shadopus.skills[3].hold!;
    expect(to! - from!).toBeCloseTo(hold - TICK, 1);
    expect(beds[0].left).toBeCloseTo(hold, 1);
    expect(follow(GRAB, "alone").beds).toEqual([]);
  });
  it("a boomerang is followed out and home, its end told ahead", () => {
    const { beds, to } = follow(BOOMERANG, "alone");
    const xs = beds.map((b) => b.x);
    expect(xs.indexOf(Math.max(...xs))).toBeGreaterThan(5);
    expect(xs.at(-1)).toBeLessThan(Math.max(...xs) - 200);
    for (const bed of beds)
      expect(Math.abs(bed.at + bed.left - to!)).toBeLessThan(0.1);
  });
  it("knocked out, nobody stays braced or hidden", () => {
    for (const skill of [BRACE, STEALTH]) {
      const { to, ends } = follow(skill, "alone", "death");
      expect(to).toBeLessThan(CUT_AT + 2 * TICK);
      expect(ends).toEqual([]);
    }
  });
  it("a blessing's ward is nobody's Wing Cloak", () => {
    // A Spire blessing gives the same status, and names who it is from.
    const warded = follow(SHIELD, "alone", undefined, (s) => ({
      ...s,
      players: s.players.map((p) => ({
        ...p,
        statuses: p.statuses.map((x) => ({ ...x, by: p.id })),
      })),
    }));
    expect([warded.beds, warded.ends]).toEqual([[], []]);
  });
  it("the blades go down with a caster who tunnels, and come back up", () => {
    const under = (at: number) => at >= 0.5 && at < 1;
    const { beds, ends } = follow(CYCLONE, "alone", undefined, (s, at) => ({
      ...s,
      players: s.players.map((p) =>
        p.id === "me" && under(at)
          ? { ...p, burrow: { slot: 2, until: s.time + 1, haste: 1 } }
          : p,
      ),
    }));
    expect(beds.some((b) => under(b.at))).toBe(false);
    expect(beds.some((b) => b.at < 0.5)).toBe(true);
    expect(beds.some((b) => b.at >= 1)).toBe(true);
    // Going under is no end of it: only the real one is.
    expect(ends).toHaveLength(1);
  });
  it("a clamp on somebody hidden never says where they are", () => {
    const hidden = follow(CLAMP, "hits", undefined, (s) => ({
      ...s,
      players: s.players.map((p) =>
        p.id === "foe"
          ? {
              ...p,
              statuses: [
                ...p.statuses,
                { kind: "stealth" as const, until: 1e9, nextTick: 1e9 },
              ],
            }
          : p,
      ),
    }));
    expect(hidden.beds.length).toBeGreaterThan(0);
    for (const { x, y, s } of hidden.beds) {
      const me = s.players.find((p) => p.id === "me")!;
      expect([x, y]).toEqual([me.x, me.y]);
    }
  });
  it("a clamp hums on whoever wears it", () => {
    for (const { x, y, s } of follow(CLAMP, "hits").beds) {
      const foe = s.players.find((p) => p.id === "foe")!;
      expect([x, y]).toEqual([foe.x, foe.y]);
    }
  });
});
