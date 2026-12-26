import { afterEach, describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  partLayout,
  raisedArt,
  raisedKey,
  rigAssets,
} from "../../apps/client/src/animation/assets";
import { REDESIGN_HEAD_SHAPE } from "../../apps/client/src/champion-redesign/head-shape";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  raisedArmsOf,
  raisedDrawingsOf,
  useRedesign,
} from "../../apps/client/src/champion-redesign/registry";
import {
  creatureLayers,
  creatureSvgRenderer,
} from "../../apps/client/src/creature-design";
import {
  antennaLanterns,
  antennaRoots,
} from "../../apps/client/src/skins/antenna-hang";
import { armSeat } from "../../apps/client/src/skins/arm-seat";
import { haloHeight } from "../../apps/client/src/skins/halo-height";
import {
  headOutline,
  headSpan,
  skullTop,
} from "../../apps/client/src/skins/head-fit";
import { headSeat } from "../../apps/client/src/skins/head-seat";
import { HEAD } from "../../apps/client/src/skins/skin-art";
import { epicBackCut } from "../../apps/client/src/skins/epic-coat";
import {
  napeDrop,
  pastNewHead,
  strapEnd,
  stretchedToHead,
  tiedRound,
} from "../../apps/client/src/skins/head-stretch";
import { HEAD_SHAPE } from "../../apps/client/src/skins/head-shape";
import type { Kit } from "../../apps/client/src/skins/modern-designs";
import { malletHead } from "../../apps/client/src/skins/legend-details";
import { drawClassic } from "./classic-cast";
import { drawOlder } from "./older-drawing";

// The game draws the 2.0 champions; these tests put them beside version 1's.
drawClassic();
drawOlder("pyranda-nova-vanguard");

/** The skins that hand Pyranda something in place of its chestnut. (Emberkiln
 * is a tailored costume: redrawn-mythicals.test.ts looks at what it holds.) */
const PAW_ITEMS = [
  "nova-vanguard",
  "sky-pirates",
  "stars-stripes",
  "sun-dynasty",
  "wa-no-kokoro",
  "hua-yun",
  "alma-mexicana",
].map((name) => `pyranda-${name}`);
const FRONT = { side: 0, back: false };
const polish = (id: CharacterId) => useRedesign(id, POLISHED[id]!);
const raisedOf = (id: CharacterId, skin: string) =>
  rigAssets(id, { skin }, ["down"])
    .map(({ key }) => key)
    .filter((key) => key.includes("-raised"));

