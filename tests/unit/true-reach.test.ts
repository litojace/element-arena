import { afterEach, describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RULES,
  ULT_SLOT,
  blankInput,
  useObstacles,
  type CharacterId,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation";
import { drawWindup } from "../../apps/client/src/skill-effects";

/*
 * Nobody is hit outside the mark that warned them: each wind-up below is drawn
 * for real, and the server is asked how far it really hits.
 */
type Pt = { x: number; y: number };
/** One drawn mark: a line this wide, a closed shape, or a circle's rim. */
interface Drawn {
  points: Pt[];
  circle?: { r: number };
}

/** Anything callable, chainable and readable: a stand-in for Phaser objects. */
const anything = (known: Record<PropertyKey, unknown> = {}): any =>
  new Proxy(function () {}, {
    get: (_t, key) =>
      key in known ? known[key] : key === "then" ? undefined : anything(),
    apply: () => anything(),
  });
/** A pen, and each line and circle drawn with it or on its scene's layers. */
function pen() {
  const drawn: Drawn[] = [];
  const graphics = (): any => {
    const g: any = new Proxy(
      {},
      {
        get: (_t, key) =>
          key === "scene"
            ? scene
            : (...a: any[]) => {
                if (key === "lineBetween")
                  drawn.push({
                    points: [
                      { x: a[0], y: a[1] },
                      { x: a[2], y: a[3] },
                    ],
                  });
                if (key === "strokePoints" || key === "fillPoints")
                  drawn.push({ points: a[0] });
                if (key === "strokeCircle")
                  drawn.push({
                    points: [{ x: a[0], y: a[1] }],
                    circle: { r: a[2] },
                  });
                return g;
              },
      },
    );
    return g;
  };
  const scene = anything({
    add: anything({ graphics }),
    cameras: { main: { width: 1280, height: 720, zoom: 1 } },
    tweens: { addCounter: () => undefined },
  });
  return { g: graphics(), drawn };
}

const FROM = { x: 700, y: 450 };
/** What the wind-up draws as it is about to go, thrown right from FROM. */
function warned(id: CharacterId, slot: number) {
  const { g, drawn } = pen(),
    a = CHARACTERS[id].skills[slot];
  drawWindup(
    ...([g, a, FROM.x, FROM.y, 0, FROM.x + 900, FROM.y] as const),
    ...([CHARACTERS[id].color, 1, 0] as const),
  );
  return drawn;
}

/** Whether the server's own cast, thrown right, gets somebody `away` from it. */
function gets(id: CharacterId, slot: number, away: Pt) {
  const arena = new Arena("PVP123", "duel");
  arena.add("me", "A", id);
  arena.add("foe", "B", "voltkit");
  arena.start();
  arena.phase = "playing";
  arena.deadline = arena.time + RULES.roundSeconds;
  arena.walls = () => useObstacles([]);
  const [me, foe] = arena.players,
    at = { x: FROM.x + away.x, y: FROM.y + away.y };
  Object.assign(me, FROM, { ult: 100 });
  const full = foe.hp;
  for (let i = 0; i < 40; i++) {
    Object.assign(foe, at);
    arena.submit(me, {
      ...blankInput(),
      seq: me.ack + 1,
      aimX: FROM.x + 900,
      aimY: FROM.y,
      skill: i ? -1 : slot,
    });
    arena.tick();
    if (foe.hp < full || me.tether) return true;
  }
  return false;
}
/** The furthest off along `way` that the server still gets somebody. */
function reach(id: CharacterId, slot: number, way: (off: number) => Pt) {
  let far = 0;
  for (let off = 0; off < 900; off += 2)
    if (gets(id, slot, way(off))) far = off;
  // From their body's edge, which is what stands in or out of a mark.
  return far - RULES.radius;
}

const slotOf = (id: CharacterId, move: string) =>
  CHARACTERS[id].skills.findIndex((s) => s.id === move);
const most = (drawn: Drawn[], of: "x" | "y") =>
  Math.max(
    ...drawn.flatMap((d) =>
      d.points.map((p) => p[of] - FROM[of] + (d.circle?.r ?? 0)),
    ),
  );

describe("a mark on the floor is as big as the move that follows", () => {
  afterEach(() => useObstacles([]));

  it("Landslide's lane is as wide as the charge", () => {
    useObstacles([]);
    // Its long edges, not the earth heaped up at its start.
    const lane = warned("wombolder", ULT_SLOT).filter(
        (d) => Math.abs(d.points[d.points.length - 1].x - d.points[0].x) > 400,
      ),
      wide = reach("wombolder", ULT_SLOT, (y) => ({ x: 300, y }));
    expect(wide).toBeGreaterThan(30);
    expect(most(lane, "y")).toBeGreaterThanOrEqual(wide);
  });

  it("Landslide's lane turns along a wall with the charge", () => {
    useObstacles([{ x: FROM.x + 100, y: 100, w: 60, h: 500 } as never]);
    const { g, drawn } = pen(),
      a = CHARACTERS.wombolder.skills[ULT_SLOT],
      angle = Math.PI / 4;
    drawWindup(
      ...([g, a, FROM.x, FROM.y, angle, 0, 0] as const),
      ...([CHARACTERS.wombolder.color, 1, 0] as const),
    );
    const ring = drawn.find((d) => d.circle)!,
      end = ring.points[0];
    // Down along the wall, not through it.
    expect(end.y).toBeGreaterThan(FROM.y + 200);
    expect(end.x).toBeLessThan(FROM.x + a.range * Math.SQRT1_2 - 1);
    expect(end.x + RULES.radius).toBeGreaterThan(FROM.x + 90);
  });

  it("Magnet Lash's lane is as long as its throw", () => {
    useObstacles([]);
    const slot = slotOf("coilemur", "magnet-lash"),
      lane = warned("coilemur", slot).filter((d) => d.points.length === 2),
      far = reach("coilemur", slot, (x) => ({ x, y: 0 })),
      { radius } = CHARACTERS.coilemur.skills[slot];
    expect(most(lane, "x") + radius).toBeGreaterThanOrEqual(far - 2);
  });

  it("Live Wire's ring is all the way round, as far as it takes hold", () => {
    useObstacles([]);
    const slot = slotOf("coilemur", "live-wire"),
      ring = warned("coilemur", slot).find((d) => d.circle);
    expect(ring?.points[0]).toEqual(FROM);
    for (const way of [
      (o: number) => ({ x: o, y: 0 }),
      (o: number) => ({ x: 0, y: o }),
      (o: number) => ({ x: -o, y: 0 }),
    ]) {
      const far = reach("coilemur", slot, way);
      expect(ring!.circle!.r).toBeGreaterThanOrEqual(far);
      expect(ring!.circle!.r).toBeLessThan(far + 6);
    }
  });
});
