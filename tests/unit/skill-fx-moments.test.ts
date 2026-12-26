import { describe, expect, it, vi } from "vitest";
import { CHARACTERS } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { shotOn } from "../../apps/client/src/fx-kits";
import { skillFxKit } from "../../apps/client/src/skill-fx";
import { holdLiveWire } from "../../apps/client/src/skill-fx/coilemur/live-wire";
import { flare } from "../../apps/client/src/ultimate-fx/flames";
import { fakeScene } from "./ultimate-scene";

/** How the redrawn moves begin and end (skill-fx/). */

describe("a flame that goes out", () => {
  it("fades at its full height and never shrinks to a speck", () => {
    const over = Array.from({ length: 41 }, (_, i) => flare(i / 40, 0.15, 0.5));
    over.slice(1).forEach(({ tall }, i) => {
      expect(tall).toBeGreaterThanOrEqual(over[i].tall);
    });
    expect(over.filter(({ alpha }) => alpha < 1).map((f) => f.tall)).toEqual(
      over.filter(({ alpha }) => alpha < 1).map(() => 1),
    );
    expect(over.at(-1)!.alpha).toBe(0);
  });
});

describe("Daybreak", () => {
  it("has its petals out on the frame it hits", () => {
    const { scene, outlines } = fakeScene({ moments: [0] }),
      daybreak = CHARACTERS.sunbara.skills.find((a) => a.id === "daybreak")!;
    skillFxKit.cast.daybreak(scene, daybreak, 0, 0, 0, 0xffc23d, shotOn(scene));
    // Only the petals reach down the floor: the sun stands above its horizon.
    const lowest = Math.max(0, ...outlines.flat().map((p) => p.y));
    expect(lowest).toBeGreaterThan(daybreak.radius * 0.15);
  });
});

describe("Duskveil's cold flame", () => {
  it.each(["lantern-wisp", "ghostfire"])(
    "%s starts at the lantern's glass, whichever way it is aimed",
    (id) => {
      const lantern = { x: 60, y: -10 },
        at = Object.assign(() => ({ x: 0, y: 0 }), { part: () => lantern }),
        { basic, skills } = CHARACTERS.duskveil,
        ability = [basic, ...skills].find((a) => a.id === id)!;
      for (const way of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const { scene, outlines } = fakeScene({ moments: [0] });
        skillFxKit.cast[id](
          scene,
          ability,
          0,
          0,
          way,
          0x7fe0e0,
          shotOn(scene),
          at,
        );
        const along = outlines
          .flat()
          .map(
            (p) =>
              (p.x - lantern.x) * Math.cos(way) +
              (p.y - lantern.y) * Math.sin(way),
          );
        // Its glass is about 6 px from its middle to its edge.
        expect(Math.min(...along)).toBeLessThan(5);
      }
    },
  );
});

describe("Static Clamp", () => {
  it("throws its clips behind fighters level with whoever wore them", () => {
    const { scene } = fakeScene(),
      clamp = CHARACTERS.coilemur.skills.find((a) => a.id === "static-clamp")!,
      fx = fxFor(scene),
      stand = vi.spyOn(fx, "stand"),
      fighterDepth = (y: number) => 2 + y / 10000;
    fx.setOccluders([], fighterDepth);
    // Standing things sort in steps: every place within one must hold.
    for (let y = 200; y < 216; y++) {
      stand.mockClear();
      skillFxKit.impact["static-clamp"](
        scene,
        clamp,
        100,
        y,
        0xffd54a,
        shotOn(scene),
      );
      const depths = stand.mock.calls.map(([ground]) => fx.standDepth(ground));
      expect(depths.length).toBeGreaterThan(0);
      expect(Math.max(...depths)).toBeLessThan(fighterDepth(y));
    }
  });
});

describe("a caster's own face", () => {
  /** How often a move drew on the layer over every fighter. */
  function overEveryone(draw: (scene: any) => void) {
    const { scene } = fakeScene(),
      solid = vi.spyOn(fxFor(scene), "solid", "get");
    draw(scene);
    return solid.mock.calls.length;
  }
  const cast = (id: string, angle: number) =>
    overEveryone((scene) => {
      const move = Object.values(CHARACTERS)
        .flatMap((c) => [c.basic, ...c.skills])
        .find((a) => a.id === id)!;
      skillFxKit.cast[id](scene, move, 0, 0, angle, 0xffd54a, shotOn(scene));
    });

  it("stays clear of Pyranda's tossed coals, whichever way they go", () => {
    for (let way = 0; way < 8; way++)
      expect(cast("hot-coals", (way * Math.PI) / 4)).toBe(0);
  });

  it("stays clear of Coil Swipe up the court, all along its arc", () => {
    expect(cast("coil-swipe", -Math.PI / 2)).toBe(0);
  });

  it("stays clear of Static Lance's sparks when Voltkit throws up the court", () => {
    for (const angle of [-0.7, -Math.PI / 2, -2.4])
      expect(cast("static-lance", angle)).toBe(0);
  });

  it.each([
    CHARACTERS.voltkit.basic,
    CHARACTERS.voltkit.skills[0],
    CHARACTERS.coilemur.skills[0],
    CHARACTERS.pyranda.basic,
    CHARACTERS.lumoth.basic,
    CHARACTERS.lumoth.skills[0],
    CHARACTERS.sunbara.basic,
    CHARACTERS.sunbara.skills[0],
  ])("is behind its head as $name leaves up the court", (ability) => {
    const flown = (y: number) => ({
      ...{ id: 3, owner: "me", ability, color: 0xffd54a },
      ...{ x: 200, y: 300 - y, vx: 0, vy: -600 },
      remaining: ability.range - y,
    });
    const fly = (y: number) =>
      overEveryone((scene) =>
        skillFxKit.projectile[ability.id](fxFor(scene).ground, flown(y), 5000),
      );
    expect(fly(30)).toBe(0);
    expect(fly(200)).toBeGreaterThan(0);
  });

  it("stays clear of Live Wire's end as it flies out", () => {
    const wire = {
      ...{ owner: "me", x: 0, y: 0 },
      ...{ target: "foe", tx: 120, ty: 0 },
      ...{ color: 0xffd54a, strain: 0 },
    };
    expect(overEveryone((scene) => holdLiveWire(scene, wire))).toBe(0);
  });
});