describe("skins on a redesigned champion", () => {
  afterEach(() => {
    for (const id of Object.keys(CHARACTERS) as CharacterId[])
      useRedesign(id, null);
  });

  it("wear hats on the new head's outline, and on today's without a redesign", () => {
    const kit = { ...FRONT, id: "pyranda" as const };
    expect(headOutline(kit)).toBe(HEAD_SHAPE.pyranda.down);
    polish("pyranda");
    expect(headOutline(kit)).toBe(REDESIGN_HEAD_SHAPE.pyranda.down);
  });

  it("sit on the middle of Terradon's round new skull in profile", () => {
    expect(headSeat("terradon", "left").cx).toBe(HEAD.terradon.left.cx);
    polish("terradon");
    const kit = { id: "terradon" as const, side: -1, back: false };
    const [left, right] = headSpan(kit, skullTop(kit) + 12);
    expect(headSeat("terradon", "left").cx).toBeCloseTo((left + right) / 2, 0);
  });

  it("wear a glass helmet stretched from today's skull to the new one", () => {
    const dot = "<i/>";
    expect(stretchedToHead("shadopus", "down", dot)).toBe(dot);
    for (const id of Object.keys(POLISHED) as CharacterId[]) {
      polish(id);
      const [sx, , , sy, tx] = /matrix\((.*?)\)/
        .exec(stretchedToHead(id, "down", dot))![1]
        .split(" ")
        .map(Number);
      // On the middle line, whatever hangs out on one side of the head.
      expect(sx * 100 + tx, id).toBeCloseTo(100, 1);
      for (const s of [sx, sy]) expect(Math.abs(s - 1), id).toBeLessThan(0.25);
    }
  });

  it("show the arms beside an Epic coat, and keep today's panel without a redesign", () => {
    const back = { id: "pyranda" as const, C: 100, T: 125, B: 160, W: 18 };
    const edge = () => Number(/^M([\d.]+)/.exec(epicBackCut(back, 2))![1]);
    expect(edge()).toBe(back.C - back.W - 2);
    polish("pyranda");
    expect(edge()).toBeGreaterThan(back.C - back.W);
  });

  it("tie a bandana from edge to edge of the new skull, and leave today's", () => {
    const ends = [63, 137] as const;
    const kit = { ...FRONT, id: "cindrake" as const };
    expect(tiedRound(kit, 60, ends).at(ends[0])).toBe(ends[0]);
    polish("cindrake");
    const [left, right] = headSpan(kit, 60);
    const tied = tiedRound(kit, 60, ends);
    expect(tied.at(ends[0])).toBeCloseTo(left + 1, 0);
    expect(tied.at(ends[1])).toBeCloseTo(right - 1, 0);
  });

  it("end a strap and hang a slung piece behind the new skull in profile, and leave today's", () => {
    const kit = { id: "lumoth" as const, side: -1, back: false };
    expect(strapEnd(kit, 60, 120)).toBe(120);
    expect(pastNewHead(kit, 120, 90, 1, 8)).toBe(120);
    polish("lumoth");
    const back = (y: number) => headSpan(kit, y)[1];
    // The strap is on a head layer, which profiles widen about x = 100.
    expect(100 + (strapEnd(kit, 60, 120) - 100) * 1.08).toBeCloseTo(
      back(60) - 1,
      0,
    );
    expect(pastNewHead(kit, 120, 90, 1, 8)).toBe(back(90) + 8);
  });

  it("hang lanterns from the new antennae, alike on both sides", () => {
    const kit = { ...FRONT, id: "lumoth", hx: 100, ht: 45 } as Kit;
    expect(antennaLanterns(kit)).toEqual([
      [58, 43],
      [142, 43],
    ]);
    expect(antennaRoots(kit, 41)).toEqual([
      [78, 41],
      [122, 41],
    ]);
    polish("lumoth");
    for (const spots of [antennaLanterns(kit), antennaRoots(kit, 41)]) {
      const [[left, y], [right, sameY]] = spots;
      expect(left + right).toBeCloseTo(200, 5);
      expect(y).toBe(sameY);
    }
    const [[facingLeft]] = antennaLanterns({ ...kit, side: -1 } as Kit),
      [[facingRight]] = antennaLanterns({ ...kit, side: 1 } as Kit);
    expect(facingLeft).toBeGreaterThan(100);
    expect(facingLeft + facingRight).toBeCloseTo(200, 5);
  });

  it("part Mystowl's wings from behind over a costume, not under a hat alone", () => {
    polish("mystowl");
    const wings = (skin: string) =>
      creatureLayers("mystowl", "up", "normal", { skin }).layers.wings;
    const parted = /scale\(\.8 1\)/;
    for (const skin of ["hua-yun", "clockwork", "wayfarer"])
      expect(wings(`mystowl-${skin}`), skin).toMatch(parted);
    for (const skin of ["scholar", "snowy"])
      expect(wings(`mystowl-${skin}`), skin).not.toMatch(parted);
  });

  it("part Halcyra's wings from behind over a costume, not under a hat alone", () => {
    polish("halcyra");
    const wings = (skin: string) =>
      creatureLayers("halcyra", "up", "test", { skin }).layers.wings;
    const parted = /translate\(-9 0\)/;
    for (const skin of ["hero-squad", "nova-vanguard", "grand-prix"])
      expect(wings(`halcyra-${skin}`), skin).toMatch(parted);
    for (const skin of ["fletcher", "sunset"])
      expect(wings(`halcyra-${skin}`), skin).not.toMatch(parted);
  });

  it("float a halo clear above Lumoth's new fluff", () => {
    expect(haloHeight("lumoth", 36)).toBe(36);
    polish("lumoth");
    expect(haloHeight("lumoth", 36)).toBeLessThan(22 - 8);
  });

  it("move a nape collar down with a head that hangs lower, never up", () => {
    expect(napeDrop("pyranda")).toBe(0);
    for (const id of Object.keys(POLISHED) as CharacterId[]) {
      polish(id);
      expect(napeDrop(id), id).toBeGreaterThanOrEqual(0);
    }
    expect(napeDrop("pyranda")).toBeGreaterThan(2);
  });

  it("put their emblem on the new mallet's head, mirrored in the right view", () => {
    expect(malletHead(FRONT)).toEqual({ x: 150.7, y: 101.5 });
    expect(malletHead({ side: 1, back: false })).toEqual({ x: 54, y: 106 });
    polish("astrabun");
    const [x, y] = POLISHED.astrabun!.propHead!.left;
    expect(malletHead({ side: -1, back: false })).toEqual({ x, y });
    expect(malletHead({ side: 1, back: false })).toEqual({ x: 200 - x, y });
  });

  it("have raised arms in their own colors, and share one drawing where they wear nothing", () => {
    polish("voltkit");
    expect(raisedOf("voltkit", "voltkit-wayfarer")).toEqual([
      expect.stringContaining("armR"),
    ]);
    // Its string of firecrackers hangs on the right arm alone.
    expect(raisedOf("voltkit", "voltkit-hua-yun")).toEqual([
      expect.stringContaining("armL"),
      expect.stringContaining("armR"),
    ]);
  });

  it.each(PAW_ITEMS)(
    "%s: is held in the new paws, and goes up with one",
    (skin) => {
      const armIn = (dir: "down" | "left" | "right", pose: "rest" | "raised") =>
        creatureLayers("pyranda", dir, "normal", { skin }, false, pose).layers;
      const today = armIn("down", "rest").armR;
      polish("pyranda");
      for (const dir of ["down", "left", "right"] as const) {
        const { armR, body } = armIn(dir, "rest");
        // Its own chestnut is off, and the paw closes over the skin's thing.
        expect(armR + body, dir).not.toContain("#9a5a2c");
        expect(armR, dir).toMatch(/^<g class="skin-accessory/);
        const raised = armIn(dir, "raised").armR;
        expect(raised, dir).toMatch(
          /<g class="skin-accessory[^>]*><g transform=/,
        );
        expect(raised.indexOf("skin-accessory"), dir).toBeGreaterThan(0);
      }
      expect(armIn("down", "rest").armR).not.toBe(today);
    },
  );

  it("mirror a seat for the left arm and for the right view", () => {
    expect(armSeat("auralynx", "down", "armR")).toBeUndefined();
    polish("auralynx");
    const seat = armSeat("auralynx", "down", "armR")!;
    const across = 200 - seat.rest[0];
    expect(armSeat("auralynx", "down", "armL")!.rest).toEqual([
      across,
      seat.rest[1],
    ]);
    const side = armSeat("auralynx", "left", "armR")!;
    const other = armSeat("auralynx", "right", "armR")!;
    expect(other.rest[0]).toBeCloseTo(200 - side.rest[0]);
    expect(other.turn).toBe(-side.turn);
  });
});

/** A raised arm's drawing without its place: what is inside its own group. */
const inPlace =
  /translate\((-?[\d.]+) (-?[\d.]+)\) scale\((-?[\d.]+)( -?[\d.]+)?\)/;
describe("a redesigned champion's left arm, raised", () => {
  const ids = Object.keys(POLISHED) as CharacterId[];
  afterEach(() => ids.forEach((id) => useRedesign(id, null)));

  it("is the right one mirrored: nothing on either side differs", () => {
    for (const id of ids) {
      polish(id);
      if (raisedArmsOf(id).length < 2) continue;
      for (const dir of ["down", "up"] as const) {
        const draw = creatureSvgRenderer(
          id,
          dir,
          "normal",
          null,
          false,
          "raised",
        );
        const [left, right] = (["armL", "armR"] as const).map((arm) => {
          const svg = draw(arm, "0 0 200 200").replaceAll(arm, "arm");
          const [, x, y, scale] = svg.match(inPlace)!;
          return { x: +x, y, scale: +scale, art: svg.replace(inPlace, "") };
        });
        expect(left.art, `${id} ${dir}`).toBe(right.art);
        expect([left.x, left.y, left.scale]).toEqual([
          200 - right.x,
          right.y,
          -right.scale,
        ]);
      }
    }
  });

  it("shares the right one's texture and turns about its own shoulder", () => {
    polish("voltkit");
    const made = rigAssets("voltkit", null, ["down"]).map(({ key }) => key);
    expect(made.filter((key) => key.includes("-raised"))).toEqual([
      raisedKey("voltkit", "down", "armR"),
    ]);
    const art = raisedArt.get(raisedKey("voltkit", "down", "armL"))!;
    expect(art).toMatchObject({
      key: raisedKey("voltkit", "down", "armR"),
      flipX: true,
    });
    // The crop mirrored about the body's middle, its pivot at the left shoulder.
    const { box } = partLayout("voltkit", "armR", "down"),
      { x } = partLayout("voltkit", "armL", "down");
    const mirrored = 200 - box[0] - box[2];
    expect(mirrored + art.origin[0] * box[2]).toBeCloseTo(x * 2 + 100);
  });

  it("has no drawing in profile, where only the near arm is raised", () => {
    polish("cindrake");
    expect(raisedDrawingsOf("cindrake", "left")).toEqual(["armR"]);
    polish("astrabun");
    expect(raisedDrawingsOf("astrabun", "down")).toEqual(["armL"]);
    expect(raisedDrawingsOf("astrabun", "left")).toEqual([]);
  });
});
