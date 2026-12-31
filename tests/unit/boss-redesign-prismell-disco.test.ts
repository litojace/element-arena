import { describe, expect, it } from "vitest";
import {
  PRISMELL_SCALE,
  prismellPlacements,
  prismellPose,
  type PrismellCue,
} from "../../apps/client/src/boss-prismell";
import { PRISMELL_DISCO } from "../../apps/client/src/boss-redesign/prismell-disco/design";
import {
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/prismell-moves";

const FRAME = 1 / 60;
/** What scripts/boss-redesign/page/posed-boss.ts takes for a shade on the floor. */
const FLOOR_SHADE = /^(castShadow|shadow|deep_|ground_|shade)/;
/** What shows of it at a moment, by each part's own key. */
function partsAt(asked: Partial<PrismellCue>, facing = 1) {
  const cue: PrismellCue = { ...AT_REST, clock: 1, lavish: true, ...asked },
    pose = prismellPose(cue),
    { build } = PRISMELL_DISCO;
  build.temper!.settle(pose, cue);
  return new Map(
    prismellPlacements(pose, facing, cue.phase, build).images.map((p) => [
      p.key,
      p,
    ]),
  );
}
const alphaOf = (key: string, parts: ReturnType<typeof partsAt>) =>
  parts.get(key)?.alpha ?? 0;
/** How far its glasses are below the middle of its eyes. */
const below = (parts: ReturnType<typeof partsAt>) =>
  parts.get("sunglasses-near")!.y - parts.get("eye-1")!.y;

describe("Prismell with the mirror ball and the sunglasses", () => {
  it("looks over its glasses, and pushes them up to bear its own Glare", () => {
    const low = below(partsAt({})),
      up = below(partsAt({ windKind: "glare", windup: 1 }));
    expect(low).toBeGreaterThan(6);
    expect(Math.abs(up)).toBeLessThan(low / 3);
    // They stay up through the flare, and come down again after it.
    expect(below(partsAt({ castKind: "glare", castAge: 0.4 }))).toBeLessThan(
      low / 3,
    );
    expect(below(partsAt({ castKind: "glare", castAge: 1.2 }))).toBeCloseTo(
      low,
      0,
    );
  });

  it("keeps its eyes under the sign to look away from its Glare", () => {
    // Where drawGlareEye (raid-prismatail-art.ts) stands the wide-open sign's
    // dark plate: 250 over the boss, about 55 tall each way.
    const signFoot = -250 + 55,
      ball = 23 * PRISMELL_SCALE;
    for (const reduced of [false, true])
      for (const phase of [1, 2, 3])
        for (let facing = 0; facing < 8; facing++)
          for (let clock = 0; clock < 6; clock += 0.2) {
            const parts = partsAt(
                { reduced, phase, clock, windKind: "glare", windup: 1 },
                facing,
              ),
              eyes = [...parts.values()].filter((p) => p.key.startsWith("eye"));
            for (const eye of eyes)
              expect(eye.y - ball, `facing ${facing}`).toBeGreaterThan(
                signFoot,
              );
          }
  });

  it("names no part of it like a shade on the floor, which its still pictures leave out", () => {
    const shades = PRISMELL_DISCO.pieces().filter((p) =>
      FLOOR_SHADE.test(p.name),
    );
    expect(shades.map((p) => p.name)).toEqual(
      [0, 1, 2, 3, 4].map((view) => `ground_${view}`),
    );
  });

  it("wears them in front of its eyes, and behind its eyes seen from the back", () => {
    for (let facing = 0; facing < 8; facing++) {
      const parts = partsAt({}, facing),
        z = (key: string) => parts.get(key)!.z,
        fromBehind = !parts.has("eye-1");
      expect(parts.has("sunglasses-near")).toBe(true);
      if (fromBehind) {
        expect(z("sunglasses-near")).toBeLessThan(z("stalk-1"));
        expect(z("stalk-1")).toBeLessThan(z("shell"));
      } else {
        expect(z("sunglasses-near")).toBeGreaterThan(z("eye-1"));
        // The far stalk and lens are behind the near ones.
        expect(z("sunglasses-far")).toBeLessThan(z("sunglasses-near"));
        expect(z("stalk1")).toBeLessThan(z("stalk-1"));
      }
    }
  });

  it("turns every mirror one way for its lances, and lets some loose for its halo", () => {
    for (const windKind of ["prism-lance", "refraction"])
      expect(alphaOf("aimed", partsAt({ windKind, windup: 1 }))).toBe(1);
    expect(
      alphaOf("loose0", partsAt({ windKind: "halo-crush", windup: 1 })),
    ).toBe(1);
    for (const key of ["aimed", "loose0"])
      expect(alphaOf(key, partsAt({}))).toBe(0);
  });

  it("fades what a cast held up, never blinks it, Reduce motion included", () => {
    for (const reduced of [false, true])
      for (const [kind, key] of [
        ["prism-lance", "aimed"],
        ["halo-crush", "loose0"],
      ]) {
        const during = (windup: number) =>
            alphaOf(key, partsAt({ reduced, windKind: kind, windup })),
          after = (castAge: number) =>
            alphaOf(key, partsAt({ reduced, castKind: kind, castAge }));
        expect(after(0)).toBeCloseTo(during(1));
        expect(after(0.6)).toBe(0);
        for (let t = 0; t < 0.6; t += FRAME)
          expect(Math.abs(after(t + FRAME) - after(t))).toBeLessThan(0.12);
      }
  });

  it("moves its glasses and stalks smoothly through every move", () => {
    for (const [name, move] of Object.entries(MOVES))
      for (let t = 0; t < move.seconds - FRAME; t += FRAME) {
        const [now, next] = [t, t + FRAME].map((clock) =>
          partsAt({ ...move.cue(clock), clock }),
        );
        for (const key of ["sunglasses-near", "stalk-1", "stalk1"]) {
          const [a, b] = [now.get(key), next.get(key)],
            // The body's own moves are today's: only what is added counts.
            [from, to] = [now.get("head"), next.get("head")];
          if (!a || !b || !from || !to) continue;
          const jump = Math.hypot(
            b.x - to.x - (a.x - from.x),
            b.y - to.y - (a.y - from.y),
          );
          expect(jump, `${name} at ${t.toFixed(2)}: ${key}`).toBeLessThan(5);
        }
      }
  });

  it("leaves its glasses on the ball when it is beaten, whichever way it faced", () => {
    for (let facing = 0; facing < 8; facing++) {
      const parts = partsAt({ dead: true, deadAge: 1.9 }, facing),
        lying = [...parts.values()].filter(
          ({ key, alpha }) => key.startsWith("fallen-") && alpha > 0.01,
        ),
        ball = parts.get("shellD")!;
      expect(lying.map((p) => p.piece.split("_")[1])).toEqual(["0", "0"]);
      for (const lens of lying) {
        expect(lens.alpha).toBe(1);
        expect(lens.z).toBeGreaterThan(ball.z);
        expect(Math.hypot(lens.x - ball.x, lens.y - ball.y)).toBeLessThan(20);
      }
    }
  });

  it("slides one pair of glasses down to the ball, never two at once or none", () => {
    for (let facing = 0; facing < 8; facing++) {
      let last: { x: number; y: number } | undefined;
      for (let deadAge = 0; deadAge < 2; deadAge += 1 / 30) {
        const pair = [...partsAt({ dead: true, deadAge }, facing).values()]
          .filter((p) => p.piece.startsWith("sunglasses") && p.alpha > 0.01)
          .sort((a, b) => a.key.localeCompare(b.key));
        const when = `facing ${facing} at ${deadAge.toFixed(2)}`;
        expect(pair.length, when).toBe(2);
        const [{ x, y, alpha }] = pair;
        if (pair[0].key.startsWith("fallen")) expect(alpha, when).toBe(1);
        if (last)
          expect(Math.hypot(x - last.x, y - last.y), when).toBeLessThan(12);
        last = { x, y };
      }
    }
  });

  it("leaves out only the light over its band on Low, once it blazes", () => {
    const shown = (cue: Partial<PrismellCue>) =>
      [...partsAt(cue)].filter(([, p]) => p.alpha > 0.01).map(([key]) => key);
    const low = { lavish: false };
    expect(shown({ phase: 3, ...low })).toEqual(
      shown({ phase: 3 }).filter((key) => !key.startsWith("seams")),
    );
    expect(shown({ phase: 2, ...low })).toEqual(shown({ phase: 2 }));
  });

  it("has every part of its look under Reduce motion and on Low", () => {
    const whole = [...partsAt({}).keys()];
    for (const less of [{ reduced: true }, { lavish: false }])
      expect([...partsAt(less).keys()]).toEqual(whole);
  });
});
