// What an attack draws in front of its boss is in front of the boss's body,
// wherever the boss has floated to (boss-skills/kit/stage.ts).
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { Fx } from "../../apps/client/src/fx-engine";
import {
  BODY_GROUND,
  RIG_OVER,
  type Stage,
} from "../../apps/client/src/boss-skills/kit/stage";
import { drawTrunk } from "../../apps/client/src/boss-skills/snoozaku/trunk";
import { depthAt, pictured } from "./boss-skills-stage";

const SRC = "apps/client/src";
/** Where the engine lays what stands at `ground`, on a court with no blocks. */
const standDepth = (ground: number): number =>
  Fx.prototype.standDepth.call(
    { depthOf: depthAt, edges: [] } as never,
    ground,
  );
/** Checks a stage at every height its boss may float at, half a px apart. */
function floating(check: (stage: Stage, body: number, at: string) => void) {
  for (let y = 440; y <= 472; y += 0.5)
    pictured(false, { boss: "somnara" }, (stage) => {
      stage.boss.y = y;
      check(stage, depthAt(y) + RIG_OVER, `the boss at ${y}`);
    });
}

describe("in front of the boss", () => {
  it("knows how far over its own paint each boss's body lies", () => {
    const bodies = readdirSync(SRC)
      .filter((f) => /^boss-.+-rig\.ts$/.test(f))
      .map((f) => readFileSync(`${SRC}/${f}`, "utf8"))
      .flatMap(
        (code) => code.match(/rig\.root\.setDepth\(g\.depth \+ [\d.]+/) ?? [],
      );
    expect(bodies).toHaveLength(7);
    for (const body of bodies)
      expect(Number(body.split("+ ")[1])).toBe(RIG_OVER);
  });
  it("holds for a picture and for a standing drawing, at every height", () => {
    floating((stage, body, at) => {
      expect(stage.beforeBoss(), at).toBeGreaterThan(body);
      expect(standDepth(stage.beforeBossGround), at).toBeGreaterThan(body);
      expect(stage.behindBoss(), at).toBeLessThan(body);
    });
  });
  it("knows which bodies are sorted by their feet, and by how much", () => {
    // Bodies on a layer of their own: `at(`twin-${i}`, p.y + 13)`.
    const layers = [
      [
        "storm-twins",
        "raid-storm-twins-art.ts",
        /at\(`twin-[^,]+, p\.y \+ (\d+)/,
      ],
      [
        "gloomshade",
        "raid-gloomshade-art.ts",
        /at\(`shade-[^,]+, b\.y \+ (\d+)/,
      ],
    ] as const;
    expect(BODY_GROUND).toEqual(
      Object.fromEntries(
        layers.map(([boss, file, layer]) => [
          boss,
          Number(readFileSync(`${SRC}/${file}`, "utf8").match(layer)?.[1]),
        ]),
      ),
    );
  });
  it.each(["storm-twins", "gloomshade"] as const)(
    "holds for %s, whose body is sorted by its feet",
    (boss) => {
      pictured(false, { boss }, (stage) => {
        const body = depthAt(stage.boss.y + BODY_GROUND[boss]!) + RIG_OVER;
        expect(stage.beforeBoss()).toBeGreaterThan(body);
        expect(standDepth(stage.beforeBossGround)).toBeGreaterThan(body);
        expect(stage.behindBoss()).toBeLessThan(body);
      });
    },
  );
  it("keeps Snoozaku's trunk over its face all the way through", () => {
    floating((stage, body, at) => {
      const stand = vi.spyOn(stage, "stand"),
        { x, y } = stage.boss,
        lane = { x, y, tx: x + 400, ty: y + 200, radius: 60 };
      drawTrunk(stage, lane, 0.8, 0.2);
      expect(standDepth(stand.mock.calls[0][0]), at).toBeGreaterThan(body);
    });
  });
});
