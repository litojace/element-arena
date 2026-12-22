import { expect, it } from "vitest";
import {
  blankInput,
  CHARACTERS,
  COMBOS,
  packSnapshot,
  RULES,
  ULT_SLOT,
  unpackSnapshot,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation.js";
import {
  drawWindup,
  drawZone,
  playImpact,
} from "../../apps/client/src/skill-effects";
import { windupArea } from "../../apps/client/src/battle/windup-area";

const FLARE = CHARACTERS.lumoth.skills.find((a) => a.id === "radiant-flare")!;
const KINDLE = CHARACTERS.lumoth.skills.find((a) => a.id === "kindle")!;

/** Anything callable, chainable and readable: a stand-in for Phaser objects. */
function deep(overrides: Record<string | symbol, unknown> = {}): any {
  return new Proxy(function () {}, {
    get: (_t, key) =>
      key in overrides ? overrides[key] : key === "then" ? undefined : deep(),
    apply: () => deep(),
  });
}
/** A scene that notes how wide each ellipse is, and where lines run. */
function fakeScene() {
  const drawn = {
    edges: [] as number[],
    floors: [] as number[],
    xs: [] as number[],
  };
  const graphics = () => {
    const g: any = new Proxy(
      {},
      {
        get: (_t, key) =>
          key === "scene"
            ? scene
            : (...a: any[]) => {
                if (key === "strokeEllipse") drawn.edges.push(a[2]);
                if (key === "fillEllipse") drawn.floors.push(a[2]);
                if (key === "strokePoints")
                  drawn.xs.push(...a[0].map((p: { x: number }) => p.x));
                return g;
              },
      },
    );
    return g;
  };
  const scene: any = deep({
    events: {
      on: () => undefined,
      once: () => undefined,
      off: () => undefined,
    },
    add: deep({ graphics, image: () => deep() }),
    cameras: {
      main: { width: 1280, height: 720, zoom: 1, shake: () => undefined },
    },
    tweens: {
      addCounter: (cfg: {
        onUpdate: (t: { getValue(): number }) => void;
        onComplete: () => void;
      }) => {
        for (const v of [0, 0.5, 1]) cfg.onUpdate({ getValue: () => v });
        cfg.onComplete();
      },
    },
  });
  /** What was drawn since last asked. */
  const take = () => ({
    edges: drawn.edges.splice(0),
    floors: drawn.floors.splice(0),
    xs: drawn.xs.splice(0),
  });
  return { scene, graphics, take };
}
/** What a phone is told of a flare: while it winds up, and once it hangs. */
function snapshots(kindled: boolean) {
  const a = new Arena("FLARE", "duel");
  const me = a.add("me", "Me", "lumoth");
  a.add("them", "Them", "terradon");
  a.start();
  a.phase = "playing";
  a.deadline = 999;
  Object.assign(me, { x: 200, y: 150, ult: RULES.ultMax });
  me.lastInput = { ...blankInput(), aimX: 700, aimY: 150 };
  if (kindled) a.cast(me, KINDLE);
  me.lastInput = { ...me.lastInput, skill: ULT_SLOT };
  const told = () => unpackSnapshot(packSnapshot(a.snapshot()));
  a.tick();
  const winding = told().players.find((p) => p.id === me.id)!;
  for (let i = 0; i < RULES.tick / 2; i++) a.tick();
  const zone = told().zones.find((z) => z.ability.id === FLARE.id)!;
  return { winding, zone };
}
/** How wide the warnings and the burst are drawn. */
function drawnWidths(kindled: boolean) {
  const { scene, graphics, take } = fakeScene();
  const { winding, zone } = snapshots(kindled);
  expect(winding.charge).toBeTruthy();
  const area = windupArea(winding, FLARE);
  drawWindup(graphics(), area, 200, 150, 0, 700, 150, 0x86f0c0, 0.5, 1000);
  const windup = Math.max(...take().floors);
  drawZone(graphics(), zone, 1, 1000, false);
  const hanging = take();
  // The event names the ability only, at its usual size.
  playImpact(scene, FLARE, zone.x, zone.y, 0x86f0c0, false);
  return {
    windup,
    // The pull's edge is a round of dashes: how far they reach sideways.
    pull: 2 * Math.max(...hanging.xs.map((x) => Math.abs(x - zone.x))),
    warned: Math.max(...hanging.edges),
    burst: Math.max(...take().edges),
  };
}

it("warns of the floor it hits: 25% wider when Kindled", () => {
  expect(COMBOS.lumoth.radius!).toBeGreaterThan(1);
  for (const [kindled, wide] of [
    [false, 1],
    [true, COMBOS.lumoth.radius!],
  ] as const) {
    const drawn = drawnWidths(kindled),
      pull = 2 * FLARE.radius * wide,
      burst = 2 * FLARE.explosion! * wide;
    // The wind-up shows how far it will pull, and so does the hanging flare,
    // with how far it will burst inside it.
    expect(drawn.windup).toBeCloseTo(pull, 5);
    expect(drawn.pull / pull).toBeGreaterThan(0.98);
    expect(drawn.pull / pull).toBeLessThanOrEqual(1.001);
    expect(drawn.warned).toBeCloseTo(burst, 0);
    expect(drawn.burst).toBeCloseTo(burst, 0);
  }
});

it("widens a wind-up only for the move and the time its mark lasts", () => {
  const { winding } = snapshots(true);
  expect(windupArea(winding, KINDLE)).toBe(KINDLE);
  // The mark runs out before the wind-up ends: the server casts it plain.
  const late = structuredClone(winding);
  for (const s of late.statuses) if (s.kind === "mark") s.until = 0;
  expect(windupArea(late, FLARE)).toBe(FLARE);
});
