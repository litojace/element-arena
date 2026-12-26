import { describe, expect, it } from "vitest";
import {
  CALM_SIZE,
  EASE_OUT,
  EMOTE_JOINTS,
  EMOTE_MOVES,
  emotePose,
  restPose,
} from "../../apps/client/src/plaza/plaza-emote-moves";
import {
  MAX_TURN,
  MIN_WIDTH,
} from "../../apps/client/src/animation/champion-moves";
import {
  PLAZA,
  PLAZA_EMOTES,
  PLAZA_PAIR,
  PLAZA_PAIR_EMOTES,
} from "../../packages/shared/src/plaza";

const lengthOf = (key: string) =>
  (PLAZA_PAIR_EMOTES as readonly { id: string }[]).some((p) => p.id === key)
    ? PLAZA_PAIR.playSeconds
    : PLAZA.emoteSeconds;
/** Every frame of a move at 60 fps. */
function* frames(key: string, calm = false) {
  const len = lengthOf(key);
  for (let t = 0; t <= len; t += 1 / 60)
    yield { t, pose: emotePose(EMOTE_MOVES[key], t, len - t, calm) };
}

describe("Plaza emote moves", () => {
  it("every emote and pair emote has its own move", () => {
    for (const e of PLAZA_EMOTES) expect(EMOTE_MOVES[e], e).toBeDefined();
    for (const p of PLAZA_PAIR_EMOTES)
      expect(EMOTE_MOVES[p.id], p.id).toBeDefined();
    // Each moves the limbs, not just the body: an arm or a leg turns.
    for (const [key, m] of Object.entries(EMOTE_MOVES))
      expect(
        m.keys.some((k) => k.armL || k.armR || k.legL || k.legR),
        key,
      ).toBe(true);
  });

  it("keys are in order and inside their loop", () => {
    for (const [key, m] of Object.entries(EMOTE_MOVES)) {
      expect(m.keys[0].t, key).toBe(0);
      for (let i = 1; i < m.keys.length; i++)
        expect(m.keys[i].t, key).toBeGreaterThan(m.keys[i - 1].t);
      if (m.loop) expect(m.keys.at(-1)!.t, key).toBeLessThan(m.loop);
      else expect(m.keys.at(-1)!.t, key).toBeLessThan(lengthOf(key));
    }
  });

  it("starts and ends standing as the sprite (no snap in or out)", () => {
    const rest = restPose();
    for (const key of Object.keys(EMOTE_MOVES)) {
      const len = lengthOf(key);
      const first = emotePose(EMOTE_MOVES[key], 0, len),
        last = emotePose(EMOTE_MOVES[key], len, 0);
      for (const c of [...EMOTE_JOINTS, "x", "y", "tilt", "sink"] as const) {
        expect(first[c], `${key} ${c} at the start`).toBeCloseTo(rest[c], 6);
        expect(last[c], `${key} ${c} at the end`).toBeCloseTo(rest[c], 6);
      }
      expect(first.sx).toBeCloseTo(1, 6);
      expect(last.sy).toBeCloseTo(1, 6);
    }
  });

  it("keeps the battle moves' rules on every frame", () => {
    for (const key of Object.keys(EMOTE_MOVES))
      for (const { t, pose } of frames(key)) {
        const at = `${key} at ${t.toFixed(2)}s`;
        // A lean, never a spin; never narrowed to fake turning.
        expect(Math.abs(pose.tilt), at).toBeLessThanOrEqual(MAX_TURN);
        expect(pose.sx, at).toBeGreaterThanOrEqual(MIN_WIDTH);
        // The head stays on its neck and barely tilts.
        expect(Math.abs(pose.head), at).toBeLessThanOrEqual(0.16);
        expect(pose.sink, at).toBeGreaterThanOrEqual(0);
        // Feet lift, never sink into the ground.
        expect(pose.liftL, at).toBeGreaterThanOrEqual(0);
        expect(pose.liftR, at).toBeGreaterThanOrEqual(0);
      }
  });

  // (A fist pump is quick, about 0.35 rad a frame; a jump is a key out of
  // order or a loop that doesn't close, whole radians at once.)
  it("moves smoothly: no joint jumps between two frames", () => {
    for (const key of Object.keys(EMOTE_MOVES)) {
      let prev: ReturnType<typeof emotePose> | null = null;
      for (const { t, pose } of frames(key)) {
        if (prev)
          for (const c of EMOTE_JOINTS)
            expect(
              Math.abs(pose[c] - prev[c]),
              `${key} ${c} at ${t.toFixed(2)}s`,
            ).toBeLessThan(0.5);
        prev = { ...pose };
      }
    }
  });

  it("Reduce motion: smaller, and nothing hops, shifts or squashes", () => {
    for (const key of Object.keys(EMOTE_MOVES))
      for (const { t, pose } of frames(key, true)) {
        const at = `${key} at ${t.toFixed(2)}s`;
        expect(pose.y, at).toBe(0);
        expect(pose.x, at).toBe(0);
        expect(pose.sx, at).toBe(1);
        expect(pose.liftL + pose.liftR, at).toBe(0);
        for (const c of EMOTE_JOINTS) {
          const most = Math.max(
            ...EMOTE_MOVES[key].keys.map((k) => Math.abs(k[c] ?? 0)),
          );
          expect(Math.abs(pose[c]), at).toBeLessThanOrEqual(
            most * CALM_SIZE + 1e-9,
          );
        }
      }
  });

  it("a paw holding a prop stays in the prop's range", () => {
    const prop = { front: 0.3, swing: 0.85 };
    for (const key of Object.keys(EMOTE_MOVES)) {
      const len = lengthOf(key);
      for (let t = 0; t <= len; t += 0.05) {
        const p = emotePose(EMOTE_MOVES[key], t, len - t, false, prop);
        expect(p.armR).toBeGreaterThanOrEqual(prop.front - prop.swing - 1e-9);
        expect(p.armR).toBeLessThanOrEqual(prop.front + prop.swing + 1e-9);
      }
    }
  });

  it("eases out over its last moments", () => {
    const m = EMOTE_MOVES["👋"];
    const mid = emotePose(m, 1, 1.6).armL,
      late = emotePose(m, 2.6 - EASE_OUT / 2, EASE_OUT / 2).armL;
    expect(late).toBeLessThan(mid);
    expect(late).toBeGreaterThan(0);
  });
});
