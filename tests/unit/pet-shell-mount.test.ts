import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import {
  petLayers,
  PET_VIEWS,
  type PetLayerName,
  type PetView,
} from "../../apps/client/src/pets/pet-art";
import { allAsVersion1Draws } from "./pet-cast";

// A piece that stands on a Shellkin's shell stands on its centre scute in
// every view (owner, 14 Dec: "sao cái tháp trên mai rùa vẫn còn lệch vậy,
// ở góc 45 độ"). Measured on the drawings: the centre scute as the shell
// draws it, against the piece's foot as it draws it, within 1 px on the
// review sheets (260 px for the 100-unit box at 1×).
const TOLERANCE = 100 / 260;

const layer = (id: string, view: PetView, name: PetLayerName) =>
  petLayers(PET_SKIN_BY_ID[id]!, "t", view)
    .layers.filter(([n]) => n === name)
    .map(([, svg]) => svg)
    .join("");

/** The centre scute's middle: of the shell's plates, the highest with a flat top edge. */
function centreScuteX(body: string) {
  const plates = [...body.matchAll(/<polygon points="([^"]+)"/g)].map((m) =>
    m[1]!.split(" ").map((q) => q.split(",").map(Number) as [number, number]),
  );
  let best: { y: number; x: number } | undefined;
  for (const pts of plates) {
    const top = Math.min(...pts.map(([, y]) => y));
    const xs = pts.filter(([, y]) => y === top).map(([x]) => x);
    if (xs.length < 2) continue;
    if (!best || top < best.y)
      best = { y: top, x: xs.reduce((a, b) => a + b, 0) / xs.length };
  }
  if (!best) throw new Error("no flat-topped plate in the shell's drawing");
  return best.x;
}

/** The sea fan's foot: its stem, a short upright stroke from the shell. */
function fanFootX(svg: string) {
  const m = svg.match(/<path d="M([\d.]+) ([\d.]+) L \1 ([\d.]+)"/);
  if (!m) throw new Error("no sea-fan stem in the drawing");
  return Number(m[1]);
}

/** A shell lantern's pole: a short upright line, moved to where it stands. */
function lanternX(svg: string) {
  const m = svg.match(
    /(?:translate\((-?[\d.]+) -?[\d.]+\)"><path|<path) d="M(-?[\d.]+) 38 L \2 33"/,
  );
  if (!m) throw new Error("no lantern pole in the drawing");
  return Number(m[2]) + Number(m[1] ?? 0);
}
/** The big gem on a gem shell (4.4 across): its middle. */
function bigGemX(svg: string) {
  for (const m of svg.matchAll(
    /<path d="M(-?[\d.]+) -?[\d.]+ L (-?[\d.]+) -?[\d.]+ L \1 /g,
  ))
    if (Math.abs(Number(m[2]) - Number(m[1]) - 4.4) < 0.01) return Number(m[1]);
  throw new Error("no big gem in the drawing");
}

describe("a piece on a Shellkin's shell", () => {
  allAsVersion1Draws();
  it.each(PET_VIEWS)(
    "Ancient Leviathan's sea fan stands on the centre scute (%s)",
    (view) => {
      const id = "pet-shellkin-leviathan";
      const scute = centreScuteX(layer(id, view, "body"));
      const foot = fanFootX(layer(id, view, "accTop"));
      expect(
        Math.abs(foot - scute),
        `${view}: fan ${foot}, scute ${scute}`,
      ).toBeLessThan(TOLERANCE);
    },
  );
  it.each(PET_VIEWS.flatMap((v) => [["pet-shellkin-lantern", v]]))(
    "%s's lantern stands on the centre scute (%s)",
    (id, view) => {
      const scute = centreScuteX(layer(id, view as PetView, "body"));
      const svg = petLayers(PET_SKIN_BY_ID[id]!, "t", view as PetView)
        .layers.map(([, s]) => s)
        .join("");
      const pole = lanternX(svg);
      expect(
        Math.abs(pole - scute),
        `${view}: lantern ${pole}, scute ${scute}`,
      ).toBeLessThan(TOLERANCE);
    },
  );

  it.each(PET_VIEWS.flatMap((v) => [["pet-shellkin-treasure", v]]))(
    "%s's big gem sits over the centre scute (%s)",
    (id, view) => {
      const scute = centreScuteX(layer(id, view as PetView, "body"));
      const svg = petLayers(PET_SKIN_BY_ID[id]!, "t", view as PetView)
        .layers.map(([, s]) => s)
        .join("");
      const g = bigGemX(svg);
      expect(
        Math.abs(g - scute),
        `${view}: gem ${g}, scute ${scute}`,
      ).toBeLessThan(TOLERANCE);
    },
  );

  it.each(PET_VIEWS)(
    "Moon Tide's staff stands on the centre scute (%s)",
    (view) => {
      // (Its own piece, a Legendary's: pets/legend/moon-staff.ts.)
      const id = "pet-shellkin-moontide";
      const body = layer(id, view, "body");
      const scute = centreScuteX(body);
      const collar = body.match(
        /<ellipse cx="([\d.]+)" cy="[\d.]+" rx="3.4" ry="1.6"/,
      );
      expect(collar, view).not.toBeNull();
      const x = Number(collar![1]);
      expect(
        Math.abs(x - scute),
        `${view}: staff ${x}, scute ${scute}`,
      ).toBeLessThan(TOLERANCE);
    },
  );
  it.each(PET_VIEWS)(
    "Golden Fortress's turret and pennant pole stand on the centre scute (%s)",
    (view) => {
      // (Its own piece, a Legendary's: pets/legend/fortress-turret.ts.)
      const id = "pet-shellkin-fortress";
      const scute = centreScuteX(layer(id, view, "body"));
      // The knob atop its pole, on the pennant (accTop): the pole's x.
      const knob = layer(id, view, "accTop").match(/<circle cx="([\d.]+)"/);
      expect(knob, view).not.toBeNull();
      const x = Number(knob![1]);
      expect(
        Math.abs(x - scute),
        `${view}: pole ${x}, scute ${scute}`,
      ).toBeLessThan(TOLERANCE);
    },
  );
});
