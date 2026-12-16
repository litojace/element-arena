import { describe, expect, it } from "vitest";
import { RIG_TIER } from "../../apps/client/src/animation/rig-depth";
import { drawGoldmendFx } from "../../apps/client/src/skins/goldmend-fx";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import { PlazaHaloMask } from "../../apps/client/src/plaza/halo-mask";

// A pet always draws above its fighter's back halo (owner, 15 Dec: "nhớ là
// vòng nằm sau pet nha"). In battle by depth tiers (animation/rig-depth.ts),
// in the Plaza by erasing the halo where a pet behind its person stands
// (plaza/halo-mask.ts), in the Lobby by the pet's canvas lying over its
// fighter's (themes/poster/lobby-pet.css, lobby-pet-layer.spec.ts).

/** A Graphics stand-in that counts its drawing calls. */
function graphics() {
  const count = { n: 0 };
  const g: any = new Proxy(
    {},
    { get: (_, m) => (m === "then" ? undefined : () => (count.n++, g)) },
  );
  return { g, count };
}
const ctx = (over: Partial<FxContext>): FxContext =>
  ({
    emit: () => {},
    chance: () => false,
    x: 200,
    y: 300,
    headX: 200,
    headY: 150,
    headRestY: 162,
    sc: 1,
    now: 10_000,
    dt: 0.05,
    // From behind: the halo is the nearest thing to the camera.
    angle: -Math.PI / 2,
    moving: false,
    dashing: false,
    hurt: false,
    defeated: false,
    greeting: false,
    celebrating: false,
    knockedOut: false,
    ultimate: false,
    ambient: false,
    ...over,
  }) as FxContext;

describe("a pet over its fighter's halo", () => {
  it("in battle: the halo over the body, the pet over the halo, effects over all", () => {
    expect(RIG_TIER.under).toBeLessThan(0);
    expect(RIG_TIER.halo).toBeGreaterThan(0);
    expect(RIG_TIER.pet).toBeGreaterThan(RIG_TIER.halo);
    expect(RIG_TIER.front).toBeGreaterThan(RIG_TIER.pet);
  });

  it("draws the back halo on its own layer, never the front effects", () => {
    const draw = (stage: number) => {
      const g = graphics(),
        under = graphics(),
        halo = graphics();
      drawGoldmendFx(
        ctx({ g: g.g, under: under.g, halo: halo.g }),
        "terradon",
        stage,
      );
      return { g: g.count.n, halo: halo.count.n };
    };
    // Stage II has no back halo: what Stage III adds goes on `halo` alone.
    expect(draw(3).halo).toBeGreaterThan(50);
    expect(draw(3).g).toBe(draw(2).g);
    expect(draw(2).halo).toBe(0);
  });

  it("from the front, the halo behind the fighter goes on its own layer too", () => {
    const draw = (stage: number) => {
      const under = graphics(),
        behind = graphics();
      drawGoldmendFx(
        ctx({
          g: graphics().g,
          under: under.g,
          haloBehind: behind.g,
          angle: Math.PI / 2,
        }),
        "terradon",
        stage,
      );
      return { under: under.count.n, behind: behind.count.n };
    };
    expect(draw(3).behind).toBeGreaterThan(50);
    expect(draw(3).under).toBe(draw(2).under);
  });

  describe("in the Plaza (plaza/halo-mask.ts)", () => {
    /** A canvas stand-in whose context logs what is drawn on it. */
    const canvas = (name: string, log: string[]) => {
      const c: any = { width: 100, height: 50, name };
      const ctx: any = new Proxy(
        { canvas: c, globalCompositeOperation: "source-over" },
        {
          get: (t, k) =>
            k in t
              ? t[k as string]
              : k === "getTransform"
                ? () => ({})
                : (...a: any[]) =>
                    log.push(`${name}.${String(k)}(${a[0]?.name ?? ""})`),
          set: (t, k, v) => {
            if (k === "globalCompositeOperation") log.push(`${name}.${v}`);
            t[k as string] = v;
            return true;
          },
        },
      );
      c.getContext = () => ctx;
      return { c, ctx };
    };
    const setup = () => {
      const log: string[] = [];
      const screen = canvas("screen", log);
      let n = 0;
      const mask = new PlazaHaloMask(
        () => canvas(["one", "pets", "halo"][n++] ?? "x", log).c,
      );
      mask.beginFrame();
      return { log, screen, mask };
    };
    const owner = {};

    it("draws a halo straight on when no pet of theirs stands behind them", () => {
      const { log, screen, mask } = setup();
      mask.drawHalo(screen.ctx, owner, (to) => to.fill());
      expect(log).toEqual(["screen.fill()"]);
    });

    it("erases the halo where their pet behind them is, and keeps the pet on screen", () => {
      const { log, screen, mask } = setup();
      mask.drawPet(screen.ctx, owner, (to) => to.fillRect());
      mask.drawHalo(screen.ctx, owner, (to) => to.fill());
      // The pet: drawn on its layer, then onto the screen and the pets' layer.
      expect(log).toContain("one.fillRect()");
      expect(log).toContain("screen.drawImage(one)");
      expect(log).toContain("pets.drawImage(one)");
      // The halo: drawn on its layer, the pets erased from it, then shown.
      const at = (s: string) => log.indexOf(s);
      expect(at("halo.fill()")).toBeGreaterThan(-1);
      expect(at("halo.destination-out")).toBeGreaterThan(at("halo.fill()"));
      expect(at("halo.drawImage(pets)")).toBeGreaterThan(
        at("halo.destination-out"),
      );
      expect(at("screen.drawImage(halo)")).toBeGreaterThan(
        at("halo.drawImage(pets)"),
      );
      expect(log).not.toContain("screen.fill()");
    });
  });
});
