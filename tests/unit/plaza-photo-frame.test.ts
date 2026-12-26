import { describe, expect, it } from "vitest";
import {
  inPhoto,
  photoFrames,
  walkClearOfPhotos,
} from "../../apps/server/src/plaza-photo-frame";
import { PlazaWorld } from "../../apps/server/src/plaza";
import {
  PLAZA,
  PLAZA_PAIR,
  PLAZA_PHOTO,
  onRunway,
  plazaSpotAt,
} from "../../packages/shared/src/plaza";

// Nobody but players in a Photo Spot picture (owner, 25 Dec: "bỏ thợ chụp
// ảnh đi tại nó cứ nhảy vô chụp chung"): the photographer is gone, and the
// other townsfolk keep out of the frame while a player stands on the Spot.
const DT = 1 / PLAZA.tick;
const QUIET = Date.parse("2026-11-02T21:16:00.000Z");
/** Long enough to walk off, from the runway's stage too (s). */
const WALK_OFF = 8;
const AT_SPOT = { x: PLAZA_PHOTO.x, y: PLAZA_PHOTO.y + 20 };
/** Where the prompt first shows, coming up the path from the square. */
const FROM_SQUARE = { x: PLAZA_PHOTO.x + 72, y: PLAZA_PHOTO.y + 80 };

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
function plaza(random: () => number) {
  const world = new PlazaWorld(random);
  world.join(
    "me",
    "acc-me",
    {
      name: "Ann",
      title: null,
      titleColor: null,
      level: null,
      character: "voltkit",
      skin: null,
    },
    QUIET,
  );
  let now = QUIET;
  const me = world.bodyOf("me")!,
    folk = (): any[] => (world as any).copies.get(1).folk;
  return {
    world,
    me,
    folk,
    named: (name: string) => folk().find((f) => f.profile.name === name),
    now: () => now,
    run(seconds: number, each: () => void = () => {}) {
      for (let t = 0; t < seconds; t += DT) {
        now += DT * 1000;
        world.step(DT, now);
        each();
      }
    },
  };
}

describe("a photo at the Photo Spot", () => {
  it("is being taken only while a player stands on the Spot", () => {
    expect(photoFrames([{ x: 1350, y: 1090 }])).toEqual([]);
    expect(photoFrames([AT_SPOT])).toHaveLength(1);
  });

  it("is walked round, and walked out of", () => {
    const frames = photoFrames([AT_SPOT]),
      { x0, x1, y1 } = frames[0];
    const west = { x: x0 - 20, y: 600 },
      east = { x: x1 + 20, y: 600 },
      south = { x: 1010, y: y1 + 20 };
    expect(walkClearOfPhotos(west, east, frames)).toBe(false);
    expect(walkClearOfPhotos(west, { x: x0 - 20, y: 900 }, frames)).toBe(true);
    expect(walkClearOfPhotos(AT_SPOT, south, frames)).toBe(true);
    expect(walkClearOfPhotos(south, AT_SPOT, frames)).toBe(false);
    expect(walkClearOfPhotos(west, east, [])).toBe(true);
  });

  for (const [where, stand] of [
    ["in the middle of the Spot", AT_SPOT],
    ["where its path arrives", FROM_SQUARE],
  ] as const)
    it(`has no townsperson stopping in it, ${where}`, () => {
      for (const seed of [1, 2, 3, 7, 42]) {
        const p = plaza(seeded(seed));
        p.run(20 + seed);
        Object.assign(p.me, stand);
        const frames = photoFrames([stand]);
        // Whoever is about there already has to walk off.
        Object.assign(p.named("Stroller").body, { x: 1000, y: 560 });
        p.named("Stroller").wait = 30;
        p.run(WALK_OFF);
        const seen = new Set<string>(),
          stood = new Map<object, number>();
        p.run(90, () => {
          for (const f of p.folk()) {
            if (plazaSpotAt(f.body.x, f.body.y)?.id === "photo")
              seen.add(`${f.profile.name} on the Spot`);
            // Runners pass the far corner, and a stroller rounding the
            // fountain its lower edge: on their way, never stopping.
            const still = inPhoto(f.body, frames) && f.body.speed < 40;
            stood.set(f, still ? (stood.get(f) ?? 0) + DT : 0);
            if (stood.get(f)! > 0.3)
              seen.add(`${f.profile.name} stopped in the picture`);
          }
        });
        expect([...seen], `seed ${seed}`).toEqual([]);
      }
    });

  it("lets the townsfolk back afterwards, and the runway goes on", () => {
    const p = plaza(seeded(5));
    Object.assign(p.me, FROM_SQUARE);
    const walks = (seconds: number) => {
      const names = new Set<number>();
      p.run(seconds, () => {
        for (const f of p.folk())
          if (f.ai === "runway" && onRunway(f.body.x, f.body.y))
            names.add(f.index);
      });
      return names.size;
    };
    p.run(WALK_OFF);
    expect(walks(40)).toBe(0);
    Object.assign(p.me, { x: 1350, y: 1300 });
    expect(walks(60)).toBe(2);
  });

  it("keeps a townsperson a player asked for a hug there", () => {
    const p = plaza(seeded(3));
    p.run(2);
    Object.assign(p.me, AT_SPOT);
    const s = p.named("Stroller");
    Object.assign(s.body, { x: AT_SPOT.x + 70, y: AT_SPOT.y });
    expect(p.world.pairAsk("me", s.profile.id, "hug", p.now())).toMatchObject({
      ok: true,
    });
    p.run(1.5);
    expect(s.pair).toBe(true);
    expect(Math.abs(s.body.x - p.me.x)).toBeLessThan(PLAZA_PAIR.reach);
  });
});
