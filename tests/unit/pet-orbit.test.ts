import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import { PET_VIEWS } from "../../apps/client/src/pets/pet-art";
import {
  mythicSprites,
  WORLD_TUCK,
  type MythicSprite,
} from "../../apps/client/src/pets/mythic-fx";
import { drawWithMythic } from "../../apps/client/src/pets/mythic-fx-canvas";
import { ringOrbit } from "../../apps/client/src/pets/mythic/nebula-rings";
import { recordingContext } from "./canvas-recorder";

// Nebula Shell's ring and its two worlds (owner, 15 Dec): the ring glows;
// each world rides it at one speed, behind the shell on its far half and in
// front of it (under its head) on its near half. It changes sides by draw
// order, never by fading: no blink at the ends, no fade at its head.

const nebula = PET_SKIN_BY_ID["pet-shellkin-nebula"]!;
/** One full turn of the worlds (ring-worlds: t * 0.55 radians). */
const TURN = (Math.PI * 2) / 0.55;
const worlds = (t: number, view: (typeof PET_VIEWS)[number], orbit = true) =>
  mythicSprites(nebula, t, { view, moving: false, orbit }, []).filter(
    (s) => s.kind === "planet",
  );

/** Where a sprite is drawn among a pet's parts: before its body, between body and head, or after. */
function drawnAt(sprite: MythicSprite) {
  const log: string[] = [];
  const g = recordingContext(log);
  drawWithMythic(g, [sprite], 1, {}, (after) => {
    log.push("PART body");
    after("body");
    log.push("PART head");
    after("head");
  });
  const body = log.indexOf("PART body"),
    head = log.indexOf("PART head");
  const drawn = log.findIndex(
    (l) => l.startsWith("fill(") || l.startsWith("stroke("),
  );
  expect(drawn, "it is drawn").toBeGreaterThan(-1);
  return drawn < body ? "behind" : drawn < head ? "under-head" : "over-all";
}

describe("Nebula Shell's worlds ride a real orbit", () => {
  it("never fade or vanish by their alpha, any view, a whole turn", () => {
    for (const view of PET_VIEWS)
      for (let t = 0; t < TURN; t += 0.05)
        for (const orbit of [true, false])
          for (const w of worlds(t, view, orbit))
            expect(w.alpha, `${view} t=${t.toFixed(2)}`).toBe(1);
  });

  it("change sides by draw order with their depth: behind the shell far, under its head near", () => {
    for (const view of PET_VIEWS)
      for (const d of WORLD_TUCK[view]) {
        expect(d).toBeGreaterThanOrEqual(0);
        expect(d).toBeLessThan(0.7);
      }
    for (const view of PET_VIEWS)
      for (let t = 0; t < TURN; t += 0.1)
        for (const w of worlds(t, view)) {
          const where = drawnAt(w);
          const at = `${view} t=${t.toFixed(1)} depth ${w.depth!.toFixed(2)}`;
          // (Past its ends a little way: clear of the shell there, it rides
          // over both halves of its ring until clear of the near one.)
          const tuck = WORLD_TUCK[view][w.x < ringOrbit(view).cx ? 0 : 1];
          expect(where, at).toBe(w.depth! <= -tuck ? "behind" : "under-head");
        }
  });

  it("move smoothly at one speed: no jump frame to frame, even far into a session", () => {
    for (const view of PET_VIEWS)
      for (const t0 of [0, 1000, 86_400]) {
        let prev = worlds(t0, view);
        for (let i = 1; i <= 120; i++) {
          const now = worlds(t0 + i / 60, view);
          for (let k = 0; k < 2; k++)
            expect(
              Math.hypot(now[k]!.x - prev[k]!.x, now[k]!.y - prev[k]!.y),
              `${view} t=${t0}+${i}/60`,
            ).toBeLessThan(0.6);
          prev = now;
        }
      }
  });

  it("are bigger near and smaller far, continuously, and ride the shell's bone", () => {
    for (const view of PET_VIEWS) {
      const all = Array.from({ length: 200 }, (_, i) =>
        worlds((i / 200) * TURN, view),
      ).flat();
      for (const w of all) expect(w.bone).toBe("body");
      const first = all.filter((_, i) => i % 2 === 0);
      const near = first.filter((w) => w.depth! > 0.8),
        far = first.filter((w) => w.depth! < -0.8);
      const mean = (xs: MythicSprite[]) =>
        xs.reduce((a, w) => a + w.r, 0) / xs.length;
      expect(mean(near), view).toBeGreaterThan(mean(far));
    }
  });
});

describe("Nebula Shell's ring, drawn live on the canvases", () => {
  it("is its glow and far half behind the shell, its near half under its head", () => {
    for (const view of PET_VIEWS) {
      const ring = mythicSprites(
        nebula,
        1,
        { view, moving: false, orbit: true },
        [],
      ).filter((s) => s.kind === "orbit");
      expect(
        ring.map((s) => drawnAt(s)),
        view,
      ).toEqual(["behind", "under-head"]);
      for (const s of ring) {
        expect(s.alpha).toBe(1);
        expect(s.bone).toBe("body");
      }
    }
  });

  it("is not drawn live where its parts are painted with it (a match)", () => {
    for (const view of PET_VIEWS)
      expect(
        mythicSprites(nebula, 1, { view, moving: false }, []).filter(
          (s) => s.kind === "orbit",
        ),
      ).toEqual([]);
  });
});
