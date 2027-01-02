/**
 * What code draws on the Spire's courts (apps/client/src/spire-court-art.ts):
 * each zone's look and the unknown zones' (`spireZoneTheme`), the floor tint
 * by zone, the carved number, how the rig reads a snapshot's zone, the boss
 * floors' summit courts (and the Storm Twins' own Conductor Ring left as it
 * was), and the Echoes' tint on each zone's stone.
 */
import { describe, expect, it } from "vitest";
import {
  SPIRE_ZONE_THEMES,
  paintDreamSummitGrade,
  paintEmberSummitGrade,
  paintLagoonSummitGrade,
  paintLanternSummitGrade,
  paintRadiantSummitGrade,
  paintSpireSummitGrade,
  paintStormSummitGrade,
  spireFloorPieces,
  spireFloorTint,
  spireNumberOffset,
  spireZoneTheme,
} from "../../apps/client/src/spire-court-art";
import {
  MODELED_ZONES,
  modeledZone,
} from "../../apps/client/src/courts/modeled-spire";
import {
  SPIRE_ATRIUM_SUMMIT_FLOOR,
  SPIRE_DECK_SUMMIT_FLOOR,
  SPIRE_LAGOON_SUMMIT_FLOOR,
  SPIRE_SUMMIT_FLOOR,
  SPIRE_RING_SUMMIT_FLOOR,
  SPIRE_TERRACE_SUMMIT_FLOOR,
  SPIRE_YARD_SUMMIT_FLOOR,
  hasSpireSummitArena,
  isSpireSummitFloorId,
  nextSpireCourtView,
  spireCourtView,
  spireFloorId,
  spireSummitArt,
  spireSummitFloorId,
  spireSummitFloorOf,
} from "../../apps/client/src/spire-court-rig";
import {
  fingerprint,
  installRecordingDocument,
  recordingContext,
} from "./canvas-recorder";
import {
  ECHO_SKILL_COLOR,
  ECHO_TINT,
  ECHO_TINT_HURT,
  ECHO_TINT_HURT_Z4,
  ECHO_TINT_Z4,
  ECHO_TINT_HURT_Z5,
  ECHO_TINT_Z5,
  ECHO_TINT_HURT_Z6,
  ECHO_TINT_Z6,
  ECHO_WASH_Z6,
  ECHO_TINT_HURT_Z7,
  ECHO_TINT_Z7,
  ECHO_WASH_Z7,
  spireEchoTint,
} from "../../apps/client/src/spire-art";
import {
  SPIRE_PHONE_CONTROLS,
  spireUnderControls,
} from "../../packages/shared/src/spire";
import { paintRaidFloor } from "../../apps/client/src/raid-floors";
import { paintIllustratedRaidFloor } from "../../apps/client/src/raid-arena-art";

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return { r, g, b, l: 0.3 * r + 0.59 * g + 0.11 * b };
};
describe("spireZoneTheme", () => {
  it("gives each zone its own look; unknown zones take zone 1's, in its art and its model", () => {
    for (const z of [1, 2, 3, 4, 5, 6, 7]) {
      expect(spireZoneTheme(z)).toBe(SPIRE_ZONE_THEMES[z]);
      expect(modeledZone(z)).toBe(MODELED_ZONES[z]);
    }
    for (const z of [0, -1, 8, 99, NaN, 1.5, 6.5]) {
      expect(spireZoneTheme(z)).toBe(SPIRE_ZONE_THEMES[1]);
      expect(modeledZone(z)).toBe(MODELED_ZONES[1]);
    }
  });
  it("zone 7's number is centered on the ring for every floor 61 to 69 (no number on floor 70)", () => {
    for (let f = 61; f <= 69; f++) {
      const kind = f === 65 ? "elite" : "wave";
      const n = spireFloorPieces(7, f, kind, 1.4).find(
        (p) => p.name === "number",
      )!;
      expect(n.x + n.w / 2).toBe(800);
      expect(n.y + n.h / 2).toBe(450);
      const log: string[] = [];
      n.paint(recordingContext(log));
      // Two digits at the two-digit size, centered by the glyphs' ink.
      expect(log).toContain('font=700 104px Georgia, "Times New Roman", serif');
      expect(log.filter((l) => l.startsWith(`fillText(${f},`)).length).toBe(3);
    }
    expect(
      spireFloorPieces(7, 70, "boss", 1.4).find((p) => p.name === "number"),
    ).toBeUndefined();
  });
  it("tints the platform by height in the zone's dusk (zone 1 unchanged)", () => {
    expect(spireFloorTint(1)).toBe(0xffffff);
    expect(spireFloorTint(1, 1)).toBe(0xffffff);
    expect(spireFloorTint(10)).toBe(0xcec2e6);
    expect(spireFloorTint(9, 1)).toBe(spireFloorTint(9));
    expect(spireFloorTint(11, 2)).toBe(0xffffff);
    // Zone 2's top floors are bluer than zone 1's violet dusk.
    const blue = (tint: number) => (tint & 255) - (tint >> 16);
    expect(blue(spireFloorTint(19, 2))).toBeGreaterThan(
      blue(spireFloorTint(19, 1)),
    );
    expect(spireFloorTint(19, 2)).toBeLessThan(0xffffff);
    // Zone 3: untinted on its first floor, a cool night dusk at the top
    // (bluer than zone 1's), never so dark the slate turns black.
    expect(spireFloorTint(21, 3)).toBe(0xffffff);
    expect(spireFloorTint(29, 3)).toBeLessThan(0xffffff);
    expect(blue(spireFloorTint(29, 3))).toBeGreaterThan(
      blue(spireFloorTint(29, 1)),
    );
    expect(spireFloorTint(29, 3) >> 16).toBeGreaterThan(170);
    expect(spireFloorTint(25, 3)).toBeGreaterThan(spireFloorTint(29, 3));
    // Zone 4: untinted on its first floor, a deeper indigo at the top (blue
    // leads more than zone 1's dusk, darker than zone 3's), never so dark
    // the marble loses its pale.
    expect(spireFloorTint(31, 4)).toBe(0xffffff);
    expect(blue(spireFloorTint(39, 4))).toBeGreaterThan(
      blue(spireFloorTint(39, 1)),
    );
    expect(spireFloorTint(39, 4) >> 16).toBeLessThan(
      spireFloorTint(29, 3) >> 16,
    );
    expect(spireFloorTint(39, 4) >> 16).toBeGreaterThan(140);
    expect(spireFloorTint(35, 4)).toBeGreaterThan(spireFloorTint(39, 4));
    // Zone 5: untinted on its first floor, a warm gold sunset at the top
    // (red leads blue, unlike every other zone's dusk), never dark.
    expect(spireFloorTint(41, 5)).toBe(0xffffff);
    const warm = (tint: number) => (tint >> 16) - (tint & 255);
    expect(warm(spireFloorTint(49, 5))).toBeGreaterThan(50);
    for (const z of [1, 2, 3, 4])
      expect(warm(spireFloorTint(49, z))).toBeLessThan(0);
    expect(spireFloorTint(49, 5) >> 16).toBeGreaterThan(240);
    expect(spireFloorTint(45, 5)).toBeGreaterThan(spireFloorTint(49, 5));
    // Zone 6: untinted on its first floor, a crimson night at the top (red
    // leads green and blue), never so dark the basalt turns black.
    expect(spireFloorTint(51, 6)).toBe(0xffffff);
    const red = (tint: number) => (tint >> 16) - ((tint >> 8) & 255);
    expect(red(spireFloorTint(59, 6))).toBeGreaterThan(30);
    for (const z of [1, 2, 3, 4])
      expect(red(spireFloorTint(59, z))).toBeLessThan(15);
    expect(spireFloorTint(59, 6) >> 16).toBeGreaterThan(220);
    expect(spireFloorTint(55, 6)).toBeGreaterThan(spireFloorTint(59, 6));
    // Zone 7: untinted on its first floor, a cold storm night at the top
    // (blue leads, darker than zone 3's), never so dark the slate turns
    // black.
    expect(spireFloorTint(61, 7)).toBe(0xffffff);
    expect(blue(spireFloorTint(69, 7))).toBeGreaterThan(35);
    expect(blue(spireFloorTint(69, 7))).toBeGreaterThan(
      blue(spireFloorTint(69, 1)),
    );
    expect(spireFloorTint(69, 7) >> 16).toBeLessThan(
      spireFloorTint(29, 3) >> 16,
    );
    expect(spireFloorTint(69, 7) >> 16).toBeGreaterThan(160);
    expect(spireFloorTint(65, 7)).toBeGreaterThan(spireFloorTint(69, 7));
  });
});

