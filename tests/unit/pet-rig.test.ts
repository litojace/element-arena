import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import {
  PET_VIEWS,
  petLayers,
  type PetView,
} from "../../apps/client/src/pets/pet-art";
import {
  trickPose,
  PET_TRICK_SECONDS,
  spinTurn,
  spinYaw,
  TURN_STEP,
  IDENTITY,
  PetAnimator,
  PET_MOVES,
  decompose,
  mul,
  partsInOrder,
  skeletonFor,
  type Mat,
  type PetMoveInput,
  type PetTrick,
  type Fidget,
} from "../../apps/client/src/pets/pet-rig";
import { asVersion1Draws } from "./pet-cast";

// Pets move part by part, like fighters (pets/pet-rig.ts; owner, 4 Dec),
// and show their face, side or back as fighters do (owner, 4 Dec: "đủ góc
// và hướng như tướng").

const skin = (id: string) => PET_SKIN_BY_ID[id];
const frame = (
  a: PetAnimator,
  t: number,
  o: Partial<PetMoveInput> = {},
): void =>
  a.step({
    dt: 1 / 60,
    t,
    speed: 0,
    flip: false,
    airborne: false,
    trick: null,
    trickP: 0,
    ...o,
  });
const near = (m: Mat | undefined, n: Mat, eps = 1e-9) =>
  !!m && m.every((v, i) => Math.abs(v - n[i]) < eps);

describe("a pet's skeleton", () => {
  it("has a joint for every part of every skin, in every view", () => {
    for (const s of Object.values(PET_SKIN_BY_ID))
      for (const view of PET_VIEWS) {
        const sk = skeletonFor(s, view);
        for (const [layer] of petLayers(s, "t", view).layers)
          expect(sk[layer], `${s.id} ${view} ${layer}`).toBeDefined();
      }
  });

  it("draws every part a view's art has, and its limbs in each view", () => {
    for (const s of Object.values(PET_SKIN_BY_ID))
      for (const view of PET_VIEWS) {
        const layers = petLayers(s, "t", view).layers.map(([l]) => l);
        // Two feet always; arms for the two that have them; the face only
        // where it shows.
        expect(layers, `${s.id} ${view}`).toContain("footL");
        expect(layers, `${s.id} ${view}`).toContain("footR");
        if (s.species !== "shellkin") {
          expect(layers, `${s.id} ${view}`).toContain("armL");
          expect(layers, `${s.id} ${view}`).toContain("armR");
        }
        expect(layers.includes("eyes"), `${s.id} ${view}`).toBe(
          view !== "back" && view !== "back3q",
        );
      }
  });

  it("from the side the near arm and foot are in front of the body, the far ones behind", () => {
    for (const id of ["pet-sproutling-classic", "pet-quillpup-classic"]) {
      const order = petLayers(skin(id), "t", "side").layers.map(([l]) => l);
      const body = order.indexOf("body");
      expect(order.indexOf("armL"), id).toBeGreaterThan(body);
      expect(order.indexOf("footL"), id).toBeGreaterThan(body);
      expect(order.indexOf("armR"), id).toBeLessThan(body);
      expect(order.indexOf("footR"), id).toBeLessThan(body);
    }
  });

  it("three-quarters round the near arm and foot are in front of the body, the far ones behind", () => {
    asVersion1Draws();
    // Its face turned to its left, the right (R) limbs near; its back
    // turned, the left (L) ones.
    for (const id of ["pet-sproutling-classic", "pet-quillpup-classic"])
      for (const [view, near, far] of [
        ["front3q", "R", "L"],
        ["back3q", "L", "R"],
      ] as const) {
        const order = petLayers(skin(id), "t", view).layers.map(([l]) => l);
        const body = order.indexOf("body");
        const at = `${id} ${view}`;
        expect(order.indexOf(`arm${near}`), at).toBeGreaterThan(body);
        expect(order.indexOf(`foot${near}`), at).toBeGreaterThan(body);
        expect(order.indexOf(`arm${far}`), at).toBeLessThan(body);
        expect(order.indexOf(`foot${far}`), at).toBeLessThan(body);
      }
  });

  it("from behind a cape covers its back; from the front it hangs behind", () => {
    const s = skin("pet-quillpup-super");
    const at = (view: PetView) => {
      const order = petLayers(s, "t", view).layers.map(([l]) => l);
      return order.indexOf("accBack") - order.indexOf("body");
    };
    expect(at("front")).toBeLessThan(0);
    expect(at("front3q")).toBeLessThan(0);
    expect(at("back3q")).toBeGreaterThan(0);
    expect(at("back")).toBeGreaterThan(0);
  });

  it("a Shellkin's hat hides behind its shell from behind (its head does)", () => {
    const order = petLayers(
      skin("pet-shellkin-gentleman"),
      "t",
      "back",
    ).layers.map(([l]) => l);
    expect(order).not.toContain("head");
    expect(order).not.toContain("accFront");
    expect(order.indexOf("accBack")).toBeLessThan(order.indexOf("body"));
  });

  it("hangs a hat on the head and a collar or cape on the body", () => {
    asVersion1Draws();
    expect(skeletonFor(skin("pet-quillpup-inferno")).accBack!.parent).toBe(
      "head",
    );
    expect(skeletonFor(skin("pet-quillpup-super")).accBack!.parent).toBe(
      "body",
    );
    // A Sproutling is all head: its hats ride the body.
    expect(skeletonFor(skin("pet-sproutling-honeybee")).accBack!.parent).toBe(
      "body",
    );
    // A dewdrop on its leaf sways with the sprout, in every view.
    for (const view of PET_VIEWS)
      expect(
        skeletonFor(skin("pet-sproutling-dew"), view).accFront!.parent,
      ).toBe("top");
  });
});

