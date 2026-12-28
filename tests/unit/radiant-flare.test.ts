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
/** A scene that notes how wide each ellipse is stroked. */
function fakeScene() {
  const widths: number[] = [];
  const graphics = () => {
    const g: any = new Proxy(
      {},
      {
        get: (_t, key) =>
          key === "scene"
            ? scene
            : (...a: number[]) => {
                if (key === "strokeEllipse") widths.push(a[2]);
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
  return { scene, graphics, widths };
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
/** How wide the rings are drawn: winding up, hanging, and bursting. */
function ringWidths(kindled: boolean) {
  const { scene, graphics, widths } = fakeScene();
  const { winding, zone } = snapshots(kindled);
  expect(winding.charge).toBeTruthy();
  const area = windupArea(winding, FLARE);
  drawWindup(graphics(), area, 200, 150, 0, 700, 150, 0x86f0c0, 0.5, 1000);
  const windup = widths.splice(0);
  drawZone(graphics(), zone, 1, 1000, false);
  const warned = widths.splice(0);
  // The event names the ability only, at its usual size.
  playImpact(scene, FLARE, zone.x, zone.y, 0x86f0c0, false);
  return { windup, warned, burst: Math.max(...widths) };
}

it("warns of the floor it hits: 25% wider when Kindled", () => {
  const usual = ringWidths(false),
    kindled = ringWidths(true),
    wide = COMBOS.lumoth.radius!;
  expect(wide).toBeGreaterThan(1);
  // Two rings warn: how far it pulls, and inside it how far it bursts.
  const rings = (by: number) =>
    [FLARE.radius, FLARE.explosion!].map((r) => 2 * r * by);
  // The wind-up shows how far it will pull.
  expect(usual.windup).toEqual([2 * FLARE.radius]);
  expect(kindled.windup).toEqual([2 * FLARE.radius * wide]);
  expect(usual.warned).toEqual(rings(1).map((w) => expect.closeTo(w, 0)));
  expect(kindled.warned).toEqual(rings(wide).map((w) => expect.closeTo(w, 0)));
  expect(usual.burst).toBeGreaterThanOrEqual(2 * FLARE.explosion!);
  expect(kindled.burst / usual.burst).toBeCloseTo(wide, 2);
});

it("widens a wind-up only for the move and the time its mark lasts", () => {
  const { winding } = snapshots(true);
  expect(windupArea(winding, KINDLE)).toBe(KINDLE);
  // The mark runs out before the wind-up ends: the server casts it plain.
  const late = structuredClone(winding);
  for (const s of late.statuses) if (s.kind === "mark") s.until = 0;
  expect(windupArea(late, FLARE)).toBe(FLARE);
});
