import { describe, expect, it } from "vitest";
import { CHARACTERS, OBSTACLES, RULES, type Projectile } from "@arena/shared";
import { Fx, STAND_STEP, fxFor } from "../../apps/client/src/fx-engine";
import { drawProjectile } from "../../apps/client/src/skill-effects";

/** Same rule as the arena scene: fighters and blocks sort by ground y. */
const fighterDepth = (y: number) => 2 + y / 10000;

/** A stand-in scene: every game object records its depth and drawing calls. */
function fakeScene() {
  const made: { depth: number; calls: number }[] = [];
  const object = () => {
    const rec = { depth: 0, calls: 0 };
    made.push(rec);
    const o: any = new Proxy(
      {},
      {
        get: (_t, key) => {
          if (key === "setDepth")
            return (d: number) => {
              rec.depth = d;
              return o;
            };
          if (key === "depth") return rec.depth;
          return () => {
            rec.calls++;
            return o;
          };
        },
      },
    );
    return o;
  };
  const scene: any = {
    add: { graphics: object, image: object },
    textures: { exists: () => true },
    events: { on() {}, off() {}, once() {} },
    cameras: { main: { midPoint: { x: 0, y: 0 }, shake() {} } },
  };
  return { scene, made };
}

// The Coliseum's block rows: front edges at y 370 (two blocks), 510 and 660.
const EDGES = OBSTACLES.map((o) => o.y + o.h);
const COVERS = OBSTACLES.map((o) => ({ ...o, high: 58 }));

describe("effects and stone cover", () => {
  it("draws an effect behind a block row just under that row", () => {
    const { scene } = fakeScene();
    const fx = new Fx(scene);
    fx.setOccluders(COVERS, fighterDepth);
    // Behind the first row (ground y 300): under the blocks at 370, over a
    // fighter standing just in front of the shot.
    fx.at(300);
    const behind = (fx.g as any).depth;
    expect(behind).toBeLessThan(fighterDepth(370));
    expect(behind).toBeGreaterThan(fighterDepth(369));
    // Between rows: under the centre block (510), over the first row.
    fx.at(450);
    expect((fx.solid as any).depth).toBeLessThan(fighterDepth(510));
    expect((fx.solid as any).depth).toBeGreaterThan(fighterDepth(370));
    // In front of every block: the top layers, as before.
    fx.at(700);
    expect((fx.g as any).depth).toBe(4.5);
    fx.at(null);
    expect((fx.g as any).depth).toBe(4.5);
  });

  it("stands a thing over the fighters behind it and under those in front", () => {
    const { scene } = fakeScene();
    const fx = new Fx(scene);
    fx.setOccluders([], fighterDepth);
    const wall = (fx.stand(400) as any).depth;
    // A fighter's feet are 21 under the point it sorts by.
    expect(wall).toBeGreaterThan(fighterDepth(400 - 21 - 20));
    expect(wall).toBeLessThan(fighterDepth(400 - 21 + 20));
    expect(fx.stand(402)).toBe(fx.stand(400));
    expect(fx.stand(440)).not.toBe(fx.stand(400));
  });

  it("stands a thing behind a stone block, or just in front of it", () => {
    const { scene } = fakeScene();
    const fx = new Fx(scene);
    fx.setOccluders(COVERS, fighterDepth);
    expect((fx.stand(350) as any).depth).toBeLessThan(fighterDepth(370));
    expect((fx.stand(376) as any).depth).toBeGreaterThan(fighterDepth(370));
  });

  it("keeps things past a block's front edge in their own order", () => {
    const { scene } = fakeScene();
    const fx = new Fx(scene);
    fx.setOccluders(COVERS, fighterDepth);
    const depths = Array.from({ length: 60 }, (_, step) =>
      fx.standDepth(step * STAND_STEP),
    );
    // The furthest back is under all in front of it, on the whole court: at
    // one depth, whichever was asked for last would be drawn over the rest.
    for (let i = 1; i < depths.length; i++)
      expect(depths[i], `ground ${i * STAND_STEP}`).toBeGreaterThan(
        depths[i - 1],
      );
    // Still just in front of its block, and of no one a hair further on.
    for (const edge of EDGES)
      for (let past = 0; past < 21; past++) {
        expect(fx.standDepth(edge + past)).toBeGreaterThan(fighterDepth(edge));
        expect(fx.standDepth(edge + past)).toBeLessThan(
          fighterDepth(edge + Math.max(0.1, past)),
        );
      }
  });

  it("gives every row of the court a layer of its own, all made at once", () => {
    const { scene, made } = fakeScene();
    const fx = new Fx(scene);
    const first = made.length;
    fx.setOccluders(COVERS, fighterDepth);
    // Two of the widest ultimates at the court's two ends ask for all of it.
    const rows: number[] = [];
    for (let y = -STAND_STEP * 15; y <= RULES.height + 240; y += STAND_STEP)
      rows.push(y);
    // Asked for from the front back, as a busy fight may.
    const layers = [...rows].reverse().map((y) => fx.stand(y) as any);
    expect(new Set(layers).size).toBe(rows.length);
    const depths = layers.map((layer) => layer.depth);
    expect(depths).toEqual([...depths].sort((p, q) => q - p));
    (fx as any).begin(16);
    for (const y of rows) fx.stand(y);
    // None is made in a fight.
    expect(made.length).toBe(first);
  });

  it("starts with every layer wiped: a new one is drawn each frame for its default styles", () => {
    const { scene, made } = fakeScene();
    new Fx(scene);
    expect(made.length).toBeGreaterThan(0);
    expect(made.filter(({ calls }) => calls === 0)).toEqual([]);
  });

  it("wipes what stood last frame, and only that", () => {
    const { scene, made } = fakeScene();
    const fx = new Fx(scene);
    /** How many layers the next frame's start wipes. */
    const wiped = () => {
      const before = made.map(({ calls }) => calls);
      (fx as any).begin(16);
      return made.filter(({ calls }, i) => calls > before[i]!).length;
    };
    wiped();
    const always = wiped();
    fx.stand(400);
    fx.stand(500);
    expect(wiped()).toBe(always + 2);
    expect(wiped()).toBe(always);
  });

  it("keeps everything on top when there is no cover", () => {
    const { scene } = fakeScene();
    const fx = new Fx(scene);
    fx.setOccluders([], fighterDepth);
    fx.at(100);
    expect((fx.g as any).depth).toBe(4.5);
    expect((fx.solid as any).depth).toBe(3.6);
  });

  it("puts a shot behind a block under it, then returns to the top layers", () => {
    const { scene, made } = fakeScene();
    const fx = fxFor(scene);
    fx.setOccluders(COVERS, fighterDepth);
    const g: any = {
      scene,
      ...Object.fromEntries(
        ["fillStyle", "fillCircle", "lineStyle", "lineBetween"].map((k) => [
          k,
          () => g,
        ]),
      ),
    };
    const needle = CHARACTERS.tidefin.basic;
    // Tidefin's shot flying just behind the top-left block, as in the report.
    const pr = {
      id: 1,
      owner: "a",
      x: 560,
      y: 300,
      vx: 600,
      vy: 0,
      ability: needle,
      color: 0x6fd6ff,
    } as unknown as Projectile;
    expect(needle.id).toBe("tide-needle");
    drawProjectile(g, pr, 0, true);
    const drawnBehind = made.filter(
      (m) => m.calls > 0 && m.depth > 2 && m.depth < fighterDepth(370),
    );
    expect(drawnBehind.length).toBeGreaterThan(0);
    expect((fx.g as any).depth).toBe(4.5);
  });
});