describe("what it wears", () => {
  it("never strokes with a gradient (a straight stroke would vanish)", () => {
    // An objectBoundingBox gradient on a line with no width paints nothing:
    // the coral crown's branches were invisible, leaving tips afloat.
    const bad: string[] = [];
    for (const s of Object.values(PET_SKIN_BY_ID))
      for (const view of PET_VIEWS)
        for (const [name, svg] of petLayers(s, "t", view).layers)
          if (name.startsWith("acc") && /stroke="url\(/.test(svg))
            bad.push(`${s.id} ${view}`);
    expect(bad).toEqual([]);
  });

  it("keeps a Shellkin's scarf and pearls under its chin, clear of its face", () => {
    asVersion1Draws();
    for (const id of ["pet-shellkin-captain", "pet-shellkin-pearl"])
      for (const view of ["front", "front3q"] as PetView[]) {
        const acc = petLayers(skin(id), "t", view).layers.find(
          ([n]) => n === "accFront",
        )![1];
        // Every point it draws is below the bottom of its eyes (about 72).
        const ys = [
          ...acc.matchAll(/(?:cy|[ML]\s?[\d.]+)[=" ]+"?([\d.]+)/g),
        ].map((m) => Number(m[1]));
        expect(ys.length).toBeGreaterThan(5);
        expect(Math.min(...ys)).toBeGreaterThan(72);
      }
  });

  const layer = (id: string, view: PetView, name: string) =>
    petLayers(skin(id), "t", view).layers.find(([n]) => n === name)?.[1] ?? "";

  it("roots a comet's tail at the star on its crown, in every view", () => {
    asVersion1Draws();
    // The star sits at the head's top less 13 (quillpup front: 50, 20);
    // every plume of the tail starts there, not in the air beside it.
    // The comet is its own ornament, over the crown (accTop: the rig moves
    // it); its plumes are the paths drawn with curves (Q).
    const tail = layer("pet-quillpup-cometking", "front", "accTop");
    const starts = [...tail.matchAll(/<path d="M([\d.]+) ([\d.]+) Q/g)].map(
      (m) => [Number(m[1]), Number(m[2])],
    );
    expect(starts.length).toBeGreaterThan(2);
    for (const [x, y] of starts) {
      expect(Math.abs(x - 50)).toBeLessThan(2);
      expect(Math.abs(y - 20)).toBeLessThan(5);
    }
    for (const view of PET_VIEWS)
      expect(layer("pet-quillpup-cometking", view, "accTop"), view).not.toBe(
        "",
      );
  });

  it("dresses Ancient Grove in a cloak of leaves with a garland under its smile", () => {
    asVersion1Draws();
    const id = "pet-sproutling-grove";
    // From behind: rows of leaves (each with its midrib), over its back.
    const back = layer(id, "back", "accBack");
    expect(
      (back.match(/<g transform="rotate\(/g) ?? []).length,
    ).toBeGreaterThan(15);
    // From the front only the leaves' tips show round its sides: no moss
    // collar standing up over its shoulders like ears.
    for (const view of ["front", "front3q"] as PetView[])
      expect(layer(id, view, "accBack"), view).not.toContain("<ellipse");
    // The garland hangs below its smile (about 62), fastened in gold.
    const front = layer(id, "front", "accFront");
    const ys = [...front.matchAll(/M([\d.]+) ([\d.]+)/g)].map((m) =>
      Number(m[2]),
    );
    expect(Math.min(...ys)).toBeGreaterThan(64);
    expect(front).toContain(`fill="${skin(id).colors.trim}"`);
  });

  it("paints what a Shellkin's story says it carries (its motif), in every view", () => {
    asVersion1Draws();
    const body = (id: string, view: PetView) =>
      petLayers(skin(id), "t", view).layers.find(([n]) => n === "body")![1];
    // What a motif lays over the whole shell, clipped to it.
    const SKY = '<rect x="0" y="28" width="100" height="62"';
    const galaxy = skin("pet-shellkin-nebula");
    expect(galaxy.motif).toBe("galaxy");
    expect(skin("pet-shellkin-leviathan").motif).toBe("reef");
    expect(skin("pet-shellkin-moontide").motif).toBe("moon");
    for (const view of PET_VIEWS) {
      // The night sky in its body colour, on its shell (inside its clip).
      const nebula = body(galaxy.id, view);
      const clip = nebula.indexOf("clip-path=");
      expect(clip, view).toBeGreaterThan(-1);
      expect(nebula.indexOf(SKY, clip), view).toBeGreaterThan(clip);
      // A plain shell paints none of it.
      expect(body("pet-shellkin-sandy", view)).not.toContain(SKY);
    }
    // Moon Tide's moon is on its own staff now (a Legendary piece), its
    // crescent the part that rocks; Lantern Keeper's lantern keeps its flame.
    expect(layer("pet-shellkin-moontide", "front", "accTop")).toContain(
      " A 7.2 7.2 ",
    );
    expect(layer("pet-shellkin-lantern", "front", "accFront")).not.toContain(
      " A 3.9 3.9 ",
    );
  });

  it("grows moss on Moss Stone and Mossy, as their names say, in every view", () => {
    asVersion1Draws();
    const part = (id: string, view: PetView, name: string) =>
      petLayers(skin(id), "t", view).layers.find(([n]) => n === name)![1];
    const circles = (svg: string) => svg.split("<circle").length - 1;
    expect(skin("pet-shellkin-mossstone").motif).toBe("moss");
    expect(skin("pet-quillpup-mossy").motif).toBe("moss");
    for (const view of PET_VIEWS) {
      // Moss Stone: a mat of moss flecked with light over its shell, and
      // its garden's white flower (a gold heart) rising over the edge.
      const stone = part("pet-shellkin-mossstone", view, "body");
      const sandy = part("pet-shellkin-sandy", view, "body");
      expect(circles(stone) - circles(sandy), view).toBeGreaterThanOrEqual(20);
      expect(stone, view).toContain("#f6c343");
      expect(sandy, view).not.toContain("#f6c343");
      // Mossy: clumps of moss on its head, or its quills from behind.
      const on = view === "back" || view === "back3q" ? "quills" : "head";
      const mossy = part("pet-quillpup-mossy", view, on);
      const ash = part("pet-quillpup-ash", view, on);
      expect(circles(mossy) - circles(ash), view).toBeGreaterThanOrEqual(24);
      expect(circles(ash), view).toBe(
        circles(part("pet-quillpup-snowball", view, on)),
      );
    }
  });

  it("paints what five more skins' words promise, in every view", () => {
    asVersion1Draws();
    const part = (id: string, view: PetView, name: string) =>
      petLayers(skin(id), "t", view).layers.find(([n]) => n === name)?.[1] ??
      "";
    const count = (svg: string, bit: string) => svg.split(bit).length - 1;
    for (const view of PET_VIEWS) {
      // World Seed: "stars grow on its leaves": its canopy (its Mythical
      // form, docs/pets/mythic.md) has stars on its leaves and star fruit.
      const seed = skin("pet-sproutling-worldseed");
      expect(seed.mythic?.form).toBe("world-canopy");
      expect(
        count(part(seed.id, view, "top"), `fill="${seed.colors.trim}"`),
        view,
      ).toBe(2);
      expect(count(part("pet-sproutling-fairy", view, "top"), "<polygon")).toBe(
        0,
      );
      // Void Howler: "howls at a moon from another sky": its moon floats
      // over its head, clear of its quills, as its ornament (accTop).
      expect(skin("pet-quillpup-voidhowler").mythic?.form).toBe("void-mane");
      expect(
        part("pet-quillpup-voidhowler", view, "accTop").indexOf(" A 11 11 "),
        view,
      ).toBeGreaterThan(-1);
      expect(part("pet-quillpup-dragonling", view, "quills")).not.toContain(
        " A 11 11 ",
      );
    }
    // Frost Knight: "its helm never thaws": snow on its helm, icicles at
    // its brim, from the front and in profile; Little Knight's stays bare.
    expect(skin("pet-quillpup-frostknight").motif).toBe("frost");
    for (const view of ["front", "side"] as PetView[]) {
      expect(
        layer("pet-quillpup-frostknight", view, "accFront"),
        view,
      ).toContain("#f4fbff");
      expect(
        layer("pet-quillpup-knight", view, "accFront"),
        view,
      ).not.toContain("#f4fbff");
    }
    // Firefly Night: "glows softly after sundown": its drop lit, its glow
    // wide; Morning Dew's drop keeps its small glow.
    expect(skin("pet-sproutling-firefly").motif).toBe("firefly");
    expect(layer("pet-sproutling-firefly", "front", "accFront")).toContain(
      'r="15"',
    );
    expect(layer("pet-sproutling-dew", "front", "accFront")).not.toContain(
      'r="15"',
    );
    // Golden Fortress: "a shell of solid gold": a bright gold, not bronze.
    const [r, g, b] = (
      skin("pet-shellkin-fortress").colors.accent.match(/[0-9a-f]{2}/gi) ?? []
    ).map((h) => parseInt(h, 16));
    expect((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255).toBeGreaterThan(0.55);
  });

  it("gives Sunflower its own sunflower (a Legendary piece), golden, not Lotus Dream's lotus", () => {
    asVersion1Draws();
    const sun = skin("pet-sproutling-sunflower");
    expect(sun.accessory).toBeUndefined();
    const flower = layer(sun.id, "front", "accTop");
    // A real sunflower (owner, 15 Dec): two rings of 11 golden petals
    // (shaded from their base), a collar of 12 green sepals, and a seed
    // head of 64 florets in its spiral.
    expect(flower.match(/fill="url\(#[^"]*sunPetal(In)?\)"/g)?.length).toBe(22);
    expect(flower.match(/fill="url\(#[^"]*sunSeed\)"/g)?.length).toBe(1);
    expect(flower.match(/r="0\.(2|3)\d?"/g)!.length).toBeGreaterThanOrEqual(60);
    expect(
      flower.match(
        /<g transform="rotate\(\d+ [\d.]+ [\d.]+\)"><path d="M[^"]*Q/g,
      )?.length,
    ).toBe(12);
    // Lotus Dream keeps its lotus: petals in its trim.
    const lotus = skin("pet-sproutling-lotus");
    expect(layer(lotus.id, "front", "accFront")).toContain(
      `fill="${lotus.colors.trim}"`,
    );
  });

  it("hides what a Shellkin wears on its face from behind, and a low hat straight from behind", () => {
    asVersion1Draws();
    for (const view of ["back", "back3q"] as PetView[])
      for (const name of ["accBack", "accFront"])
        expect(layer("pet-shellkin-diver", view, name), view).toBe("");
    expect(layer("pet-shellkin-gentleman", "back", "accBack")).toBe("");
    // From three-quarters behind its hat still shows past its shell.
    expect(layer("pet-shellkin-gentleman", "back3q", "accBack")).not.toBe("");
    // A tall wizard's hat still shows its tip straight from behind.
    expect(layer("pet-shellkin-bubblewizard", "back", "accBack")).not.toBe("");
  });
});

describe("at rest", () => {
  it("every part is where the art draws it, in every view", () => {
    for (const view of PET_VIEWS) {
      const a = new PetAnimator(skin("pet-quillpup-classic"), 3);
      a.reset(false, view);
      const m = a.matrices();
      for (const [bone, mat] of Object.entries(m))
        expect(near(mat, IDENTITY), `${view} ${bone}`).toBe(true);
    }
  });
});

describe("walking", () => {
  it("steps one foot, then the other, and bobs", () => {
    const a = new PetAnimator(skin("pet-sproutling-classic"), 1);
    let leftUp = 0,
      rightUp = 0,
      both = 0,
      bob = 0;
    for (let f = 0; f < 120; f++) {
      frame(a, f / 60, { speed: 3 });
      const l = a.pose.footL.y < -0.5,
        r = a.pose.footR.y < -0.5;
      if (l) leftUp++;
      if (r) rightUp++;
      if (l && r) both++;
      bob = Math.min(bob, a.pose.body.y);
    }
    expect(leftUp).toBeGreaterThan(20);
    expect(rightUp).toBeGreaterThan(20);
    expect(both).toBe(0);
    expect(bob).toBeLessThan(-0.8);
  });

  it("steps faster as it goes faster", () => {
    const steps = (speed: number) => {
      const a = new PetAnimator(skin("pet-quillpup-classic"), 1);
      let lifts = 0,
        was = false;
      for (let f = 0; f < 180; f++) {
        frame(a, f / 60, { speed });
        const up = a.pose.footL.y < -0.5;
        if (up && !was) lifts++;
        was = up;
      }
      return lifts;
    };
    expect(steps(3)).toBeGreaterThan(steps(1.2));
  });

  it("a Shellkin moves its legs in diagonal pairs", () => {
    const a = new PetAnimator(skin("pet-shellkin-classic"), 1);
    for (let f = 0; f < 40; f++) frame(a, f / 60, { speed: 2.5 });
    // Back left with front right, back right with front left.
    expect(Math.sign(a.pose.legBL.y) || 0).toBe(Math.sign(a.pose.footR.y) || 0);
    expect(Math.sign(a.pose.legBR.y) || 0).toBe(Math.sign(a.pose.footL.y) || 0);
  });

  it("its sprout swings back as it sets off and settles after it stops", () => {
    const a = new PetAnimator(skin("pet-sproutling-classic"), 1);
    let most = 0;
    for (let f = 0; f < 60; f++) {
      frame(a, f / 60, { speed: 3, view: "side" });
      most = Math.max(most, a.pose.top.r);
    }
    expect(most).toBeGreaterThan(0.2);
    // Stopped: it swings past and settles to its idle sway (under 0.1).
    let t = 1;
    for (let f = 0; f < 150; f++)
      frame(a, (t += 1 / 60), { speed: 0, view: "side" });
    expect(Math.abs(a.pose.top.r)).toBeLessThan(0.12);
  });

  it("strides from the side, and from the front or back only lifts its feet", () => {
    const reach = (view: "front" | "side" | "back") => {
      const a = new PetAnimator(skin("pet-quillpup-classic"), 1);
      a.reset(false, view);
      let x = 0,
        y = 0,
        lean = 0;
      for (let f = 0; f < 90; f++) {
        frame(a, f / 60, { speed: 3, view });
        x = Math.max(x, Math.abs(a.pose.footL.x));
        y = Math.min(y, a.pose.footL.y);
        lean = Math.min(lean, a.pose.body.r);
      }
      return { x, y, lean };
    };
    const side = reach("side"),
      front = reach("front"),
      back = reach("back");
    expect(side.x).toBeGreaterThan(1.5);
    expect(front.x).toBe(0);
    expect(back.x).toBe(0);
    for (const r of [side, front, back]) expect(r.y).toBeLessThan(-1.5);
    // Leaning into the walk is a side view's (from the front: a waddle).
    expect(side.lean).toBeLessThan(-0.05);
  });

  it("from the side its arms swing against each other", () => {
    const a = new PetAnimator(skin("pet-quillpup-classic"), 1);
    let opposite = 0;
    for (let f = 0; f < 90; f++) {
      frame(a, f / 60, { speed: 3, view: "side" });
      if (a.pose.armL.r * a.pose.armR.r < -0.01) opposite++;
    }
    expect(opposite).toBeGreaterThan(40);
  });

  it("a cape streams back from the side as it sets off", () => {
    const a = new PetAnimator(skin("pet-quillpup-super"), 1);
    let least = 0;
    for (let f = 0; f < 40; f++) {
      frame(a, f / 60, { speed: 3, view: "side" });
      least = Math.min(least, a.pose.accBack.r);
    }
    // Turned back (anticlockwise): its hem, below the shoulders, goes
    // behind it (+x, the art faces left).
    expect(least).toBeLessThan(-0.15);
    const m = a.matrices();
    const [px, py] = a.skeleton.accBack!.pivot;
    const hem = [px, py + 20];
    const hx = m.accBack![0] * hem[0] + m.accBack![2] * hem[1] + m.accBack![4];
    expect(hx).toBeGreaterThan(hem[0]);
  });
});

describe("alive as it stands", () => {
  it("blinks now and then, and opens its eyes again", () => {
    const a = new PetAnimator(skin("pet-shellkin-classic"), 9);
    let shut = 0;
    // Its first blink comes within 4 s, before any stretch (which shuts
    // its eyes longer, on purpose).
    for (let f = 0; f < 237; f++) {
      frame(a, f / 60);
      if (a.pose.eyes.sy < 0.4) shut++;
    }
    expect(shut).toBeGreaterThan(0);
    // A blink is quick: a few frames, not seconds.
    expect(shut).toBeLessThan(20);
    expect(a.pose.eyes.sy).toBeGreaterThan(0.9);
  });

  it("two pets don't blink together", () => {
    const blinks = (seed: number) => {
      const a = new PetAnimator(skin("pet-quillpup-classic"), seed);
      const at: number[] = [];
      for (let f = 0; f < 60 * 10; f++) {
        frame(a, f / 60);
        if (a.pose.eyes.sy < 0.2) at.push(f);
      }
      return at.join();
    };
    expect(blinks(1)).not.toBe(blinks(2));
  });

  it("breathes", () => {
    const a = new PetAnimator(skin("pet-sproutling-classic"), 1);
    const sy: number[] = [];
    for (let f = 0; f < 180; f++) {
      frame(a, f / 60);
      sy.push(a.pose.body.sy);
    }
    expect(Math.max(...sy) - Math.min(...sy)).toBeGreaterThan(0.02);
  });
});

describe("tricks and turns", () => {
  it("a cheer raises a Sproutling's arms, still behind its body", () => {
    // (Owner, 7 Dec: "mọi hành động của sprout thì nên giữ 2 tay phía sau
    // body của nó nha"; until then a cheer brought them in front.)
    const s = skin("pet-sproutling-classic");
    const a = new PetAnimator(s, 1);
    for (let f = 0; f < 20; f++)
      frame(a, f / 60, { trick: "cheer", trickP: 0.5, airborne: true });
    expect(a.pose.armL.r).toBeGreaterThan(1.5);
    expect(a.pose.armR.r).toBeLessThan(-1.5);
    const parts = petLayers(s, "t").layers.map(([layer]) => ({ layer }));
    expect(partsInOrder(parts, a).map((p) => p.layer)).toEqual(
      parts.map((p) => p.layer),
    );
  });

  it("from behind or the side a raised arm keeps the art's order", () => {
    const s = skin("pet-sproutling-classic");
    for (const view of ["side", "back"] as const) {
      const a = new PetAnimator(s, 1);
      for (let f = 0; f < 20; f++)
        frame(a, f / 60, {
          trick: "cheer",
          trickP: 0.5,
          airborne: true,
          view,
        });
      const parts = petLayers(s, "t", view).layers.map(([layer]) => ({
        layer,
      }));
      expect(
        partsInOrder(parts, a).map((p) => p.layer),
        view,
      ).toEqual(parts.map((p) => p.layer));
    }
  });

  // Owner, 4 Dec: "xem lại animation xoay lúc pet chuyển góc nhìn ...
  // làm nó giống như tờ giấy". A turn goes round through its drawings,
  // never squeezing its picture to a line and back mirrored.
  /** The drawings a turn shows, from (view, flip) to (view, flip). */
  const turn = (
    from: [PetView, boolean],
    to: [PetView, boolean],
    id = "pet-quillpup-classic",
  ) => {
    const a = new PetAnimator(skin(id), 1);
    a.reset(from[1], from[0]);
    frame(a, 0, { view: from[0], flip: from[1] });
    const seen: string[] = [];
    const faces = new Set<number>();
    const widths: number[] = [];
    let done = Infinity;
    for (let f = 1; f < 60; f++) {
      frame(a, f / 60, { view: to[0], flip: to[1] });
      const key =
        a.view === "front" || a.view === "back"
          ? a.view
          : `${a.view}:${a.face < 0 ? "right" : "left"}`;
      if (seen.at(-1) !== key) seen.push(key);
      faces.add(a.face);
      widths.push(a.pose.body.sx);
      if (key === seen.at(-1) && done === Infinity && a.view === to[0])
        done = f / 60;
    }
    return { seen, faces, widths, done, a };
  };
  it("turning to its other side goes round past its face, never flat", () => {
    const r = turn(["side", false], ["side", true]);
    expect(r.seen).toEqual([
      "front3q:left",
      "front",
      "front3q:right",
      "side:right",
    ]);
    // Its drawing is always facing one way or the other, never in between
    // (in between is a sheet of paper edge on).
    expect([...r.faces].sort()).toEqual([-1, 1]);
    expect(Math.min(...r.widths)).toBeGreaterThan(0.97);
    // Quick: about a fifth of a second.
    expect(r.done).toBeLessThanOrEqual(4 * TURN_STEP + 2 / 60);
  });
  it("turning to walk up or down goes round through its three-quarters", () => {
    expect(turn(["front", false], ["side", false]).seen).toEqual([
      "front3q:left",
      "side:left",
    ]);
    expect(turn(["side", true], ["back", true]).seen).toEqual([
      "back3q:right",
      "back",
    ]);
    // Half round from its face: round the side it ends up facing.
    expect(turn(["front", true], ["back", true]).seen).toEqual([
      "front3q:right",
      "side:right",
      "back3q:right",
      "back",
    ]);
    // From its back to its other side: past its face is too far; the short way.
    expect(turn(["back", false], ["side", true]).seen).toEqual([
      "back3q:right",
      "side:right",
    ]);
  });

  it("a giggle shuts its eyes happily", () => {
    const a = new PetAnimator(skin("pet-quillpup-classic"), 1);
    frame(a, 1, { trick: "giggle", trickP: 0.5 });
    expect(a.pose.eyes.sy).toBeLessThan(0.4);
  });

  it("turned mid-turn, it carries on round from where it is", () => {
    const a = new PetAnimator(skin("pet-quillpup-classic"), 1);
    a.reset(false, "side");
    frame(a, 0, { view: "side", flip: true });
    frame(a, 1 / 60, { view: "side", flip: true });
    expect(a.view).toBe("front3q");
    // Told back the other way: it turns back, not on round past its face.
    for (let f = 2; f < 30; f++)
      frame(a, f / 60, { view: "side", flip: false });
    expect(a.view).toBe("side");
    expect(a.face).toBe(1);
  });

  it("a sniff bows its head to the ground and half shuts its eyes", () => {
    asVersion1Draws();
    for (const id of [
      "pet-sproutling-classic",
      "pet-quillpup-classic",
      "pet-shellkin-classic",
    ]) {
      const a = new PetAnimator(skin(id), 1);
      frame(a, 1, { trick: "sniff", trickP: 0.5 });
      expect(a.pose.eyes.sy, id).toBeLessThan(0.7);
      expect(a.pose.eyes.y, id).toBeGreaterThan(1);
      if (id !== "pet-sproutling-classic")
        expect(a.pose.head.y, id).toBeGreaterThan(2);
      // It stays on the ground: a sniff is no hop.
      expect(trickPose("sniff", 0.5, 1).lift).toBe(0);
    }
  });

  it("the eyes and ears go with the head", () => {
    const a = new PetAnimator(skin("pet-quillpup-classic"), 1);
    a.pose.head.y = 3;
    const m = a.matrices();
    expect(m.eyes![5]).toBeCloseTo(3);
    expect(m.earL![5]).toBeCloseTo(3);
    expect(m.footL![5]).toBeCloseTo(0);
  });

  it("a Shellkin's neck stays joined to its head as it pulls in and reaches out", () => {
    // Side view: the neck runs from under the shell (38, 75) out to the
    // head 24 units left. Its far end must ride with the head.
    const a = new PetAnimator(skin("pet-shellkin-classic"), 1);
    a.reset(false, "side");
    const end = () => {
      const m = a.matrices().neck!;
      return [m[0] * 14 + m[2] * 75 + m[4], m[1] * 14 + m[3] * 75 + m[5]];
    };
    const body = () => a.matrices().body!;
    const joined = () => {
      // Where the head carries the same point, in the body's frame.
      const b = body();
      const [x, y] = end();
      const hx = b[0] * (14 + a.pose.head.x) + b[2] * (75 + a.pose.head.y);
      const hy = b[1] * (14 + a.pose.head.x) + b[3] * (75 + a.pose.head.y);
      expect(Math.hypot(x - hx - b[4], y - hy - b[5])).toBeLessThan(0.05);
    };
    // Peek: the head goes back under the shell and the neck shortens.
    a.fidgetNow("peek");
    let shortest = 1;
    for (let k = 0; k < 40; k++) {
      frame(a, k / 60);
      shortest = Math.min(shortest, a.pose.neck.sx);
      joined();
    }
    expect(shortest).toBeLessThan(0.9);
    // Walking: the head bobs forward and the neck stretches to meet it.
    a.reset(false, "side");
    let longest = 0;
    for (let k = 0; k < 60; k++) {
      frame(a, k / 60, { speed: 3 });
      longest = Math.max(longest, a.pose.neck.sx);
      joined();
    }
    expect(longest).toBeGreaterThan(1);
    // Only the side view has a neck to stretch.
    for (const view of PET_VIEWS)
      expect(!!skeletonFor(skin("pet-shellkin-classic"), view).neck).toBe(
        view === "side",
      );
  });

  it("a long frame never throws a part off", () => {
    const a = new PetAnimator(skin("pet-sproutling-grove"), 1);
    frame(a, 0, { speed: 4 });
    a.step({
      dt: 2,
      t: 2,
      speed: 0,
      flip: true,
      airborne: true,
      trick: null,
      trickP: 0,
    });
    for (const j of Object.values(a.pose)) {
      expect(Math.abs(j.r)).toBeLessThan(1);
      expect(Math.abs(j.x) + Math.abs(j.y)).toBeLessThan(10);
    }
  });
});

describe("matrices", () => {
  it("compose and split back into turn and scale", () => {
    const r = 0.4,
      m = mul(
        [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 5, 6],
        [2, 0, 0, 3, 0, 0],
      );
    const d = decompose(m);
    expect(d.rotation).toBeCloseTo(r);
    expect(d.sx).toBeCloseTo(2);
    expect(d.sy).toBeCloseTo(3);
    expect(d.x).toBe(5);
    expect(d.y).toBe(6);
  });
});

describe("a spin turns round like a fighter, not a card", () => {
  /** A view and which way it faces, as one name ("side:left"). */
  const named = (s: { view: string; flip: boolean }) =>
    s.view === "front" || s.view === "back"
      ? s.view
      : `${s.view}:${s.flip ? "right" : "left"}`;
  const order = (view: PetView, flip: boolean) => {
    const seen: string[] = [];
    for (let q = 0; q <= 1.0001; q += 0.002) {
      const s = spinTurn(view, flip, q);
      const key = named(s);
      if (seen[seen.length - 1] !== key) seen.push(key);
      expect(Math.abs(s.delta)).toBeLessThanOrEqual(Math.PI / 8 + 1e-9);
    }
    return seen;
  };
  // Round its left, then its right: its eight drawings (owner, 4 Dec:
  // "vẽ thêm góc 3/4").
  const ROUND = [
    "front",
    "front3q:left",
    "side:left",
    "back3q:left",
    "back",
    "back3q:right",
    "side:right",
    "front3q:right",
  ];
  const from = (i: number) => [
    ...ROUND.slice(i),
    ...ROUND.slice(0, i),
    ROUND[i],
  ];
  it("goes round through its eight drawings, back to where it began", () => {
    expect(order("front", false)).toEqual(from(0));
    expect(order("front", true)).toEqual(from(0));
    expect(order("front3q", false)).toEqual(from(1));
    expect(order("side", false)).toEqual(from(2));
    expect(order("back3q", false)).toEqual(from(3));
    expect(order("back", true)).toEqual(from(4));
    expect(order("back3q", true)).toEqual(from(5));
    expect(order("side", true)).toEqual(from(6));
    expect(order("front3q", true)).toEqual(from(7));
  });
  it("never flattens: the whole pet keeps its width", () => {
    let narrowest = Infinity;
    for (let q = 0; q <= 1; q += 0.002)
      narrowest = Math.min(narrowest, trickPose("spin", q, 0).sx);
    expect(narrowest).toBeGreaterThanOrEqual(1 - 1e-9);
    // Crouched before it, squashed landing after.
    expect(trickPose("spin", 0.07, 0).sy).toBeLessThan(0.95);
    expect(trickPose("spin", 0.93, 0).sy).toBeLessThan(0.95);
  });
  it("turns round in one smooth go: no stops, an even pace, one hop", () => {
    // Owner, 4 Dec: "ko thích kiểu xoay khựng khựng ... làm thành cú xoay
    // bình thường". Its turn never stops or goes back between its start
    // and end; through the middle it keeps one speed; every drawing shows
    // about an eighth of the turn; and it hops once.
    const N = 4000,
      len = PET_TRICK_SECONDS.spin;
    const time: Record<string, number> = {};
    const speeds: number[] = [];
    let stopped = 0,
      back = 0,
      peaks = 0,
      last = trickPose("spin", 0, 0).lift,
      rising = true;
    for (let i = 1; i < N; i++) {
      const q = i / N,
        dq = 1 / N;
      const s = spinTurn("front", false, q);
      time[named(s)] = (time[named(s)] ?? 0) + dq;
      const d = spinYaw(q) - spinYaw(q - dq);
      if (d < 0) back++;
      if (q > 0.15 && q < 0.87 && d < 1e-6) stopped++;
      if (q > 0.3 && q < 0.72) speeds.push(d);
      const lift = trickPose("spin", q, 0).lift;
      if (rising && lift < last - 1e-9) {
        peaks++;
        rising = false;
      } else if (lift > last + 1e-9) rising = true;
      last = lift;
    }
    expect(back).toBe(0);
    expect(stopped).toBe(0);
    expect(Math.min(...speeds) / Math.max(...speeds)).toBeGreaterThan(0.97);
    for (const k of ROUND.filter((k) => k !== "front"))
      expect(time[k]! * len, k).toBeGreaterThan(0.08);
    expect(peaks).toBe(1);
    expect(
      Math.max(...[0.3, 0.5, 0.7].map((q) => trickPose("spin", q, 0).lift)),
    ).toBeGreaterThan(6);
  });
  // Owner, 4 Dec: "animation xoay vòng thì còn lộ ra mắt mũi miệng và các
  // bộ phận cơ thể bị lệch lạc do thiếu góc". Each drawing of the turn is
  // shown as drawn: its eyes stay on its face and its limbs on its body.
  it("shows each drawing whole: no part slides off where it is drawn", () => {
    for (const id of [
      "pet-sproutling-classic",
      "pet-quillpup-classic",
      "pet-shellkin-classic",
    ]) {
      const a = new PetAnimator(PET_SKIN_BY_ID[id], 1);
      a.reset(false, "front");
      for (let q = 0.13; q < 0.9; q += 0.01) {
        a.step({
          dt: 0.013,
          t: 1,
          speed: 0,
          flip: false,
          airborne: true,
          trick: "spin",
          trickP: q,
          view: "front",
        });
        const sk = a.skeleton;
        for (const bone of [
          "eyes",
          "head",
          "armL",
          "armR",
          "earL",
          "earR",
          "legBL",
          "legBR",
        ] as const) {
          if (!sk[bone]) continue;
          // Across, each part stays where its drawing has it.
          expect(Math.abs(a.pose[bone].x), `${id} ${bone} ${q}`).toBeLessThan(
            1e-9,
          );
        }
        // Its arms hang as drawn (raised, they swung off its back).
        expect(Math.abs(a.pose.armL.r), `${id} ${q}`).toBeLessThan(0.1);
      }
    }
  });
});

// Owner, 7 Dec: "lộ 2 cánh tay lúc đập tay lên xuống", then, of raised
// side wings, "dơ hai tay lên bay cao quá rồi, làm như lúc ban đầu". A flying
// Sproutling beats its leafy arms as at first (6 Dec), and from the front
// they stay behind its body.
describe("a flying Sproutling beats its leafy arms as little wings", () => {
  for (const view of ["front", "side", "back"] as const)
    it(`they beat out from its sides, never raised high (${view})`, () => {
      const a = new PetAnimator(skin("pet-sproutling-classic"), 1);
      let lo = 9,
        hi = 0;
      for (const flight of [0, 1])
        for (let f = 0; f < 90; f++) {
          frame(a, f / 60, { airborne: true, air: 1, flight, view });
          for (const r of [a.pose.armL.r, a.pose.armR.r]) {
            lo = Math.min(lo, Math.abs(r));
            hi = Math.max(hi, Math.abs(r));
          }
        }
      expect(hi, "never raised above its shoulders").toBeLessThan(1.45);
      expect(hi - lo, "they beat").toBeGreaterThan(0.6);
    });

  it("whatever it does, from the front and behind its arms stay behind its body", () => {
    // (Owner, 7 Dec: "mọi hành động của sprout thì nên giữ 2 tay phía sau
    // body của nó nha, góc nhìn trước và sau".)
    const s = skin("pet-sproutling-classic");
    const tricks = Object.keys(PET_TRICK_SECONDS) as PetTrick[];
    const fidgets: Fidget[] = [
      "look",
      "stretch",
      "wag",
      "peek",
      "nose",
      "ruffle",
      "flutter",
    ];
    type Act = { name: string; o: Partial<PetMoveInput>; fidget?: Fidget };
    const acts: Act[] = [
      { name: "stand", o: {} },
      { name: "walk", o: { speed: 1 } },
      { name: "hover", o: { airborne: true, air: 1, flight: 0 } },
      { name: "fly", o: { airborne: true, air: 1, flight: 1, speed: 1 } },
      ...tricks.map((trick) => ({ name: trick, o: { trick } })),
      ...fidgets.map((fidget) => ({
        name: fidget,
        o: { airborne: true, air: 1, flight: 0 },
        fidget,
      })),
    ];
    for (const view of ["front", "back"] as const) {
      const parts = petLayers(s, "t", view).layers.map(([layer]) => ({
        layer,
      }));
      for (const act of acts) {
        const a = new PetAnimator(s, 1);
        a.reset(false, view);
        if (act.fidget) a.fidgetNow(act.fidget);
        for (let f = 0; f < 120; f++) {
          frame(a, f / 60, {
            ...act.o,
            trickP: act.o.trick ? f / 120 : 0,
            view,
          });
          if (a.view !== view) continue;
          const order = partsInOrder(parts, a).map((p) => p.layer);
          const body = order.indexOf("body");
          expect(
            order.indexOf("armL"),
            `${view} ${act.name} armL`,
          ).toBeLessThan(body);
          expect(
            order.indexOf("armR"),
            `${view} ${act.name} armR`,
          ).toBeLessThan(body);
        }
      }
    }
  });
});

describe("a Mythical's ornament", () => {
  it("moves on its own: the comet bobs, a bloom and a sea fan sway", () => {
    for (const id of [
      "pet-quillpup-cometking",
      "pet-sproutling-aurora",
      "pet-shellkin-leviathan",
    ]) {
      const a = new PetAnimator(skin(id), 1);
      a.reset(false, "front");
      const seen = new Set<string>();
      for (const t of [0.3, 0.9, 1.5, 2.1]) {
        frame(a, t);
        const j = a.pose.accTop;
        seen.add([j.y, j.r, j.sx].map((v) => v.toFixed(3)).join(","));
      }
      expect(seen.size, id).toBeGreaterThan(2);
    }
  });

  it("leaves a pet without one still", () => {
    const a = new PetAnimator(skin("pet-quillpup-classic"), 1);
    a.reset(false, "front");
    frame(a, 1.2);
    expect(a.pose.accTop.r).toBe(0);
    expect(a.pose.accTop.y).toBe(0);
  });
});

describe("its feet while it stands", () => {
  // Owner, 15 Dec: "phần chân của cả rùa và nhím ko di chuyển vậy cứng đơ.
  // chỉ có mỗi trong plaza là thấy có cử động": its feet moved only on a
  // walk. Standing (the Lobby, the stage, a fight's waits) they lift now
  // and then, smoothly.
  for (const id of ["pet-quillpup-classic", "pet-shellkin-classic"])
    it(`${id}: a foot lifts and sets down within 10 s, never jumping`, () => {
      const a = new PetAnimator(skin(id), 2);
      let lifted = 0,
        prev = { l: 0, r: 0 };
      // A quick tap moves a foot under 0.6 a frame; a pop would be its
      // whole lift (3 or so) in one.
      for (let t = 0; t < 10; t += 1 / 60) {
        frame(a, t);
        const l = a.pose.footL.y,
          r = a.pose.footR.y;
        lifted = Math.min(lifted, l, r);
        expect(Math.abs(l - prev.l), `t=${t.toFixed(2)}`).toBeLessThan(0.6);
        expect(Math.abs(r - prev.r), `t=${t.toFixed(2)}`).toBeLessThan(0.6);
        prev = { l, r };
      }
      expect(lifted).toBeLessThan(-1);
    });

  it("a flier's feet hang as before (none of this)", () => {
    expect(PET_MOVES.sproutling.feet).toBeNull();
  });
});