describe("the rig's zone", () => {
  it("comes from the snapshot when it carries one, else from the floor", () => {
    expect(spireCourtView({ spire: { floor: 3, kind: "wave" } })).toEqual({
      zone: 1,
      floor: 3,
      kind: "wave",
    });
    expect(spireCourtView({ spire: { floor: 15, kind: "elite" } })?.zone).toBe(
      2,
    );
    expect(spireCourtView({ spire: { floor: 20, kind: "boss" } })?.zone).toBe(
      2,
    );
    expect(
      spireCourtView({ spire: { floor: 12, kind: "wave", zone: 1 } })?.zone,
    ).toBe(1);
    expect(spireCourtView(undefined)).toBeUndefined();
    expect(spireCourtView({})).toBeUndefined();
    expect(spireFloorId({ zone: 2, floor: 11, kind: "wave" })).toBe("spire-z2");
    expect(spireCourtView({ spire: { floor: 25, kind: "elite" } })?.zone).toBe(
      3,
    );
    expect(
      spireCourtView({ spire: { floor: 5, kind: "elite", zone: 3 } })?.zone,
    ).toBe(3);
    expect(spireFloorId({ zone: 3, floor: 21, kind: "wave" })).toBe("spire-z3");
    expect(spireCourtView({ spire: { floor: 35, kind: "elite" } })?.zone).toBe(
      4,
    );
    expect(spireCourtView({ spire: { floor: 40, kind: "boss" } })?.zone).toBe(
      4,
    );
    expect(spireFloorId({ zone: 4, floor: 31, kind: "wave" })).toBe("spire-z4");
    expect(spireCourtView({ spire: { floor: 45, kind: "elite" } })?.zone).toBe(
      5,
    );
    expect(spireCourtView({ spire: { floor: 50, kind: "boss" } })?.zone).toBe(
      5,
    );
    expect(spireFloorId({ zone: 5, floor: 41, kind: "wave" })).toBe("spire-z5");
  });
  it("paints zone 2's next floors ahead (floor 19's next is the boss, 20)", () => {
    expect(nextSpireCourtView({ zone: 1, floor: 9, kind: "wave" })).toEqual({
      zone: 1,
      floor: 10,
      kind: "boss",
    });
    expect(nextSpireCourtView({ zone: 2, floor: 14, kind: "wave" })).toEqual({
      zone: 2,
      floor: 15,
      kind: "elite",
    });
    expect(nextSpireCourtView({ zone: 2, floor: 19, kind: "wave" })).toEqual({
      zone: 2,
      floor: 20,
      kind: "boss",
    });
    expect(nextSpireCourtView({ zone: 3, floor: 24, kind: "wave" })).toEqual({
      zone: 3,
      floor: 25,
      kind: "elite",
    });
    expect(nextSpireCourtView({ zone: 3, floor: 29, kind: "wave" })).toEqual({
      zone: 3,
      floor: 30,
      kind: "boss",
    });
    expect(nextSpireCourtView({ zone: 4, floor: 34, kind: "wave" })).toEqual({
      zone: 4,
      floor: 35,
      kind: "elite",
    });
    expect(nextSpireCourtView({ zone: 4, floor: 39, kind: "wave" })).toEqual({
      zone: 4,
      floor: 40,
      kind: "boss",
    });
    expect(nextSpireCourtView({ zone: 5, floor: 44, kind: "wave" })).toEqual({
      zone: 5,
      floor: 45,
      kind: "elite",
    });
    expect(nextSpireCourtView({ zone: 5, floor: 49, kind: "wave" })).toEqual({
      zone: 5,
      floor: 50,
      kind: "boss",
    });
  });
});

describe("summit courts", () => {
  it("the ring's rim lightning is never under a phone's touch controls", () => {
    const log: string[] = [];
    paintStormSummitGrade(recordingContext(log));
    const moves = log
      .filter((l) => /^(moveTo|lineTo)\(/.test(l))
      .map((l) =>
        l
          .replace(/^\w+\(/, "")
          .replace(")", "")
          .split(",")
          .map(Number),
      );
    expect(moves.length).toBeGreaterThan(40);
    for (const [x, y] of moves) {
      expect(spireUnderControls(x, y, 30)).toBe(false);
      // Inside the edge band only (the rush box and posts stand far in).
      expect(Math.min(x, 1600 - x, y, 900 - y)).toBeLessThan(40);
    }
    expect(SPIRE_PHONE_CONTROLS.length).toBeGreaterThan(0);
  });
  it.each([
    [10, paintSpireSummitGrade, "17:988c926"],
    [20, paintLagoonSummitGrade, "27227:ec6d12f0"],
    [30, paintLanternSummitGrade, "11019:17b44c57"],
    [40, paintDreamSummitGrade, "641:4352ae5a"],
    [50, paintRadiantSummitGrade, "746:5c246c9a"],
    [60, paintEmberSummitGrade, "1118:6e2bc7bb"],
    [70, paintStormSummitGrade, "707:543c6732"],
  ])(
    "floor %i's grade paints exactly as it did (recorded 2 Jan 2027)",
    (_, grade, recorded) => {
      const log: string[] = [];
      grade(recordingContext(log));
      expect(fingerprint(log)).toBe(recorded);
    },
  );
  // Recorded with the raid worlds repainted to the PvP courts' standard (world-art/, 5 Dec 2026).
  it("the Storm Twins' own Conductor Ring paints exactly as it did (recipe recorded with the painted worlds)", () => {
    const log: string[] = [];
    const undo = installRecordingDocument(log);
    try {
      paintRaidFloor(recordingContext(log), "conductor-ring");
      paintIllustratedRaidFloor(recordingContext(log), "conductor-ring");
    } finally {
      undo();
    }
    expect(fingerprint(log)).toBe("29491:819c861a");
  });
  it("floor 10 on Cragmuff's court, floor 20 on Tidelotl's lagoon, each graded", () => {
    expect(spireSummitFloorId(1)).toBe(SPIRE_SUMMIT_FLOOR);
    expect(spireSummitFloorId(2)).toBe(SPIRE_LAGOON_SUMMIT_FLOOR);
    expect(spireSummitFloorId(8)).toBe(SPIRE_SUMMIT_FLOOR);
    expect(spireSummitFloorOf("lagoon")).toBe(SPIRE_LAGOON_SUMMIT_FLOOR);
    expect(spireSummitFloorOf("classic")).toBe(SPIRE_SUMMIT_FLOOR);
    expect(isSpireSummitFloorId(SPIRE_SUMMIT_FLOOR)).toBe(true);
    expect(isSpireSummitFloorId(SPIRE_LAGOON_SUMMIT_FLOOR)).toBe(true);
    expect(isSpireSummitFloorId("lagoon")).toBe(false);
    expect(spireSummitArt(SPIRE_SUMMIT_FLOOR)).toEqual({
      picture: "raid-coliseum",
      grade: paintSpireSummitGrade,
    });
    expect(spireSummitArt(SPIRE_LAGOON_SUMMIT_FLOOR)).toEqual({
      picture: "lagoon",
      grade: paintLagoonSummitGrade,
    });
  });
  it("floor 30 on Inkpurr's Lantern Yard, with its own grade (Inkpurr's raid untouched)", () => {
    expect(spireSummitFloorId(3)).toBe(SPIRE_YARD_SUMMIT_FLOOR);
    expect(spireSummitFloorOf("lantern-yard")).toBe(SPIRE_YARD_SUMMIT_FLOOR);
    expect(isSpireSummitFloorId(SPIRE_YARD_SUMMIT_FLOOR)).toBe(true);
    expect(isSpireSummitFloorId("lantern-yard")).toBe(false);
    expect(spireSummitArt(SPIRE_YARD_SUMMIT_FLOOR)).toEqual({
      picture: "lantern-yard",
      grade: paintLanternSummitGrade,
    });
    // Only boss floors with a summit of their own take one; the raid's own
    // arena id is never a summit texture.
    expect(hasSpireSummitArena("lantern-yard")).toBe(true);
    expect(hasSpireSummitArena("lagoon")).toBe(true);
    expect(hasSpireSummitArena("classic")).toBe(false);
    expect(hasSpireSummitArena("conductor-ring")).toBe(true);
    expect(hasSpireSummitArena("raid-coliseum")).toBe(false);
    expect(
      new Set([
        SPIRE_SUMMIT_FLOOR,
        SPIRE_LAGOON_SUMMIT_FLOOR,
        SPIRE_YARD_SUMMIT_FLOOR,
        SPIRE_DECK_SUMMIT_FLOOR,
        SPIRE_ATRIUM_SUMMIT_FLOOR,
        SPIRE_TERRACE_SUMMIT_FLOOR,
        SPIRE_RING_SUMMIT_FLOOR,
      ]).size,
    ).toBe(7);
  });
  it("floor 40 on Snoozaku's Cloud Deck, with its own grade (Snoozaku's raid untouched)", () => {
    expect(spireSummitFloorId(4)).toBe(SPIRE_DECK_SUMMIT_FLOOR);
    expect(spireSummitFloorOf("cloud-deck")).toBe(SPIRE_DECK_SUMMIT_FLOOR);
    expect(hasSpireSummitArena("cloud-deck")).toBe(true);
    expect(isSpireSummitFloorId(SPIRE_DECK_SUMMIT_FLOOR)).toBe(true);
    // The raid's own arena id is never a summit texture.
    expect(isSpireSummitFloorId("cloud-deck")).toBe(false);
    expect(spireSummitArt(SPIRE_DECK_SUMMIT_FLOOR)).toEqual({
      picture: "cloud-deck",
      grade: paintDreamSummitGrade,
    });
    // The other zones keep theirs (an unbuilt zone's boss floor: zone 1's).
    expect(spireSummitFloorId(3)).toBe(SPIRE_YARD_SUMMIT_FLOOR);
    expect(spireSummitFloorId(8)).toBe(SPIRE_SUMMIT_FLOOR);
  });
  it("floor 50 on Prismell's Sun Atrium, with its own grade (Prismell's raid untouched)", () => {
    expect(spireSummitFloorId(5)).toBe(SPIRE_ATRIUM_SUMMIT_FLOOR);
    expect(spireSummitFloorOf("sun-atrium")).toBe(SPIRE_ATRIUM_SUMMIT_FLOOR);
    expect(hasSpireSummitArena("sun-atrium")).toBe(true);
    expect(isSpireSummitFloorId(SPIRE_ATRIUM_SUMMIT_FLOOR)).toBe(true);
    // The raid's own arena id is never a summit texture.
    expect(isSpireSummitFloorId("sun-atrium")).toBe(false);
    expect(spireSummitArt(SPIRE_ATRIUM_SUMMIT_FLOOR)).toEqual({
      picture: "sun-atrium",
      grade: paintRadiantSummitGrade,
    });
    // The other zones keep theirs.
    for (const [zone, id] of [
      [1, SPIRE_SUMMIT_FLOOR],
      [2, SPIRE_LAGOON_SUMMIT_FLOOR],
      [3, SPIRE_YARD_SUMMIT_FLOOR],
      [4, SPIRE_DECK_SUMMIT_FLOOR],
    ] as const)
      expect(spireSummitFloorId(zone)).toBe(id);
    expect(spireSummitFloorOf("cloud-deck")).toBe(SPIRE_DECK_SUMMIT_FLOOR);
  });
  it("floor 60 on Lumiwick's Sky Terrace, with its own grade (Lumiwick's raid untouched)", () => {
    expect(spireSummitFloorId(6)).toBe(SPIRE_TERRACE_SUMMIT_FLOOR);
    expect(spireSummitFloorOf("sky-terrace")).toBe(SPIRE_TERRACE_SUMMIT_FLOOR);
    expect(hasSpireSummitArena("sky-terrace")).toBe(true);
    expect(isSpireSummitFloorId(SPIRE_TERRACE_SUMMIT_FLOOR)).toBe(true);
    // The raid's own arena id is never a summit texture.
    expect(isSpireSummitFloorId("sky-terrace")).toBe(false);
    expect(spireSummitArt(SPIRE_TERRACE_SUMMIT_FLOOR)).toEqual({
      picture: "sky-terrace",
      grade: paintEmberSummitGrade,
    });
    // The other zones keep theirs; an unbuilt zone's boss floor, zone 1's.
    for (const [zone, id] of [
      [1, SPIRE_SUMMIT_FLOOR],
      [2, SPIRE_LAGOON_SUMMIT_FLOOR],
      [3, SPIRE_YARD_SUMMIT_FLOOR],
      [4, SPIRE_DECK_SUMMIT_FLOOR],
      [5, SPIRE_ATRIUM_SUMMIT_FLOOR],
      [7, SPIRE_RING_SUMMIT_FLOOR],
      [8, SPIRE_SUMMIT_FLOOR],
    ] as const)
      expect(spireSummitFloorId(zone)).toBe(id);
    expect(spireSummitFloorOf("sun-atrium")).toBe(SPIRE_ATRIUM_SUMMIT_FLOOR);
  });
  it("the terrace's summit grade is a soft crimson nightfall that keeps the middle lit", () => {
    const log: string[] = [];
    paintEmberSummitGrade(recordingContext(log));
    const multiply = log.indexOf("globalCompositeOperation=multiply");
    expect(multiply).toBeGreaterThanOrEqual(0);
    const fill = lum(log[multiply + 1].replace("fillStyle=", ""));
    // Rose-crimson: green drops most (the braziers' teal stands further
    // from the warm stone), soft: red keeps nearly all its light.
    expect(fill.r).toBeGreaterThan(fill.g + 20);
    expect(fill.b).toBeGreaterThanOrEqual(fill.g);
    expect(fill.r).toBeGreaterThan(215);
    expect(fill.l).toBeGreaterThan(190);
    // The edge's night starts about half way out (the braziers stay clear).
    expect(log.some((l) => /^Radial\d+\(800,450,414,/.test(l))).toBe(true);
    // Lanterns strung along the rim only (never inside the edge band).
    const papers = log.filter((l) =>
      /^Radial\d+\([\d.]+,[\d.]+,1,[\d.]+,[\d.]+,[\d.]+\)$/.test(l),
    );
    expect(papers.length).toBeGreaterThanOrEqual(24);
    for (const l of papers) {
      const [x, y] = l
        .replace(/^Radial\d+\(/, "")
        .split(",")
        .map(Number);
      expect(Math.min(x, 1600 - x, y, 900 - y)).toBeLessThan(40);
    }
    const of = (paint: (c: CanvasRenderingContext2D) => void) => {
      const l: string[] = [];
      paint(recordingContext(l));
      return fingerprint(l);
    };
    for (const other of [
      paintSpireSummitGrade,
      paintLagoonSummitGrade,
      paintLanternSummitGrade,
      paintDreamSummitGrade,
      paintRadiantSummitGrade,
    ])
      expect(of(paintEmberSummitGrade)).not.toBe(of(other));
  });
  it("the atrium's summit grade is a soft golden hour that keeps the middle lit", () => {
    const log: string[] = [];
    paintRadiantSummitGrade(recordingContext(log));
    const multiply = log.indexOf("globalCompositeOperation=multiply");
    expect(multiply).toBeGreaterThanOrEqual(0);
    const fill = lum(log[multiply + 1].replace("fillStyle=", ""));
    // A pale gold cream (blue drops; red and green stay level, so the
    // scramble's pink keeps its distance from the floor), soft: the atrium
    // is a bright picture already, and its light cues gain on a slightly
    // deeper floor.
    expect(fill.r).toBeGreaterThan(fill.b + 20);
    expect(Math.abs(fill.r - fill.g)).toBeLessThan(8);
    expect(fill.l).toBeGreaterThan(200);
    // The edge's dusk starts about half way out (the mirrors stay clear).
    expect(log.some((l) => /^Radial\d+\(800,450,414,/.test(l))).toBe(true);
    const of = (paint: (c: CanvasRenderingContext2D) => void) => {
      const l: string[] = [];
      paint(recordingContext(l));
      return fingerprint(l);
    };
    for (const other of [
      paintSpireSummitGrade,
      paintLagoonSummitGrade,
      paintLanternSummitGrade,
      paintDreamSummitGrade,
    ])
      expect(of(paintRadiantSummitGrade)).not.toBe(of(other));
  });
  it("the deck's summit grade is a soft twilight that keeps the middle lit", () => {
    const log: string[] = [];
    paintDreamSummitGrade(recordingContext(log));
    const multiply = log.indexOf("globalCompositeOperation=multiply");
    expect(multiply).toBeGreaterThanOrEqual(0);
    const fill = lum(log[multiply + 1].replace("fillStyle=", ""));
    // Periwinkle (blue leads), soft: the deck is a pale picture already.
    expect(fill.b).toBeGreaterThan(fill.g + 30);
    expect(fill.l).toBeGreaterThan(180);
    // The edge's night starts about half way out (the pads stay clear).
    expect(log.some((l) => /^Radial\d+\(800,450,414,/.test(l))).toBe(true);
    // Different from every other summit grade.
    const of = (paint: (c: CanvasRenderingContext2D) => void) => {
      const l: string[] = [];
      paint(recordingContext(l));
      return fingerprint(l);
    };
    for (const other of [
      paintSpireSummitGrade,
      paintLagoonSummitGrade,
      paintLanternSummitGrade,
    ])
      expect(of(paintDreamSummitGrade)).not.toBe(of(other));
  });
  it("the yard's summit grade is a soft violet midnight that keeps the middle lit and bakes no lantern light", () => {
    const log: string[] = [];
    paintLanternSummitGrade(recordingContext(log));
    // The violet recolors the yard and leaves its light as it is: a dark
    // wash over an already dark yard made the floor flat and gray.
    const recolor = log.indexOf("globalCompositeOperation=color");
    expect(recolor).toBeGreaterThanOrEqual(0);
    const [r, g, blue] = log[recolor + 1].match(/\d+/g)!.map(Number);
    expect(blue).toBeGreaterThan(r + 40);
    expect(r).toBeGreaterThan(g);
    expect(log).not.toContain("globalCompositeOperation=multiply");
    // The edge's night starts half way out (the lanterns' pools stay clear).
    const vignette = log.find((l) => /^Radial\d+\(800,450,450,/.test(l));
    expect(vignette).toBeDefined();
    // No warm light baked in: a snuffed lantern must look dark.
    const warm = log
      .flatMap((l) => [...l.matchAll(/rgba\((\d+),(\d+),(\d+),/g)])
      .filter(([, r, , b]) => Number(r) - Number(b) > 30);
    expect(warm).toEqual([]);
    expect(fingerprint(log)).not.toBe(
      fingerprint(
        (() => {
          const l: string[] = [];
          paintLagoonSummitGrade(recordingContext(l));
          return l;
        })(),
      ),
    );
  });
  it("the lagoon's summit grade is moonlit sand: its marks kept, a shore with foam round it", () => {
    const log: string[] = [];
    paintLagoonSummitGrade(recordingContext(log));
    // The day's color goes and its light stays, so every ripple is still there.
    expect(log).toContain("globalCompositeOperation=color");
    const fillAfter = (mode: string) =>
      log[log.indexOf(`globalCompositeOperation=${mode}`) + 1];
    // Dry until the tide comes, and it looks it: red leads in the sand, as blue
    // does in the sea. A blue night made the floor read as water.
    const [sandR, , sandB] = fillAfter("color").match(/\d+/g)!.map(Number);
    expect(sandR).toBeGreaterThan(sandB);
    const multiply = log.indexOf("globalCompositeOperation=multiply");
    expect(multiply).toBeGreaterThanOrEqual(0);
    expect(lum(fillAfter("multiply").replace("fillStyle=", "")).l).toBeLessThan(
      200,
    );
    // The sea lies outside the shore only: filled between it and the court.
    const sea = log.findIndex((l) => /^fill\(.*evenodd/.test(l));
    expect(sea).toBeGreaterThan(multiply);
  });
});

describe("Echoes on zone 3's dark court", () => {
  it("are pale violet ghosts there (flushing pink when hit); elsewhere the dark violet shade", () => {
    expect(spireEchoTint(1)).toEqual({
      tint: ECHO_TINT,
      hurtTint: ECHO_TINT_HURT,
    });
    expect(spireEchoTint(2)).toEqual({
      tint: ECHO_TINT,
      hurtTint: ECHO_TINT_HURT,
    });
    expect(spireEchoTint(undefined)).toEqual({
      tint: ECHO_TINT,
      hurtTint: ECHO_TINT_HURT,
    });
    const hexOf = (n: number) => `#${n.toString(16).padStart(6, "0")}`;
    const pale = lum(hexOf(spireEchoTint(3).tint)),
      dark = lum(hexOf(ECHO_TINT)),
      hurt = lum(hexOf(spireEchoTint(3).hurtTint));
    // Paler than the usual shade, still violet (blue leads), and the hit
    // flush reads by its hue (red leads).
    expect(pale.l).toBeGreaterThan(dark.l + 60);
    expect(pale.b).toBeGreaterThan(pale.r);
    expect(hurt.r).toBeGreaterThan(hurt.b);
    // Washed over in pale violet (a dark champion's outlines lift off the
    // slate; tests/visual/spire-court.spec.ts measures it), never elsewhere.
    const wash = spireEchoTint(3).wash!;
    expect(lum(hexOf(wash.color)).l).toBeGreaterThan(200);
    expect(wash.alpha).toBeGreaterThan(0.2);
    expect(wash.alpha).toBeLessThanOrEqual(0.35);
    for (const zone of [1, 2, 4, 5, undefined])
      expect(spireEchoTint(zone).wash).toBeUndefined();
  });
});

describe("Echoes on zone 4's pale court", () => {
  it("take a deeper violet shade there (no wash) and flush rose when hit", () => {
    expect(spireEchoTint(4)).toEqual({
      tint: ECHO_TINT_Z4,
      hurtTint: ECHO_TINT_HURT_Z4,
    });
    const hexOf = (n: number) => `#${n.toString(16).padStart(6, "0")}`;
    const deep = lum(hexOf(ECHO_TINT_Z4)),
      usual = lum(hexOf(ECHO_TINT)),
      hurt = lum(hexOf(ECHO_TINT_HURT_Z4)),
      marble = lum(MODELED_ZONES[4].plain.ground);
    // Darker than the usual shade and far darker than the marble,
    // still violet (tests/visual/spire-court.spec.ts measures the
    // Echoes on the court: 0.80-0.99 of their pixels stand clear).
    expect(deep.l).toBeLessThan(usual.l - 30);
    expect(deep.l).toBeLessThan(marble.l - 70);
    expect(deep.b).toBeGreaterThan(deep.r + 40);
    // The hit flush reads by hue on the pale stone (red leads, rose).
    expect(hurt.r).toBeGreaterThan(hurt.g + 60);
    expect(hurt.r).toBeGreaterThan(hurt.b);
  });
});

describe("the floor number's centring", () => {
  it("centres the glyphs' ink, not the font's em box", () => {
    // An old-style "7" (Georgia): ink from 40 px above the baseline to 30
    // below, its left edge 2 px right of the pen's centre, its right 30 px.
    const o = spireNumberOffset(
      {
        width: 60,
        actualBoundingBoxLeft: -2,
        actualBoundingBoxRight: 30,
        actualBoundingBoxAscent: 40,
        actualBoundingBoxDescent: 30,
      },
      118,
    );
    // Drawn at (o.x, o.y): ink from x -14..14 and y -35..35, round (0, 0).
    expect(o).toEqual({ x: -16, y: 5 });
    // Without glyph bounds: a lining digit's cap height, centred.
    expect(spireNumberOffset({ width: 60 }, 100)).toEqual({ x: 0, y: 35 });
  });
});

describe("Echoes on zone 5's bright court", () => {
  it("take a deep indigo shade there (no wash) and flush magenta when hit", () => {
    expect(spireEchoTint(5)).toEqual({
      tint: ECHO_TINT_Z5,
      hurtTint: ECHO_TINT_HURT_Z5,
    });
    const hexOf = (n: number) => `#${n.toString(16).padStart(6, "0")}`;
    const deep = lum(hexOf(ECHO_TINT_Z5)),
      usual = lum(hexOf(ECHO_TINT)),
      hurt = lum(hexOf(ECHO_TINT_HURT_Z5)),
      stone = lum(MODELED_ZONES[5].plain.ground);
    // Darker than the usual shade and far darker than the stone,
    // and cool (blue leads: gold's opposite) on the warm stone
    // (tests/visual/spire-court.spec.ts measures the Echoes on the court).
    expect(deep.l).toBeLessThan(usual.l - 30);
    expect(deep.l).toBeLessThan(stone.l - 70);
    expect(deep.b).toBeGreaterThan(deep.r + 50);
    // The hit flush reads by hue on the gold stone (magenta: red and blue
    // lead green), never a pale gold.
    expect(hurt.r).toBeGreaterThan(hurt.g + 100);
    expect(hurt.b).toBeGreaterThan(hurt.g + 50);
  });
});

describe("Echoes on zone 6's dusky court", () => {
  it("are pale ice-blue there, washed pale (flushing cyan when hit): cool on the warm basalt", () => {
    expect(spireEchoTint(6)).toEqual({
      tint: ECHO_TINT_Z6,
      hurtTint: ECHO_TINT_HURT_Z6,
      wash: ECHO_WASH_Z6,
    });
    const hexOf = (n: number) => `#${n.toString(16).padStart(6, "0")}`;
    const pale = lum(hexOf(ECHO_TINT_Z6)),
      wash = lum(hexOf(ECHO_WASH_Z6.color)),
      hurt = lum(hexOf(ECHO_TINT_HURT_Z6)),
      stone = lum(MODELED_ZONES[6].plain.ground);
    // Far lighter than the stone and cool (blue leads: fire's opposite),
    // the wash lifting even a dark champion off the dusky basalt
    // (tests/visual/spire-court.spec.ts measures the Echoes on the court).
    expect(pale.l).toBeGreaterThan(stone.l + 100);
    expect(pale.b).toBeGreaterThan(pale.r + 30);
    expect(wash.l).toBeGreaterThan(stone.l + 110);
    expect(ECHO_WASH_Z6.alpha).toBeGreaterThan(0.2);
    expect(ECHO_WASH_Z6.alpha).toBeLessThan(0.4);
    // The hit flush reads by hue on the warm stone: cyan (green and blue
    // lead red), never a warm or red flush that could pass for fire.
    expect(hurt.g).toBeGreaterThan(hurt.r + 40);
    expect(hurt.b).toBeGreaterThan(hurt.r + 40);
  });
});
